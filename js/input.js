/* Keyboard + on-screen touch controls */
(function (global) {
  const down = Object.create(null);
  const pressed = Object.create(null);
  const released = Object.create(null);

  const ALIAS = {
    ArrowLeft: 'left', a: 'left', A: 'left',
    ArrowRight: 'right', d: 'right', D: 'right',
    ArrowUp: 'up', w: 'up', W: 'up',
    ArrowDown: 'down', s: 'down', S: 'down',
    ' ': 'jump', k: 'jump', K: 'jump',
    Enter: 'start',
    Escape: 'pause'
  };

  function bind(code, isDown) {
    const name = ALIAS[code];
    if (!name) return;
    if (isDown) {
      if (!down[name]) pressed[name] = true;
      down[name] = true;
    } else {
      if (down[name]) released[name] = true;
      down[name] = false;
    }
  }

  window.addEventListener('keydown', (e) => {
    if (ALIAS[e.key]) {
      e.preventDefault();
      bind(e.key, true);
    }
  });
  window.addEventListener('keyup', (e) => {
    if (ALIAS[e.key]) {
      e.preventDefault();
      bind(e.key, false);
    }
  });
  window.addEventListener('blur', () => {
    for (const k of Object.keys(down)) down[k] = false;
  });

  function hookTouch() {
    const root = document.getElementById('touch');
    if (!root) return;
    const mapBtn = (el) => {
      const code = el.getAttribute('data-key');
      if (!code) return;
      const go = (on) => (ev) => {
        ev.preventDefault();
        bind(code, on);
      };
      el.addEventListener('pointerdown', go(true));
      el.addEventListener('pointerup', go(false));
      el.addEventListener('pointercancel', go(false));
      el.addEventListener('pointerleave', go(false));
    };
    root.querySelectorAll('[data-key]').forEach(mapBtn);
  }

  function tick() {
    for (const k of Object.keys(pressed)) pressed[k] = false;
    for (const k of Object.keys(released)) released[k] = false;
  }

  global.Input = {
    down: (n) => !!down[n],
    pressed: (n) => !!pressed[n],
    released: (n) => !!released[n],
    tick,
    hookTouch
  };
})(window);
