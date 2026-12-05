/* ¡Se me fue el camión! — entrada unificada (teclado + joystick virtual + botones táctiles).
   Los flancos (pulsar SALTAR, DASH, BAJAR) se retienen hasta que un paso de simulación los consume,
   así no se pierden aunque un fotograma no ejecute ningún paso (pantallas de 120/144 Hz). */
(function (root) {
  'use strict';
  const NS = root.CAMION = root.CAMION || {};

  function createInput(opts = {}) {
    const held = { left: false, right: false, up: false, down: false, jump: false, dash: false, kick: false, cats: false, build: false, spring: false };
    const injected = { left: false, right: false, up: false, down: false, jump: false, dash: false, kick: false, cats: false, build: false, spring: false };
    const keySources = Object.fromEntries(Object.keys(held).map((k) => [k, new Set()]));
    const touchSources = Object.fromEntries(Object.keys(held).map((k) => [k, new Set()]));
    const buttonPointers = new WeakMap();
    const stick = { left: false, right: false, up: false, down: false, upSoft: false, downSoft: false };
    const edge = { jump: false, dash: false, kick: false, down: false, cats: false, build: false, spring: false, pause: false };
    const listeners = [];
    const on = (el, type, fn, o) => { el.addEventListener(type, fn, o); listeners.push([el, type, fn, o]); };
    const $ = (id) => document.getElementById(id);
    const logicallyHeld = (k) => !!held[k] || (k === 'jump' && stick.up);
    function refreshHeld(k) {
      held[k] = !!(keySources[k].size || touchSources[k].size || injected[k]);
    }
    function pressEdge(k) {
      if (k === 'jump') edge.jump = true;
      if (k === 'dash') edge.dash = true;
      if (k === 'kick') edge.kick = true;
      if (k === 'down') edge.down = true;
      if (k === 'cats') edge.cats = true;
      if (k === 'build') edge.build = true;
      if (k === 'spring') edge.spring = true;
    }

    const KEYMAP = {
      ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
      ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', KeyK: 'jump',
      ArrowDown: 'down', KeyS: 'down', ShiftLeft: 'dash', ShiftRight: 'dash', KeyJ: 'dash', KeyL: 'dash', KeyX: 'kick', KeyU: 'kick', KeyC: 'cats', KeyE: 'cats', KeyB: 'build', KeyV: 'build', KeyN: 'spring'
    };
    on(window, 'keydown', (e) => {
      if (e.code === 'F2') { e.preventDefault(); if (opts.onDebug) opts.onDebug(); return; }
      if (e.code === 'KeyP' || e.code === 'Escape') { e.preventDefault(); if (!e.repeat) edge.pause = true; return; }
      const k = KEYMAP[e.code];
      if (!k) return;
      e.preventDefault();
      const wasHeld = logicallyHeld(k);
      keySources[k].add(e.code);
      refreshHeld(k);
      if (!wasHeld && !e.repeat) pressEdge(k);
      if (opts.onActivity) opts.onActivity();
    });
    on(window, 'keyup', (e) => {
      const k = KEYMAP[e.code];
      if (!k) return;
      keySources[k].delete(e.code);
      refreshHeld(k);
    });

    // Botones táctiles: cada puntero es una fuente independiente; no libera teclas aún sostenidas.
    const buttons = Array.from(document.querySelectorAll('[data-key]'));
    for (const b of buttons) {
      const k = b.dataset.key;
      if (!touchSources[k]) continue;
      const press = (e) => {
        e.preventDefault();
        try { b.setPointerCapture(e.pointerId); } catch (_) { /* sin captura en algunos visores */ }
        let pointers = buttonPointers.get(b);
        if (!pointers) { pointers = new Map(); buttonPointers.set(b, pointers); }
        const id = e.pointerId == null ? 'legacy' : e.pointerId;
        if (!pointers.has(id)) {
          const wasHeld = logicallyHeld(k), token = {};
          pointers.set(id, token);
          touchSources[k].add(token);
          refreshHeld(k);
          if (!wasHeld) pressEdge(k);
        }
        b.classList.add('pressed'); b.setAttribute('aria-pressed', 'true');
        if (opts.onActivity) opts.onActivity();
      };
      const release = (e) => {
        if (e) e.preventDefault();
        const pointers = buttonPointers.get(b), id = !e || e.pointerId == null ? 'legacy' : e.pointerId;
        const token = pointers && pointers.get(id);
        if (token) { pointers.delete(id); touchSources[k].delete(token); refreshHeld(k); }
        if (!pointers || pointers.size === 0) {
          b.classList.remove('pressed'); b.setAttribute('aria-pressed', 'false');
        }
      };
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
      for (const k of Object.keys(held)) { keySources[k].clear(); touchSources[k].clear(); injected[k] = false; held[k] = false; }
      for (const k in edge) edge[k] = false;
      releaseStick();
      for (const b of buttons) { buttonPointers.delete(b); b.classList.remove('pressed'); b.setAttribute('aria-pressed', 'false'); }
    }
    on(window, 'blur', releaseAll);

    /** Estado para un paso de simulación; consume los flancos. */
    function snapshot() {
      const s = {
        left: held.left || stick.left, right: held.right || stick.right,
        jumpPressed: edge.jump, jumpHeld: held.jump || stick.up, dashPressed: edge.dash, kickPressed: edge.kick, downPressed: edge.down, catsPressed: edge.cats, buildPressed: edge.build, springPressed: edge.spring,
        upHeld: held.up || stick.upSoft, downHeld: held.down || stick.downSoft   // V52: nadar
      };
      if (s.left && s.right) { s.left = false; s.right = false; }
      edge.jump = edge.dash = edge.kick = edge.down = edge.cats = edge.build = edge.spring = false;
      return s;
    }
    function consumePause() { const p = edge.pause; edge.pause = false; return p; }
    function destroy() { releaseAll(); for (const [el, t, fn, o] of listeners) el.removeEventListener(t, fn, o); listeners.length = 0; }
    /** Para QA: inyectar estados sin eventos del DOM. */
    function inject(o) {
      for (const [k, value] of Object.entries(o.held || {})) if (k in injected) { injected[k] = !!value; refreshHeld(k); }
      Object.assign(edge, o.edge || {});
    }

    return { snapshot, consumePause, releaseAll, destroy, inject, held, edge };
  }

  NS.Input = { createInput };
})(typeof globalThis !== 'undefined' ? globalThis : window);
