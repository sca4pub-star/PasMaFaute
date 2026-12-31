/* Mode « un téléphone par joueur » : la main du gobelin ou le pupitre du Seigneur.
   Reprend le fonctionnement d'origine : toucher une carte la grise, toucher encore la remplace ;
   toucher un jeton fait crier le gobelin et le floute. */
(() => {
  const { ui, actions, store, audio } = CPPC;
  const K = CPPC.cards, P = CPPC.characters, R = CPPC.rules, esc = K.esc;
  let t = null, armed = null, lord = null;

  const lines = n => CPPC.TXT[n].split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith('#'));
  /* Une compétence par ligne : nom | définition */
  function competence() {
    const list = lines('competences').map(l => {
      const i = l.indexOf('|');
      return i < 0 ? { nom: l, def: '' } : { nom: l.slice(0, i).trim(), def: l.slice(i + 1).trim() };
    });
    return list.length ? R.pick(list) : null;
  }
  const MAX = 5;
  const player = i => ({ name: `Gobelin ${i + 1}`, lives: [true, true, true], patience: MAX });
  const loadLord = () => lord || (lord = store.get('lord', null) || { players: [0, 1, 2, 3].map(player), quest: '' });
  const saveLord = () => store.set('lord', lord);

  const faces = () => CPPC.MANIFEST.trombines;
  const faceSrc = f => CPPC.PATHS.trombines + encodeURIComponent(f);
  /* n trombines au hasard, différentes tant que le dossier en contient assez (en évitant `taken`). */
  function drawFaces(n, taken = []) {
    const out = [];
    while (out.length < n) out.push(R.draw(faces(), taken.concat(out)));
    return out;
  }

  function fresh() {
    const all = K.all(), hand = [];
    while (hand.length < 3) hand.push(R.draw(all, hand));
    return { hand, coins: drawFaces(3).map(f => ({ f, lost: false })), comp: competence(), used: false };
  }
  const save = () => store.set('table', t);
  function open() {
    ui.screen(`${P.lord('Sur ce parchemin magique, qui es-tu ?')}
      <div class="menu"><button class="plank" data-a="table.goblin">Un gobelin<small>Mes cartes et mes jetons</small></button>
      <button class="plank" data-a="table.lord">Le Seigneur<small>Joueurs, vies et quêtes</small></button></div>`, { title: 'Autour de la table' });
  }
  function goblin() {
    if (!t) t = store.get('table', null) || fresh();
    const all = K.all();
    t.hand = t.hand.map(c => all.includes(c) ? c : R.draw(all, t.hand));
    /* Partie enregistrée avec d'anciennes images : on tire de nouvelles trombines. */
    t.coins.forEach(c => { if (!faces().includes(c.f)) c.f = R.draw(faces(), t.coins.map(x => x.f)); });
    if (t.comp === undefined) { t.comp = competence(); t.used = false; }
    save();
    const c = t.comp;
    /* Agencement de Welcome.php + Gallery.php : jetons empilés, puis une carte pleine largeur par écran. */
    ui.screen(`
      <div class="orig">
        <div class="o-coins">${t.coins.map((c, i) => `<button type="button" class="coin ${c.lost ? 'lost' : ''}" data-a="table.coin" data-v="${i}" aria-label="Jeton de grâce ${i + 1}${c.lost ? ', perdu' : ''}"><img src="${faceSrc(c.f)}" alt=""></button>`).join('')}</div>
        <div class="o-cards">${t.hand.map((c, i) => `<button type="button" class="card ${armed === i ? 'armed' : ''}" data-a="table.card" data-v="${i}"><img src="${K.src(c)}" alt="" draggable="false"></button><h1>${esc(c)}</h1>`).join('')}</div>
        <div class="o-extra">
          ${c ? `<div class="power ${t.used ? 'off' : ''}"><div><b>${esc(c.nom)}</b><p>${esc(c.def)}</p></div>${t.used ? '<em>déjà utilisée</em>' : '<button class="small-btn" data-a="table.ask">Utiliser</button>'}</div>` : ''}
          <button class="link" data-a="table.newask">Nouvelle partie</button>
        </div>
      </div>`, { title: 'Ma main', back: 'table.open', key: 'tg' });
  }
  function seigneur() {
    loadLord();
    lord.players.forEach(p => { if (p.patience === undefined) p.patience = MAX; });
    lord.players.forEach(p => { if (!faces().includes(p.face)) p.face = drawFaces(1, lord.players.map(x => x.face))[0]; });
    saveLord();
    ui.screen(`
      <div class="quest">
        <label for="quest">Quête</label>
        <div><textarea id="quest" rows="3" placeholder="Touchez le parchemin, ou écrivez votre quête…">${esc(lord.quest)}</textarea>
        <button type="button" class="parchment" data-a="table.quest" aria-label="Tirer une quête au hasard"><img src="${CPPC.PATHS.parchemin}" alt=""></button></div>
      </div>
      <ul class="roster">${lord.players.map((p, i) => `<li>
        <input data-player="${i}" value="${esc(p.name)}" maxlength="16" aria-label="Nom du joueur ${i + 1}">
        <div class="lives">${p.lives.map((alive, j) => `<button type="button" class="life" data-a="table.life" data-v="${i}-${j}" aria-label="Vie ${j + 1} : ${alive ? 'intacte' : 'perdue'}"><img src="${alive ? faceSrc(p.face) : CPPC.PATHS.crane}" alt=""></button>`).join('')}</div>
        <div class="meter" role="group" aria-label="Patience envers ${esc(p.name)} : ${p.patience} sur ${MAX}">
          <span>Patience</span>
          <button type="button" class="step" data-a="table.pat" data-v="${i}:-1" aria-label="Moins de patience" ${p.patience ? '' : 'disabled'}>−</button>
          <div>${Array.from({ length: MAX }, (_, k) => `<button type="button" class="seg ${k < p.patience ? 'on' : ''}" data-a="table.set" data-v="${i}:${k + 1}" aria-label="Patience ${k + 1}"></button>`).join('')}</div>
          <button type="button" class="step" data-a="table.pat" data-v="${i}:1" aria-label="Plus de patience" ${p.patience < MAX ? '' : 'disabled'}>+</button>
        </div>
      </li>`).join('')}</ul>
      <div class="actions"><button class="small-btn" data-a="table.add" ${lord.players.length >= 10 ? 'disabled' : ''}>+ Joueur</button><button class="small-btn" data-a="table.remove" ${lord.players.length <= 1 ? 'disabled' : ''}>− Joueur</button></div>
      <button class="link" data-a="table.reviveask">Rendre vies et patience</button>
      <button class="link" data-a="table.faces">Changer les trombines</button>`, { title: 'Le Seigneur du Mal', back: 'table.open', key: 'tl' });
  }
  document.addEventListener('input', e => {
    if (!lord) return;
    if (e.target.id === 'quest') lord.quest = e.target.value;
    else if (e.target.dataset.player !== undefined) lord.players[+e.target.dataset.player].name = e.target.value;
    else return;
    saveLord();
  });

  Object.assign(actions, {
    'table.open': () => { armed = null; open(); },
    'table.goblin': goblin,
    'table.lord': seigneur,
    'table.card': v => {
      const i = +v;
      if (armed !== i) { armed = i; return goblin(); }
      audio.carte();
      const all = K.all();
      t.hand[i] = R.draw(all, t.hand);
      armed = null; goblin();
      const el = document.querySelectorAll('.o-cards .card')[i]; if (el) el.classList.add('flip');
    },
    'table.coin': v => {
      const c = t.coins[+v];
      if (c.lost) return ui.modal(`<h2>Rendre ce jeton ?</h2><button class="plank" data-a="table.restore" data-v="${+v}">Oui, erreur de Regard</button><button class="plank gold" data-a="close">Non</button>`);
      c.lost = true; audio.cri(+v); ui.flash('red'); ui.shake(); goblin();
    },
    'table.restore': v => { t.coins[+v].lost = false; goblin(); },
    'table.ask': () => ui.modal(`<h2>${esc(t.comp.nom)}</h2><p>${esc(t.comp.def)}</p><p>Une seule fois par partie. On l’utilise ?</p><button class="plank gold" data-a="table.use">Oui, maintenant</button><button class="plank" data-a="close">Pas encore</button>`),
    'table.use': () => { t.used = true; audio.sfx('magie'); ui.flash('magic'); goblin(); },
    'table.newask': () => ui.modal('<h2>Nouvelle partie ?</h2><p>Nouvelles cartes, nouveaux jetons.</p><button class="plank" data-a="table.new">Oui</button><button class="plank gold" data-a="close">Non</button>'),
    'table.new': () => { t = fresh(); armed = null; goblin(); },
    'table.quest': () => {
      const all = lines('quetes'), other = all.filter(q => q !== lord.quest);
      if (!all.length) return;
      lord.quest = R.pick(other.length ? other : all); saveLord(); audio.sfx('magie'); seigneur();
    },
    'table.life': v => { const [i, j] = v.split('-').map(Number); const l = lord.players[i].lives; l[j] = !l[j]; saveLord(); seigneur(); },
    'table.faces': () => { const f = drawFaces(lord.players.length); lord.players.forEach((p, i) => p.face = f[i]); saveLord(); audio.sfx('magie'); seigneur(); },
    'table.pat': v => { const [i, d] = v.split(':').map(Number), p = lord.players[i]; p.patience = Math.max(0, Math.min(MAX, p.patience + d)); saveLord(); seigneur(); },
    'table.set': v => { const [i, n] = v.split(':').map(Number); lord.players[i].patience = n; saveLord(); seigneur(); },
    'table.add': () => { lord.players.push(player(lord.players.length)); saveLord(); seigneur(); },
    'table.remove': () => { lord.players.pop(); saveLord(); seigneur(); },
    'table.reviveask': () => ui.modal('<h2>Rendre vies et patience ?</h2><button class="plank" data-a="table.revive">Oui</button><button class="plank gold" data-a="close">Non</button>'),
    'table.revive': () => { lord.players.forEach(p => { p.lives = [true, true, true]; p.patience = MAX; }); saveLord(); seigneur(); }
  });
})();
