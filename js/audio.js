/* Tiny original Web Audio beeps (no Nintendo music) */
(function (global) {
  let ac = null;
  let muted = false;

  function ctx() {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ac = new C();
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }

  function tone(freq, dur, type, vol, when) {
    const c = ctx();
    if (!c || muted) return;
    const t0 = c.currentTime + (when || 0);
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(vol || 0.06, t0);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }

  function slide(f0, f1, dur, type, vol) {
    const c = ctx();
    if (!c || muted) return;
    const t0 = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(f0, t0);
    o.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t0 + dur);
    g.gain.setValueAtTime(vol || 0.06, t0);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }

  const Sfx = {
    unlock: () => ctx(),
    jump: () => tone(420, 0.12, 'square', 0.05),
    stomp: () => slide(240, 90, 0.12, 'square', 0.07),
    coin: () => { tone(880, 0.08, 'square', 0.05); tone(1320, 0.14, 'square', 0.05, 0.07); },
    bump: () => tone(120, 0.08, 'square', 0.06),
    break: () => { tone(180, 0.08, 'square', 0.06); tone(90, 0.12, 'sawtooth', 0.04, 0.03); },
    power: () => {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.1, 'square', 0.05, i * 0.07));
    },
    hurt: () => slide(320, 80, 0.28, 'square', 0.07),
    die: () => {
      slide(480, 110, 0.45, 'square', 0.07);
      tone(90, 0.35, 'triangle', 0.04, 0.2);
    },
    flag: () => {
      [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, 'square', 0.05, i * 0.12));
    },
    clear: () => {
      [523, 659, 784, 659, 880, 1046].forEach((f, i) => tone(f, 0.14, 'square', 0.05, i * 0.11));
    },
    win: () => {
      [392, 523, 659, 784, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.13, 'square', 0.05, i * 0.1));
    },
    oneup: () => {
      [659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.1, 'square', 0.05, i * 0.08));
    },
    berry: () => tone(330, 0.08, 'square', 0.04),
    timewarn: () => tone(880, 0.08, 'square', 0.04),
    pause: () => { muted = !muted; }
  };

  global.Sfx = Sfx;
})(window);
