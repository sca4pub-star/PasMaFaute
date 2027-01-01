/* Autour de la table : la main du gobelin ou la fiche du Seigneur du Mal.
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
  /* Une quête par ligne : Quête | Catastrophe (la catastrophe est facultative). */
  const quests = () => lines('quetes').map(l => {
    const i = l.indexOf('|');
    return i < 0 ? { quest: l, cata: '' } : { quest: l.slice(0, i).trim(), cata: l.slice(i + 1).trim() };
  }).filter(x => x.quest);
  const MAX = 5;
  const player = i => ({ name: `Gobelin ${i + 1}`, lives: [true, true, true], patience: MAX });
  const loadLord = () => lord || (lord = store.get('lord', null) || { players: [0, 1, 2, 3].map(player), quest: '', cata: '' });
  const saveLord = () => store.set('lord', lord);

  const faces = () => CPPC.MANIFEST.trombines;
  const faceSrc = f => CPPC.PATHS.trombines + encodeURIComponent(f);
  /* n trombines au hasard, différentes tant que le dossier en contient assez (en évitant `taken`). */
  function drawFaces(n, taken = []) {
    const out = [];
    while (out.length < n) out.push(R.draw(faces(), taken.concat(out)));
    return out;
  }

  function paintCoin(i) {
    const el = document.querySelectorAll('.o-coins .coin')[i], lost = t.coins[i].lost;
    el.classList.toggle('lost', lost);
    el.setAttribute('aria-label', `Vie ${i + 1}${lost ? ', perdue' : ''}`);
  }

  /* Vies du gobelin : COINS/ (jetons) ou trombines/, selon les Options.
     Si le dossier choisi est vide, on prend l'autre. */
  const useFaces = () => (CPPC.settings.vies === 'trombines' && faces().length > 0) || !CPPC.MANIFEST.jetons.length;
  const coins = () => useFaces() ? faces() : CPPC.MANIFEST.jetons;
  const coinSrc = f => useFaces() ? faceSrc(f) : CPPC.PATHS.jetons + encodeURIComponent(f);
  function drawCoins(n) {
    const out = [];
    while (out.length < n) out.push(R.draw(coins(), out));
    return out;
  }

  /* Change les images des vies sans redessiner la page (les vies perdues le restent). */
  CPPC.refreshCoins = () => {
    const box = document.querySelector('.o-coins');
    if (!t || !box) return;
    t.coins.forEach(c => { if (!coins().includes(c.f)) c.f = R.draw(coins(), t.coins.map(x => x.f)); });
    save();
    box.classList.toggle('faces', useFaces());
    box.querySelectorAll('img').forEach((img, i) => img.src = coinSrc(t.coins[i].f));
  };

  function fresh() {
    const all = K.all(), hand = [];
    while (hand.length < 3) hand.push(R.draw(all, hand));
    return { hand, coins: drawCoins(3).map(f => ({ f, lost: false })), comp: competence(), used: false };
  }
  const save = () => store.set('table', t);
  function open() {
    ui.screen(`${P.lord('Sur ce parchemin magique, qui es-tu ?')}
      <div class="menu"><button class="plank" data-a="table.goblin">Un misérable Gobelin, à votre service, Ô Seigneur du Mal</button>
      <button class="plank dark" data-a="table.lord">Le Seigneur du Mal ! Tremblez, misérables vermines !</button></div>
      ${P.goblin('Comment on s’organise, cette fois ? Que je sache qui accuser.')}
      <figure class="qr"><img src="assets/images/icons/qr-code.png" alt="QR code du jeu" width="900" height="900"><figcaption>Scannez pour ouvrir le jeu</figcaption></figure>`, { title: 'Autour de la table', back: 'home' });
  }
  function goblin() {
    if (!t) t = store.get('table', null) || fresh();
    const all = K.all();
    t.hand = t.hand.map(c => all.includes(c) ? c : R.draw(all, t.hand));
    /* Partie enregistrée avec d'anciennes images : on tire de nouveaux jetons. */
    t.coins.forEach(c => { if (!coins().includes(c.f)) c.f = R.draw(coins(), t.coins.map(x => x.f)); });
    if (t.comp === undefined) { t.comp = competence(); t.used = false; }
    save();
    const c = t.comp;
    /* Agencement de Welcome.php + Gallery.php : jetons empilés, puis une carte pleine largeur par écran. */
    ui.screen(`
      <div class="orig">
        <div class="o-coins ${useFaces() ? 'faces' : ''}">${t.coins.map((c, i) => `<button type="button" class="coin ${c.lost ? 'lost' : ''}" data-a="table.coin" data-v="${i}" aria-label="Vie ${i + 1}${c.lost ? ', perdue' : ''}"><img src="${coinSrc(c.f)}" alt=""></button>`).join('')}</div>
        <div class="o-cards">${t.hand.map((c, i) => `<button type="button" class="card ${armed === i ? 'armed' : ''}" data-a="table.card" data-v="${i}"><img src="${K.src(c)}" alt="" draggable="false"></button><h1>${esc(c)}</h1>`).join('')}</div>
        <div class="o-extra">
          ${c ? `<div class="power ${t.used ? 'off' : ''}"><div><b>${esc(c.nom)}</b><p>${esc(c.def)}</p></div>${t.used ? '<em>déjà utilisée</em>' : '<button class="small-btn" data-a="table.ask">Utiliser</button>'}</div>` : ''}
          <button class="link" data-a="table.newask">Nouvelle partie</button>
        </div>
      </div>`, { title: 'Ma main', back: 'table.open', key: 'tg' });
  }
  /* Cinq bougies : allumées = patience restante. Toucher la dernière allumée l'éteint. */
  function candle(lit, k) {
    const h = 34 - [0, 6, 2, 8, 4][k], top = 62 - h;
    return `<svg viewBox="0 0 40 76" aria-hidden="true">
      ${lit ? `<ellipse class="halo" cx="20" cy="${top - 10}" rx="19" ry="17"/>
        <g class="fire" style="animation-delay:-${k * .23}s"><path class="f1" d="M20 ${top - 24}C30 ${top - 12} 29 ${top - 3} 20 ${top - 2}C11 ${top - 3} 10 ${top - 12} 20 ${top - 24}Z"/><path class="f2" d="M20 ${top - 14}C25 ${top - 8} 24 ${top - 3} 20 ${top - 3}C16 ${top - 3} 15 ${top - 8} 20 ${top - 14}Z"/></g>`
        : `<path class="smoke" d="M20 ${top - 4}c-7-6 7-10 0-17s3-8 3-8"/>`}
      <path class="wax" d="M10 ${top + 2}Q20 ${top - 3} 30 ${top + 2}V64H10Z"/>
      <path class="drip" d="M10 ${top + 2}Q20 ${top + 7} 30 ${top + 2}V${top + 11}q-3 4-5 0V${top + 6}q-5 2-8 1v11q-3 4-5 0Z"/>
      <path class="wick" d="M20 ${top}v-5"/>
      <path class="holder" d="M4 63h32l-4 7H8ZM14 70h12l3 5H11Z"/>
    </svg>`;
  }
  function meter(p, i) {
    return `<div class="meter ${p.patience ? '' : 'rage'}" role="group" aria-label="Patience envers ${esc(p.name)} : ${p.patience} sur ${MAX}">
      <span class="meter-label">${p.patience ? `Patience <b>${p.patience}/${MAX}</b>` : '<b>0 : fureur !</b>'}</span>
      <div class="candles">${Array.from({ length: MAX }, (_, k) => `<button type="button" class="candle ${k < p.patience ? 'on' : ''}" data-a="table.set" data-v="${i}:${k + 1}" aria-label="Patience ${k + 1}">${candle(k < p.patience, k)}</button>`).join('')}</div>
    </div>`;
  }

  function seigneur() {
    loadLord();
    if (lord.cata === undefined) lord.cata = '';
    lord.players.forEach(p => { if (p.patience === undefined) p.patience = MAX; });
    lord.players.forEach(p => { if (!faces().includes(p.face)) p.face = drawFaces(1, lord.players.map(x => x.face))[0]; });
    saveLord();
    ui.screen(`
      <div class="quest">
        <label for="quest">Quête</label>
        <div><textarea id="quest" rows="3" placeholder="Touchez le parchemin, ou écrivez votre quête…">${esc(lord.quest)}</textarea>
        <button type="button" class="parchment" data-a="table.quest" aria-label="Tirer une quête au hasard"><img src="${CPPC.PATHS.parchemin}" alt=""></button></div>
      </div>
      <div class="quest">
        <label for="cata">Catastrophe</label>
        <div><textarea id="cata" rows="3" placeholder="Ce qui a mal tourné…">${esc(lord.cata)}</textarea></div>
      </div>
      <ul class="roster">${lord.players.map((p, i) => `<li>
        <input data-player="${i}" value="${esc(p.name)}" maxlength="16" aria-label="Nom du joueur ${i + 1}">
        <div class="lives-box"><span>Vies <b>${p.lives.filter(Boolean).length}/${p.lives.length}</b></span>
        <div class="lives">${p.lives.map((alive, j) => `<button type="button" class="life ${alive ? '' : 'lost'}" data-a="table.life" data-v="${i}-${j}" aria-label="Vie ${j + 1} : ${alive ? 'intacte' : 'perdue'}"><img src="${alive ? faceSrc(p.face) : CPPC.PATHS.crane}" alt=""></button>`).join('')}</div></div>
        ${meter(p, i)}
      </li>`).join('')}</ul>
      <div class="actions"><button class="small-btn" data-a="table.add" ${lord.players.length >= 10 ? 'disabled' : ''}>+ Joueur</button><button class="small-btn" data-a="table.remove" ${lord.players.length <= 1 ? 'disabled' : ''}>− Joueur</button></div>
      <button class="link" data-a="table.reviveask">Rendre vies et patience</button>
      <button class="link" data-a="table.faces">Changer les trombines</button>`, { title: 'Le Seigneur du Mal', back: 'table.open', key: 'tl' });
  }
  document.addEventListener('input', e => {
    if (!lord) return;
    if (e.target.id === 'quest') lord.quest = e.target.value;
    else if (e.target.id === 'cata') lord.cata = e.target.value;
    else if (e.target.dataset.player !== undefined) lord.players[+e.target.dataset.player].name = e.target.value;
    else return;
    saveLord();
  });

  Object.assign(actions, {
    'table.open': () => { armed = null; open(); },
    'table.goblin': goblin,
    'table.lord': seigneur,
    /* La main est modifiée sur place (sans redessiner l'écran) : rien ne défile. */
    'table.card': v => {
      const i = +v, all = document.querySelectorAll('.o-cards .card'), el = all[i];
      if (el.dataset.busy) return;
      if (armed !== i) { all.forEach(c => c.classList.remove('armed')); armed = i; el.classList.add('armed'); return; }
      audio.carte();
      armed = null; el.dataset.busy = '1';
      const next = R.draw(K.all(), t.hand);
      t.hand[i] = next; save();
      const pre = new Image();
      pre.onload = pre.onerror = () => {
        el.querySelector('img').src = K.src(next);
        el.nextElementSibling.textContent = next;
        el.classList.remove('armed', 'flip'); void el.offsetWidth; el.classList.add('flip');
        delete el.dataset.busy;
      };
      pre.src = K.src(next);
    },
    'table.coin': v => {
      const c = t.coins[+v];
      if (c.lost) return ui.modal(`<h2>Rendre cette vie ?</h2><button class="plank" data-a="table.restore" data-v="${+v}">Oui, erreur de Regard</button><button class="plank gold" data-a="close">Non</button>`);
      c.lost = true; save(); audio.cri(+v); ui.flash('red');
      if (CPPC.settings.vibre && navigator.vibrate) navigator.vibrate([80, 40, 120]);
      paintCoin(+v);
    },
    'table.restore': v => { t.coins[+v].lost = false; save(); paintCoin(+v); },
    'table.ask': () => ui.modal(`<h2>${esc(t.comp.nom)}</h2><p>${esc(t.comp.def)}</p><p>Une seule fois par partie. On l’utilise ?</p><button class="plank gold" data-a="table.use">Oui, maintenant</button><button class="plank" data-a="close">Pas encore</button>`),
    'table.use': () => {
      t.used = true; save(); audio.sfx('magie'); ui.flash('magic');
      const box = document.querySelector('.o-extra .power');
      box.classList.add('off'); box.querySelector('button').outerHTML = '<em>déjà utilisée</em>';
    },
    'table.newask': () => ui.modal('<h2>Nouvelle partie ?</h2><p>Nouvelles cartes, nouveaux jetons.</p><button class="plank" data-a="table.new">Oui</button><button class="plank gold" data-a="close">Non</button>'),
    'table.new': () => { t = fresh(); armed = null; goblin(); },
    'table.quest': () => {
      const all = quests(), other = all.filter(q => q.quest !== lord.quest);
      if (!all.length) return;
      const q = R.pick(other.length ? other : all);
      lord.quest = q.quest; lord.cata = q.cata; saveLord(); audio.sfx('magie'); seigneur();
    },
    'table.life': v => { const [i, j] = v.split('-').map(Number); const l = lord.players[i].lives; l[j] = !l[j]; saveLord(); seigneur(); },
    'table.faces': () => { const f = drawFaces(lord.players.length); lord.players.forEach((p, i) => p.face = f[i]); saveLord(); audio.sfx('magie'); seigneur(); },
    'table.set': v => {
      const [i, n] = v.split(':').map(Number), p = lord.players[i];
      p.patience = p.patience === n ? n - 1 : n;
      if (!p.patience) { audio.sfx('gong'); ui.shake(); }
      saveLord(); seigneur();
    },
    'table.add': () => { lord.players.push(player(lord.players.length)); saveLord(); seigneur(); },
    'table.remove': () => { lord.players.pop(); saveLord(); seigneur(); },
    'table.reviveask': () => ui.modal('<h2>Rendre vies et patience ?</h2><button class="plank" data-a="table.revive">Oui</button><button class="plank gold" data-a="close">Non</button>'),
    'table.revive': () => { lord.players.forEach(p => { p.lives = [true, true, true]; p.patience = MAX; }); saveLord(); seigneur(); }
  });
})();
