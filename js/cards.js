/* Affichage des cartes et jetons. Le titre d'une carte = le nom de son fichier. */
CPPC.cards = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const title = f => f.replace(/\.[^.]+$/, '');
  const src = f => CPPC.PATHS.cartes + encodeURIComponent(f);
  const all = () => CPPC.MANIFEST.cartes.map(title);
  const fileOf = t => CPPC.MANIFEST.cartes.find(f => title(f) === t) || CPPC.MANIFEST.cartes[0];
  /* attrs : attributs supplémentaires (action, etc.) ; t : titre de la carte */
  const html = (t, attrs = '', cls = '', i = 0) =>
    `<button type="button" class="card ${cls}" style="--i:${i}" ${attrs}><img src="${src(fileOf(t))}" alt="" draggable="false"><span>${esc(t)}</span></button>`;
  const coinSrc = f => CPPC.PATHS.jetons + encodeURIComponent(f);
  return { esc, title, all, html, coinSrc, src: t => src(fileOf(t)) };
})();
