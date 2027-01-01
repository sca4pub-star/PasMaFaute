/* Répliques illustrées du gobelin et du Seigneur du Mal. */
CPPC.characters = (() => {
  const esc = s => CPPC.cards.esc(s);
  const lord = text => `<div class="speech lord"><div class="portrait"><img src="${CPPC.PATHS.seigneur}" alt="Le Seigneur du Mal"><i></i><i></i></div><p>${esc(text)}</p></div>`;
  const goblin = text => `<div class="speech goblin"><div class="portrait"><img src="${CPPC.PATHS.gobelin}" alt="Le gobelin"></div><p>${esc(text)}</p></div>`;
  return { lord, goblin };
})();
