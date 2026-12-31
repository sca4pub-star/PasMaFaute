/* Le gobelin, le Seigneur et les personnages secondaires. */
CPPC.characters = (() => {
  const esc = s => CPPC.cards.esc(s);
  const line = k => CPPC.rules.pick(CPPC.DATA.events.reactions[k]);
  /* humeur : calme | colere | content */
  const lord = (text, mood = 'calme') =>
    `<div class="speech lord ${mood}"><div class="portrait"><img src="${CPPC.PATHS.seigneur}" alt="Le Seigneur des Ténèbres"><i></i><i></i></div><p>${esc(text)}</p></div>`;
  const goblin = (text, mood = 'calme') =>
    `<div class="speech goblin ${mood}"><div class="portrait"><img src="${CPPC.PATHS.gobelin}" alt="Le gobelin"></div><p>${esc(text)}</p></div>`;
  const power = id => CPPC.DATA.characters.pouvoirs.find(p => p.id === id);
  const npcSrc = id => CPPC.PATHS.persos + id + '.svg';
  return { lord, goblin, line, power, npcSrc };
})();
