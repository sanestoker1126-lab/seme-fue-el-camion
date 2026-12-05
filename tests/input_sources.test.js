const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function eventTarget() {
  const handlers = new Map();
  return {
    addEventListener(type, fn) {
      if (!handlers.has(type)) handlers.set(type, []);
      handlers.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      handlers.set(type, (handlers.get(type) || []).filter((item) => item !== fn));
    },
    emit(type, detail = {}) {
      const event = Object.assign({ preventDefault() {} }, detail);
      for (const fn of handlers.get(type) || []) fn(event);
    }
  };
}

function makeButton(key) {
  const button = eventTarget(), classes = new Set();
  button.dataset = { key };
  button.classList = { add: (name) => classes.add(name), remove: (name) => classes.delete(name), contains: (name) => classes.has(name) };
  button.setAttribute = (name, value) => { button[name] = value; };
  button.getAttribute = (name) => button[name] ?? null;
  button.setPointerCapture = () => {};
  button.classes = classes;
  return button;
}

function createHarness() {
  const window = eventTarget();
  const button = makeButton('jump'), buildButton = makeButton('build'), springButton = makeButton('spring');
  const document = { getElementById: () => null, querySelectorAll: () => [button, buildButton, springButton] };
  const sandbox = { window, document, CAMION: {} };
  const file = path.join(__dirname, '..', 'js', 'app', 'input.js');
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), sandbox, { filename: 'input.js' });
  return { input: sandbox.CAMION.Input.createInput(), window, button, buildButton, springButton };
}

const keyEvent = (code, repeat = false) => ({ code, repeat, preventDefault() {} });

test('al liberar un botón táctil no se cancela una tecla aún sostenida', () => {
  const { input, window, button } = createHarness();
  window.emit('keydown', keyEvent('Space'));
  assert.equal(input.snapshot().jumpPressed, true, 'la tecla conserva su flanco de salto');

  button.emit('pointerdown', { pointerId: 7, preventDefault() {} });
  button.emit('pointerup', { pointerId: 7, preventDefault() {} });
  assert.equal(input.snapshot().jumpHeld, true, 'la fuente teclado sigue sosteniendo el salto');

  window.emit('keyup', keyEvent('Space'));
  assert.equal(input.snapshot().jumpHeld, false, 'el salto termina con el keyup de teclado');
});

test('dos teclas equivalentes conservan el movimiento hasta liberar la última', () => {
  const { input, window } = createHarness();
  window.emit('keydown', keyEvent('ArrowRight'));
  window.emit('keydown', keyEvent('KeyD'));
  window.emit('keyup', keyEvent('ArrowRight'));
  assert.equal(input.snapshot().right, true);
  window.emit('keyup', keyEvent('KeyD'));
  assert.equal(input.snapshot().right, false);
});

test('B y V construyen con un único flanco por pulsación', () => {
  const { input, window } = createHarness();
  for (const code of ['KeyB', 'KeyV']) {
    window.emit('keydown', keyEvent(code));
    assert.equal(input.snapshot().buildPressed, true, `${code} activa construir`);
    assert.equal(input.snapshot().buildPressed, false, 'el flanco se consume en el mismo paso');
    window.emit('keyup', keyEvent(code));
  }
});

test('el botón táctil PUENTE emite buildPressed y se libera al soltar el puntero', () => {
  const { input, buildButton } = createHarness();
  buildButton.emit('pointerdown', { pointerId: 19, preventDefault() {} });
  assert.equal(input.snapshot().buildPressed, true);
  assert.equal(input.snapshot().buildPressed, false, 'no repite la orden mientras se mantiene pulsado');
  assert.equal(buildButton.getAttribute('aria-pressed'), 'true');
  buildButton.emit('pointerup', { pointerId: 19, preventDefault() {} });
  assert.equal(buildButton.getAttribute('aria-pressed'), 'false');
  assert.equal(buildButton.classes.has('pressed'), false);
});

test('N y el botón táctil RESORTE emiten un solo flanco springPressed', () => {
  const { input, window, springButton } = createHarness();
  window.emit('keydown', keyEvent('KeyN'));
  assert.equal(input.snapshot().springPressed, true);
  assert.equal(input.snapshot().springPressed, false, 'N no repite la acción sin una nueva pulsación');
  window.emit('keyup', keyEvent('KeyN'));
  springButton.emit('pointerdown', { pointerId: 21, preventDefault() {} });
  assert.equal(input.snapshot().springPressed, true);
  assert.equal(input.snapshot().springPressed, false, 'el botón táctil no repite mientras se sostiene');
  springButton.emit('pointerup', { pointerId: 21, preventDefault() {} });
});
