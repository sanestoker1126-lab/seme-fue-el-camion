/* ¡Se me fue el camión! — entrada unificada (teclado + joystick virtual + botones táctiles).
   Los flancos (pulsar SALTAR, DASH, BAJAR) se retienen hasta que un paso de simulación los consume,
   así no se pierden aunque un fotograma no ejecute ningún paso (pantallas de 120/144 Hz). */
(function (root) {
  'use strict';
  const NS = root.CAMION = root.CAMION || {};

  function createInput(opts = {}) {
    const held = { left: false, right: false, up: false, down: false, jump: false, dash: false, kick: false, cats: false };
    const stick = { left: false, right: false, up: false, down: false, upSoft: false, downSoft: false };
    const edge = { jump: false, dash: false, kick: false, down: false, cats: false, pause: false };
    // V59.1.0 · Mando (Gamepad API, distribución estándar). Lo sostenido va aparte y se suma en snapshot().
    const pad = { left: false, right: false, up: false, down: false, jump: false, active: false, aim: null };
    const listeners = [];
    const on = (el, type, fn, o) => { el.addEventListener(type, fn, o); listeners.push([el, type, fn, o]); };
    const $ = (id) => document.getElementById(id);

    const KEYMAP = {
      ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
      ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', KeyK: 'jump',
      ArrowDown: 'down', KeyS: 'down', ShiftLeft: 'dash', ShiftRight: 'dash', KeyJ: 'dash', KeyL: 'dash', KeyX: 'kick', KeyU: 'kick', KeyC: 'cats', KeyE: 'cats'
    };
    on(window, 'keydown', (e) => {
      if (e.code === 'F2') { e.preventDefault(); if (opts.onDebug) opts.onDebug(); return; }
      if (e.code === 'KeyP' || e.code === 'Escape') { e.preventDefault(); if (!e.repeat) edge.pause = true; return; }
      const k = KEYMAP[e.code];
      if (!k) return;
      e.preventDefault();
      if (!held[k] && !e.repeat) { if (k === 'jump') edge.jump = true; if (k === 'dash') edge.dash = true; if (k === 'kick') edge.kick = true; if (k === 'down') edge.down = true; if (k === 'cats') edge.cats = true; }
      held[k] = true;
      if (opts.onActivity) opts.onActivity();
    });
    on(window, 'keyup', (e) => { const k = KEYMAP[e.code]; if (k) held[k] = false; });

    /* V59.3 · Botón del ARMA como joystick de puntería (estilo shooter de doble stick).
       Solo cuando Sofía lleva arma en la Luna (body[data-weapon]); si no, PATEAR sigue siendo un botón normal.
       · Toque rápido (sin arrastrar): un disparo/tajo con autoapuntado al enemigo más cercano.
       · Arrastrar fuera de la zona muerta: aparece la mira en el escenario y dispara en ráfaga hacia ahí.
       · Regresar el dedo al centro y soltar: cancela sin disparar. */
    const aim = { pointer: null, out: false, wasOut: false, x: 0, y: 0, t0: 0, cx: 0, cy: 0, r: 40, el: null };
    const armed = () => typeof document !== 'undefined' && !!(document.body && document.body.dataset && document.body.dataset.weapon);
    function aimReset() {
      aim.pointer = null; aim.out = aim.wasOut = false;
      if (aim.el) { aim.el.classList.remove('aiming', 'aimOut'); aim.el.style.setProperty('--ax', '0px'); aim.el.style.setProperty('--ay', '0px'); }
    }
    function aimMove(e) {
      const dx = e.clientX - aim.cx, dy = e.clientY - aim.cy, len = Math.hypot(dx, dy);
      const max = aim.r * 1.15, k = len > max ? max / len : 1;
      aim.el.style.setProperty('--ax', (dx * k).toFixed(1) + 'px'); aim.el.style.setProperty('--ay', (dy * k).toFixed(1) + 'px');
      const out = len > aim.r * 0.42;                  // zona muerta: 42 % del radio del botón
      if (out) { aim.x = dx / len; aim.y = dy / len; aim.wasOut = true; }
      aim.out = out; aim.el.classList.toggle('aimOut', out);
    }
    // Botones táctiles: captura de puntero y multitáctil.
    const buttons = Array.from(document.querySelectorAll('[data-key]'));
    for (const b of buttons) {
      const k = b.dataset.key;
      if (k === 'kick') {
        on(b, 'pointerdown', (e) => {
          if (!armed()) return;
          e.preventDefault(); e.stopImmediatePropagation();
          try { b.setPointerCapture(e.pointerId); } catch (_) {}
          const r = b.getBoundingClientRect();
          Object.assign(aim, { pointer: e.pointerId, out: false, wasOut: false, t0: performance.now(), cx: r.left + r.width / 2, cy: r.top + r.height / 2, r: r.width / 2, el: b });
          b.classList.add('pressed', 'aiming'); b.setAttribute('aria-pressed', 'true');
          if (opts.onActivity) opts.onActivity();
        });
        on(b, 'pointermove', (e) => { if (e.pointerId === aim.pointer) { e.preventDefault(); aimMove(e); } });
        for (const t of ['pointerup', 'pointercancel']) on(b, t, (e) => {
          if (e.pointerId !== aim.pointer) return;
          e.stopImmediatePropagation();
          if (t === 'pointerup' && !aim.wasOut && performance.now() - aim.t0 < 450) { edge.kick = true; edge.kickAuto = true; }
          aimReset(); b.classList.remove('pressed'); b.setAttribute('aria-pressed', 'false');
        });
      }
      const press = (e) => {
        if (k === 'kick' && armed()) return;          // lo atiende el joystick de puntería
        e.preventDefault();
        try { b.setPointerCapture(e.pointerId); } catch (_) { /* sin captura en algunos visores */ }
        if (!held[k]) { if (k === 'jump') edge.jump = true; if (k === 'dash') edge.dash = true; if (k === 'kick') edge.kick = true; if (k === 'down') edge.down = true; if (k === 'cats') edge.cats = true; }
        held[k] = true;
        b.classList.add('pressed'); b.setAttribute('aria-pressed', 'true');
        if (opts.onActivity) opts.onActivity();
      };
      const release = (e) => { if (k === 'kick' && aim.pointer !== null) return; if (e) e.preventDefault(); held[k] = false; b.classList.remove('pressed'); b.setAttribute('aria-pressed', 'false'); };
      on(b, 'pointerdown', press);
      for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) on(b, t, release);
      on(b, 'contextmenu', (e) => e.preventDefault());
    }

    // Joystick: izquierda/derecha para mover, abajo para BAJAR (flanco), arriba no salta (evita saltos accidentales).
    const base = $('stickBase'), knob = $('stickKnob');
    let pointer = null;
    function releaseStick() {
      pointer = null; stick.left = stick.right = stick.up = stick.down = stick.upSoft = stick.downSoft = false;
      if (knob) { knob.style.left = '50%'; knob.style.top = '50%'; }
      if (base) base.classList.remove('pressed');
    }
    function moveStick(e) {
      const r = base.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const max = r.width * 0.31, dx = e.clientX - cx, dy = e.clientY - cy, len = Math.hypot(dx, dy), k = len > max ? max / len : 1;
      const nx = dx * k, ny = dy * k, th = max * 0.20;         // zona muerta más chica: responde antes
      knob.style.left = `calc(50% + ${nx}px)`; knob.style.top = `calc(50% + ${ny}px)`;
      stick.left = nx < -th; stick.right = nx > th;
      // Empujar el stick hacia ARRIBA salta (flanco): permite mover y saltar con el mismo pulgar.
      const up = ny < -max * 0.6;
      if (up && !stick.up) edge.jump = true;
      stick.up = up;
      // BAJAR en el stick: solo empuje recto y deliberado, para no caer por las plataformas al correr.
      const down = ny > max * 0.74 && Math.abs(nx) < max * 0.4;
      if (down && !stick.down) edge.down = true;
      stick.down = down;
      // V52 · Nadar: arriba/abajo sostenidos en cualquier ángulo (bucear en diagonal es natural).
      stick.upSoft = ny < -max * 0.45;
      stick.downSoft = ny > max * 0.45;
    }
    if (base) {
      on(base, 'pointerdown', (e) => { e.preventDefault(); pointer = e.pointerId; try { base.setPointerCapture(e.pointerId); } catch (_) {} base.classList.add('pressed'); moveStick(e); if (opts.onActivity) opts.onActivity(); });
      on(base, 'pointermove', (e) => { if (e.pointerId === pointer) { e.preventDefault(); moveStick(e); } });
      for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) on(base, t, (e) => { if (e.pointerId === pointer) releaseStick(); });
    }

    function releaseAll() {
      for (const k in held) held[k] = false;
      pad.left = pad.right = pad.up = pad.down = pad.jump = false; pad.aim = null;
      for (const k in edge) edge[k] = false;
      releaseStick(); aimReset();
      for (const b of buttons) { b.classList.remove('pressed'); b.setAttribute('aria-pressed', 'false'); }
    }
    on(window, 'blur', releaseAll);

    /** Estado para un paso de simulación; consume los flancos. */
    function snapshot() {
      const s = {
        left: held.left || stick.left || pad.left, right: held.right || stick.right || pad.right,
        jumpPressed: edge.jump, jumpHeld: held.jump || stick.up || pad.jump, dashPressed: edge.dash, kickPressed: edge.kick, downPressed: edge.down, catsPressed: edge.cats,
        upHeld: held.up || stick.upSoft || pad.up, downHeld: held.down || stick.downSoft || pad.down,   // V52: nadar
        aim: aim.out ? { x: aim.x, y: aim.y } : pad.aim ? { x: pad.aim.x, y: pad.aim.y } : null, aimAuto: !!edge.kickAuto     // V59.3: puntería del arma
      };
      if ((aim.out || s.aim) && armed()) s.kickPressed = true;               // mantener apuntado = ráfaga al ritmo de recarga del arma
      if (s.left && s.right) { s.left = false; s.right = false; }
      edge.jump = edge.dash = edge.kick = edge.down = edge.cats = edge.kickAuto = false;
      return s;
    }
    /* V59.1.0 · Mando. Se lee una vez por cuadro (main.js llama a poll aunque el juego esté en pausa o en un menú).
       Jugando: palanca o cruceta mueven (arriba/abajo: nadar y carriles de la Calzada), A salta, X patea, B o los
       gatillos derechos hacen DASH, Y o LB mandan a las gatas, START o SELECT pausan. BAJAR: cruceta abajo, o la palanca
       empujada recta y a fondo (como el joystick de la pantalla). En la Calzada, A no hace nada (ahí «saltar» cambiaría
       de carril sin querer). Con un panel abierto, la cruceta y la palanca mueven el foco (opts.onPadNav), A acepta y
       B regresa; START reanuda desde la pausa. Durante la cinemática de la Toxifamilia, A avanza y B o START la cierran. */
    const PAD = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, SELECT: 8, START: 9, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };
    let padPrev = [], padStickDown = false, navDir = null, navNext = 0;
    function readPad() {
      const list = typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : null;
      if (!list) return null;
      for (const gp of list) if (gp && gp.connected !== false && gp.buttons && gp.buttons.length) return gp;
      return null;
    }
    function poll(now = (typeof performance !== 'undefined' ? performance.now() : Date.now())) {
      const gp = readPad();
      if (!gp) { padPrev = []; pad.left = pad.right = pad.up = pad.down = pad.jump = false; pad.aim = null; return; }
      const btn = (i) => { const x = gp.buttons[i]; return !!x && (x.pressed || x.value > 0.5); };
      const tap = (i) => btn(i) && !padPrev[i];
      const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
      const left = btn(PAD.LEFT) || ax < -0.35, right = btn(PAD.RIGHT) || ax > 0.35;
      const up = btn(PAD.UP) || ay < -0.5, down = btn(PAD.DOWN) || ay > 0.5;
      const any = left || right || up || down || gp.buttons.some((x) => x && x.pressed);
      if (any && !pad.active) { pad.active = true; if (typeof document !== 'undefined' && document.body) document.body.classList.add('padOn'); if (opts.onPadActive) opts.onPadActive(); }
      if (any && opts.onActivity) opts.onActivity();
      const body = typeof document !== 'undefined' ? document.body : null;
      const panel = body && body.dataset ? body.dataset.panel || '' : '';
      const toxi = NS.ToxiPlayer && NS.ToxiPlayer.active;
      const key = (k) => { if (typeof document !== 'undefined' && typeof KeyboardEvent !== 'undefined') document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); };
      if (toxi) {
        pad.left = pad.right = pad.up = pad.down = pad.jump = false; pad.aim = null;
        if (tap(PAD.A)) key('Enter');
        else if (tap(PAD.B) || tap(PAD.START)) key('Escape');
      } else if (panel) {
        pad.left = pad.right = pad.up = pad.down = pad.jump = false; pad.aim = null;
        // Dirección con repetición al sostener (0,4 s y luego cada 0,14 s).
        const dir = up ? 'up' : down ? 'down' : left ? 'left' : right ? 'right' : null;
        if (dir !== navDir) { navDir = dir; navNext = now + 400; if (dir && opts.onPadNav) opts.onPadNav(dir); }
        else if (dir && now >= navNext) { navNext = now + 140; if (opts.onPadNav) opts.onPadNav(dir); }
        if (tap(PAD.START) && panel === 'pausePanel') edge.pause = true;
        else if ((tap(PAD.A) || tap(PAD.START)) && opts.onPadNav) opts.onPadNav('accept');
        else if (tap(PAD.B) && opts.onPadNav) opts.onPadNav('back');
      } else {
        navDir = null;
        const chase = !!(body && body.classList && body.classList.contains('chaseMode'));
        pad.left = left; pad.right = right; pad.up = up; pad.down = down; pad.jump = !chase && btn(PAD.A);
        if (!chase && tap(PAD.A)) edge.jump = true;
        if (tap(PAD.B) || tap(PAD.RB) || tap(PAD.RT)) edge.dash = true;
        if (tap(PAD.X)) edge.kick = true;
        // V59.3 · Con arma en la Luna, la palanca DERECHA apunta (y dispara en ráfaga mientras se inclina), como en la pantalla.
        const rx = gp.axes[2] || 0, ry = gp.axes[3] || 0, rl = Math.hypot(rx, ry);
        pad.aim = !chase && armed() && rl > 0.45 ? { x: rx / rl, y: ry / rl } : null;
        if (tap(PAD.Y) || tap(PAD.LB)) edge.cats = true;
        const stickDown = ay > 0.74 && Math.abs(ax) < 0.4;
        if (tap(PAD.DOWN) || (stickDown && !padStickDown)) edge.down = true;
        padStickDown = stickDown;
        if (tap(PAD.START) || tap(PAD.SELECT)) edge.pause = true;
      }
      padPrev = gp.buttons.map((x) => !!x && (x.pressed || x.value > 0.5));
    }
    // Un toque en la pantalla devuelve los controles táctiles (el mando los esconde para no tapar el juego).
    on(window, 'pointerdown', () => { if (pad.active) { pad.active = false; if (typeof document !== 'undefined' && document.body) document.body.classList.remove('padOn'); } }, true);
    on(window, 'gamepadconnected', (e) => { if (opts.onPadConnect) opts.onPadConnect(e.gamepad); });

    function consumePause() { const p = edge.pause; edge.pause = false; return p; }
    function destroy() { for (const [el, t, fn, o] of listeners) el.removeEventListener(t, fn, o); listeners.length = 0; }
    /** Para QA: inyectar estados sin eventos del DOM. */
    function inject(o) { Object.assign(held, o.held || {}); Object.assign(edge, o.edge || {}); if ('aim' in o) { aim.out = !!o.aim; if (o.aim) { aim.x = o.aim.x; aim.y = o.aim.y; } } }

    return { snapshot, consumePause, releaseAll, destroy, inject, poll, held, edge, pad };
  }

  NS.Input = { createInput };
})(typeof globalThis !== 'undefined' ? globalThis : window);
