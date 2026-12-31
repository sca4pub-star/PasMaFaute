/* Sons : fichiers fournis (carte, cris) + petits effets et musique synthétisés. */
CPPC.audio = (() => {
  let ctx, musicTimer, musicEl, step = 0;
  const S = () => CPPC.settings;
  function ac() {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!ctx && A) ctx = new A();
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function file(path) {
    if (!S().sons) return;
    const a = new Audio(path); a.volume = S().volume;
    a.play().catch(() => {});
  }
  function tone(freq, dur, type = 'triangle', vol = 0.2, delay = 0, slide) {
    const c = ac(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  const fx = {
    clic: v => tone(520, .08, 'square', .06 * v),
    magie: v => [523, 659, 784, 1046].forEach((f, i) => tone(f, .35, 'sine', .12 * v, i * .07)),
    gong: v => { tone(98, 1.6, 'sine', .5 * v); tone(147, 1.2, 'triangle', .2 * v); },
    grace: v => [392, 494, 587, 784].forEach((f, i) => tone(f, .25, 'triangle', .18 * v, i * .12)),
    chute: v => tone(440, .7, 'sawtooth', .12 * v, 0, 70),
    tic: v => tone(1200, .04, 'square', .05 * v)
  };
  const sfx = n => { if (S().sons) fx[n](S().volume); };
  const carte = () => file(CPPC.PATHS.carte);
  /* Cris : tous les sons de SONS/. Jusqu'à 3, le cri dépend de la position (comme à l'origine) ; au-delà, au hasard. */
  const cri = i => {
    const l = CPPC.MANIFEST.sons;
    if (l.length) file(CPPC.PATHS.sons + encodeURIComponent(l.length > 3 ? l[Math.floor(Math.random() * l.length)] : l[i % l.length]));
  };
  function beat() {
    const v = .07 * S().volume, scale = [220, 261.6, 293.7, 329.6, 349.2, 415.3, 440];
    if (step % 16 === 0) tone([110, 87.3, 98, 82.4][(step / 16) % 4], 6, 'sine', v * 2);
    if (step % 2 === 0 && Math.random() < .65) tone(scale[(Math.random() * scale.length) | 0], .9, 'triangle', v);
    step++;
  }
  function music() {
    clearInterval(musicTimer); musicTimer = null;
    if (musicEl) musicEl.pause();
    if (!S().musique || document.hidden) return;
    if (CPPC.MANIFEST.musique) {
      musicEl = musicEl || Object.assign(new Audio(CPPC.PATHS.musique), { loop: true });
      musicEl.volume = S().volume * .5; musicEl.play().catch(() => {});
    } else if (ac()) musicTimer = setInterval(beat, 380);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { clearInterval(musicTimer); if (musicEl) musicEl.pause(); } else if (ctx || musicEl) music(); });
  return { unlock: ac, sfx, carte, cri, music };
})();
