/* Tirages au hasard. */
(function (root) {
  const C = root.CPPC = root.CPPC || {};
  const pick = a => a[Math.floor(Math.random() * a.length)];
  /* Évite les doublons avec ce qui est déjà sorti tant que c'est possible. */
  const draw = (all, inUse) => { const free = all.filter(c => !inUse.includes(c)); return pick(free.length ? free : all); };
  C.rules = { pick, draw };
})(window);
