/* Cartes : le titre d'une carte est le nom de son fichier. */
CPPC.cards = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const title = f => f.replace(/\.[^.]+$/, '');
  const all = () => CPPC.MANIFEST.cartes.map(title);
  const src = t => CPPC.PATHS.cartes + encodeURIComponent(CPPC.MANIFEST.cartes.find(f => title(f) === t) || CPPC.MANIFEST.cartes[0]);
  return { esc, title, all, src };
})();
