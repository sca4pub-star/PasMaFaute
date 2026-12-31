/* Mode « un téléphone par joueur » : la main du gobelin ou le pupitre du Seigneur.
   Reprend le fonctionnement d'origine : toucher une carte la grise, toucher encore la remplace ;
   toucher un jeton fait crier le gobelin et le floute. */
(() => {
  const { ui, actions, store, audio } = CPPC;
  const K = CPPC.cards, P = CPPC.characters, R = CPPC.rules, esc = K.esc;
  let t = null, armed = null, lord = { mission: null, cata: null, twist: null, patience: 5 };

  function fresh() {
    const all = K.all(), hand = [];
    while (hand.length < 3) hand.push(R.draw(all, hand));
    return { hand, coins: R.shuffle(CPPC.MANIFEST.jetons).slice(0, 3).map(f => ({ f, lost: false })), pw: R.pick(CPPC.DATA.characters.pouvoirs).id, used: false };
  }
  const save = () => store.set('table', t);
  function open() {
    ui.screen(`${P.lord('Sur ce parchemin magique, qui es-tu ?')}
      <div class="menu"><button class="plank" data-a="table.goblin">Un gobelin<small>Mes cartes et mes jetons</small></button>
      <button class="plank" data-a="table.lord">Le Seigneur<small>Missions, catastrophes, Regards Noirs</small></button></div>`, { title: 'Autour de la table' });
  }
  function goblin() {
    if (!t) t = store.get('table', null) || fresh();
    const all = K.all();
    t.hand = t.hand.map(c => all.includes(c) ? c : R.draw(all, t.hand));
    save();
    const pw = P.power(t.pw), left = t.coins.filter(c => !c.lost).length;
    ui.screen(`
      <div class="coins">${t.coins.map((c, i) => `<button type="button" class="coin ${c.lost ? 'lost' : ''}" data-a="table.coin" data-v="${i}" aria-label="Jeton de grâce ${i + 1}${c.lost ? ', perdu' : ''}"><img src="${K.coinSrc(c.f)}" alt=""></button>`).join('')}</div>
      <p class="hint">${left ? 'Regard Noir ? Touchez un jeton.' : 'Plus de grâce… Aux oubliettes !'}</p>
      <div class="hand">${t.hand.map((c, i) => K.html(c, `data-a="table.card" data-v="${i}"`, armed === i ? 'armed' : '', i)).join('')}</div>
      <p class="hint">${armed === null ? 'Touchez une carte pour la préparer.' : 'Touchez-la encore pour la jouer et repiocher.'}</p>
      ${armed !== null ? '<button class="link" data-a="table.keep">La garder finalement</button>' : ''}
      <div class="actions"><button class="small-btn" data-a="table.accuse">Une idée d’accusation</button></div>
      <div class="power ${t.used ? 'off' : ''}"><div><b>${pw.nom}</b><p>${pw.pouvoir}</p></div><button class="small-btn" data-a="table.power">${t.used ? 'Annuler' : 'Utilisé'}</button></div>
      <button class="link" data-a="table.newask">Nouvelle partie</button>`, { title: 'Ma main', back: 'table.open', key: 'tg' });
  }
  function seigneur() {
    ui.screen(`${P.lord(lord.cata ? P.line('attente') : P.line('mission'), lord.cata ? 'colere' : 'calme')}
      ${lord.mission ? `<div class="scroll"><b>Mission</b><p>${esc(lord.mission.mission)}.</p></div>` : ''}
      ${lord.cata ? `<div class="scroll doom"><b>Catastrophe</b><p>${esc(lord.cata)}</p></div>` : ''}
      ${lord.twist ? `<div class="twist"><b>${esc(lord.twist.titre)}</b><p>${esc(lord.twist.texte)}</p></div>` : ''}
      <button class="plank" data-a="table.mission">Nouvelle mission</button>
      <button class="plank" data-a="table.cata" ${lord.mission && !lord.cata ? '' : 'disabled'}>Le gobelin revient…</button>
      <button class="plank" data-a="table.twist">Retournement !</button>
      <div class="patience"><span>Patience</span>${lord.patience ? '<i></i>'.repeat(lord.patience) : '<b>à bout !</b>'}</div>
      <div class="actions"><button class="small-btn" data-a="table.pat" data-v="-1">− 1</button><button class="small-btn" data-a="table.pat" data-v="1">+ 1</button></div>
      <div class="actions"><button class="small-btn bad" data-a="table.glare">Regard Noir</button><button class="small-btn" data-a="table.pardon">Gracié</button></div>`, { title: 'Le Seigneur', back: 'table.open', key: 'tl' });
  }

  Object.assign(actions, {
    'table.open': () => { armed = null; open(); },
    'table.goblin': goblin,
    'table.lord': seigneur,
    'table.card': v => {
      const i = +v;
      if (armed !== i) { armed = i; audio.sfx('clic'); return goblin(); }
      audio.carte();
      const all = K.all();
      t.hand[i] = R.draw(all, t.hand);
      armed = null; goblin();
      const el = document.querySelectorAll('.hand .card')[i]; if (el) el.classList.add('flip');
    },
    'table.keep': () => { armed = null; goblin(); },
    'table.coin': v => {
      const c = t.coins[+v];
      if (c.lost) return ui.modal(`<h2>Rendre ce jeton ?</h2><button class="plank" data-a="table.restore" data-v="${+v}">Oui, erreur de Regard</button><button class="plank gold" data-a="close">Non</button>`);
      c.lost = true; audio.cri(+v); ui.flash('red'); ui.shake(); goblin();
    },
    'table.restore': v => { t.coins[+v].lost = false; goblin(); },
    'table.power': () => { t.used = !t.used; goblin(); },
    'table.accuse': () => { const a = R.pick(CPPC.DATA.cards.accusations); ui.modal(`<h2>${esc(a.titre)}</h2><p>${esc(a.phrase)}</p><button class="small-btn" data-a="table.accuse">Une autre</button><button class="plank gold" data-a="close">Retour à ma main</button>`); },
    'table.newask': () => ui.modal('<h2>Nouvelle partie ?</h2><p>Nouvelles cartes, nouveaux jetons.</p><button class="plank" data-a="table.new">Oui</button><button class="plank gold" data-a="close">Non</button>'),
    'table.new': () => { t = fresh(); armed = null; goblin(); },
    'table.mission': () => { lord = { mission: R.pick(CPPC.DATA.events.missions), cata: null, twist: null, patience: 5 }; audio.sfx('magie'); seigneur(); },
    'table.cata': () => { lord.cata = R.pick(lord.mission.catastrophes); audio.sfx('chute'); ui.shake(); seigneur(); },
    'table.twist': () => { lord.twist = R.pick(CPPC.DATA.events.retournements); audio.sfx('magie'); ui.flash('magic'); seigneur(); },
    'table.pat': v => { lord.patience = Math.max(0, Math.min(8, lord.patience + +v)); seigneur(); },
    'table.glare': () => { audio.sfx('gong'); ui.flash('red'); ui.shake(); },
    'table.pardon': () => { audio.sfx('grace'); ui.flash('magic'); }
  });
})();
