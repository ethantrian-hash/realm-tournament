// Keyboard bindings for Realm Tournament. Change them in Options > Key bindings.
export const DEFAULT_KEYS = {
  up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD',
  jump: 'Space', dodge: 'ShiftLeft', interact: 'KeyE', fire: 'KeyJ', melee: 'KeyF', lock: 'KeyQ',
  spell1: 'Digit1', spell2: 'Digit2', potionRed: 'KeyZ', potionBlue: 'KeyX', potionGreen: 'KeyC'
};

export const KEY_ACTIONS = [
  ['up', 'Move forward'], ['down', 'Move back'], ['left', 'Move left'], ['right', 'Move right'],
  ['jump', 'Jump'], ['dodge', 'Dodge roll'], ['interact', 'Talk / use'], ['fire', 'Staff shot'], ['melee', 'Staff sweep (melee)'],
  ['lock', 'Lock on'], ['spell1', 'Spell slot 1'], ['spell2', 'Spell slot 2'],
  ['potionRed', 'Red potion'], ['potionBlue', 'Blue potion'], ['potionGreen', 'Green potion']
];

export function keyActionLabel(key) {
  const row = KEY_ACTIONS.find(([k]) => k === key);
  return row ? row[1] : key;
}

export function keyLabel(code) {
  if (!code) return '—';
  const named = {
    Space: 'Space', ShiftLeft: 'Left Shift', ShiftRight: 'Right Shift', ControlLeft: 'Left Ctrl', ControlRight: 'Right Ctrl',
    AltLeft: 'Left Alt', AltRight: 'Right Alt', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→',
    Tab: 'Tab', Enter: 'Enter', Backspace: 'Backspace', CapsLock: 'Caps Lock', Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']'
  };
  if (named[code]) return named[code];
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Numpad')) return `Num ${code.slice(6)}`;
  if (code.startsWith('Mouse')) return code.slice(5);
  return code;
}

// Secondary keys stay active while the primary binding is still the default.
export function matchesBinding(keys, action, code) {
  const k = keys || DEFAULT_KEYS;
  if (k[action] === code) return true;
  if (k[action] !== DEFAULT_KEYS[action]) return false;
  if (action === 'dodge' && code === 'ShiftRight') return true;
  if (action === 'interact' && code === 'Enter') return true;
  if (action === 'lock' && code === 'Tab') return true;
  return false;
}
