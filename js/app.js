/* Navigation, accueil, options, règles, effets. */
(() => {
  const $ = s => document.querySelector(s);
  const store = {
    get(k, d) { try { const v = localStorage.getItem('cppc.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { v === null ? localStorage.removeItem('cppc.' + k) : localStorage.setItem('cppc.' + k, JSON.stringify(v)); } catch (e) {} }
  };
  CPPC.store = store;
  CPPC.settings = Object.assign({ sons: true, musique: false, volume: .8, vibre: true, chrono: 45, calme: matchMedia('(prefers-reduced-motion: reduce)').matches }, store.get('settings', {}));
  const actions = CPPC.actions = {};
  let timer = null;

  const ui = CPPC.ui = {
    stopTimer() { clearInterval(timer); timer = null; },
    /* Affiche un écran de jeu. back = action du bouton retour. */
    screen(body, { title = '', back = 'menu', key = '' } = {}) {
      ui.stopTimer();
      const el = $('#game'), same = key && el.dataset.key === key;
      const y = same ? el.scrollTop : 0;
      el.dataset.key = key;
      el.innerHTML = `<header class="bar"><button class="icon" data-a="${back}" aria-label="Retour">‹</button><h2>${title}</h2><button class="icon" data-a="options" aria-label="Options">⚙</button></header><main class="${same ? 'still' : 'enter'}">${body}</main>`;
      $('#home').hidden = true; el.hidden = false; el.scrollTop = y;
    },
    home() { ui.stopTimer(); $('#game').hidden = true; $('#home').hidden = false; },
    modal(html) { const m = $('#modal'); m.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`; m.hidden = false; },
    close() { $('#modal').hidden = true; },
    shake() { if (CPPC.settings.vibre && navigator.vibrate) navigator.vibrate([80, 40, 120]); if (CPPC.settings.calme) return; const b = document.body; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); },
    flash(kind) { const f = $('#flash'); f.className = ''; void f.offsetWidth; f.className = CPPC.settings.calme ? '' : kind; },
    countdown(sec) {
      ui.stopTimer();
      const el = $('#chrono'); if (!el || !sec) return;
      let left = sec;
      const paint = () => { el.style.setProperty('--p', left / sec); el.querySelector('b').textContent = left; };
      paint();
      timer = setInterval(() => {
        left--; paint();
        if (left <= 5 && left > 0) CPPC.audio.sfx('tic');
        if (left <= 0) { ui.stopTimer(); el.classList.add('over'); CPPC.audio.sfx('gong'); el.querySelector('b').textContent = '!'; }
      }, 1000);
    }
  };

  function menu() {
    const saved = store.get('shared', null);
    ui.screen(`
      ${CPPC.characters.goblin('Comment on s’organise, cette fois ? Que je sache qui accuser.')}
      <div class="menu">
        <button class="plank" data-a="table.open">Un téléphone par joueur<small>Chacun sa main, autour de la table</small></button>
        <button class="plank" data-a="shared.setup">Un appareil partagé<small>3 à 8 joueurs, le jeu mène la partie</small></button>
        ${saved ? '<button class="plank resume" data-a="shared.resume">Reprendre la partie<small>Appareil partagé, manche ' + (+saved.round) + '</small></button>' : ''}
        <button class="link" data-a="rules">Comment jouer ?</button>
      </div>
      <figure class="qr"><img src="assets/images/icons/qr-code.png" alt="QR code du jeu" width="900" height="900"><figcaption>Scannez pour ouvrir le jeu</figcaption></figure>`, { title: 'Jouer', back: 'home' });
  }

  function options() {
    const s = CPPC.settings;
    const check = (k, label) => `<label class="row"><span>${label}</span><input type="checkbox" data-set="${k}" ${s[k] ? 'checked' : ''}></label>`;
    ui.modal(`<h2>Options</h2>
      ${check('sons', 'Bruitages et cris')}${check('musique', 'Musique d’ambiance')}
      <label class="row"><span>Volume</span><input type="range" min="0" max="1" step="0.05" value="${s.volume}" data-set="volume"></label>
      ${check('vibre', 'Vibrations')}${check('calme', 'Réduire les animations')}
      <label class="row"><span>Chrono de défense</span><select data-set="chrono">${[0, 30, 45, 60, 90].map(v => `<option value="${v}" ${+s.chrono === v ? 'selected' : ''}>${v ? v + ' s' : 'Aucun'}</option>`).join('')}</select></label>
      <button class="link" data-a="rules">Règles du jeu</button>
      <button class="link" data-a="fullscreen">Plein écran</button>
      <button class="link" data-a="about">Crédits</button>
      <button class="plank" data-a="close">Fermer</button>`);
  }

  function rules() {
    ui.modal(`<h2>Règles</h2>
      <p>Le Seigneur du Mal confie une mission. Elle tourne à la catastrophe. Il veut un coupable.</p>
      <h3>Se défendre</h3>
      <p>Le gobelin accusé choisit une carte et invente une excuse qui l’utilise. Il peut ensuite accuser un autre gobelin, qui doit se défendre à son tour.</p>
      <h3>Le verdict</h3>
      <p>Excuse convaincante : la faute passe au gobelin désigné, ou tout le monde est gracié. Excuse lamentable (hésitation, contradiction, carte oubliée) : <b>Regard Noir</b>, un jeton de grâce en moins.</p>
      <h3>La patience</h3>
      <p>Chaque accusation l’entame. À zéro, plus question d’accuser : le dernier doit s’en sortir seul.</p>
      <h3>Fin de partie</h3>
      <p>Dès qu’un gobelin perd son troisième jeton. Gagne celui qui en a le plus, puis celui qui a le plus de bagou (les excuses réussies).</p>
      <button class="plank" data-a="close">Compris, chef</button>`);
  }

  Object.assign(actions, {
    home: ui.home, menu, options, rules, close: ui.close,
    play() { CPPC.audio.unlock(); CPPC.audio.music(); CPPC.audio.sfx('magie'); ui.flash('magic'); menu(); },
    fullscreen() { const d = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (d.requestFullscreen) d.requestFullscreen(); else ui.modal('<p>Sur iPhone : Partager, puis « Sur l’écran d’accueil ».</p><button class="plank" data-a="close">Fermer</button>'); },
    about() { ui.modal('<h2>Crédits</h2><p><b>C’était pas prévu, chef !</b></p><p>Illustration de lancement et son de carte : fournis par l’auteur du jeu.</p><p>Cartes, jetons, cris et musique provisoires : créés pour cette refonte.</p><p>Police Crimson Text (SIL Open Font License).</p><button class="plank" data-a="close">Fermer</button>'); }
  });

  document.addEventListener('click', e => {
    if (e.target.id === 'modal') return ui.close();
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
    const a = b.dataset.a;
    if (!['play', 'table.card', 'table.coin'].includes(a)) CPPC.audio.sfx('clic');
    if (!['options', 'rules', 'about', 'fullscreen'].includes(a)) ui.close();
    if (actions[a]) actions[a](b.dataset.v, b);
  });
  document.addEventListener('change', e => {
    const k = e.target.dataset.set; if (!k) return;
    const s = CPPC.settings;
    s[k] = e.target.type === 'checkbox' ? e.target.checked : +e.target.value;
    store.set('settings', s);
    document.body.classList.toggle('calme', s.calme);
    CPPC.audio.music();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') ui.close(); });

  /* Typographie française : pas de « ? ! : » seul en début de ligne. */
  const typo = n => {
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    for (let t; (t = w.nextNode());) { const v = t.nodeValue.replace(/ (?=[?!:;»])|(?<=«) /g, '\u00a0'); if (v !== t.nodeValue) t.nodeValue = v; }
  };
  ['#game', '#modal'].forEach(q => new MutationObserver(() => typo($(q))).observe($(q), { childList: true, subtree: true }));

  /* Braises violettes en fond */
  const sparks = $('#sparks');
  for (let i = 0; i < 26; i++) {
    const s = document.createElement('i');
    s.style.cssText = `left:${Math.random() * 100}%;--d:${6 + Math.random() * 9}s;--w:${-Math.random() * 12}s;--z:${2 + Math.random() * 5}px;--x:${Math.random() * 80 - 40}px`;
    if (i % 4 === 0) s.className = 'gold';
    sparks.appendChild(s);
  }
  document.body.classList.toggle('calme', CPPC.settings.calme);

  /* Sur github.io, on lit la vraie liste des fichiers du dépôt (public) : le jeu suit alors le contenu
     des dossiers quel que soit le réglage de Pages, et même si leurs majuscules diffèrent.
     Une seule requête, gratuite ; en cas d'échec, js/assets-manifest.js reste utilisé. */
  CPPC.PATHS.trombines = CPPC.PATHS.trombines || 'trombines/';
  CPPC.PATHS.parchemin = 'assets/images/icons/parchemin.webp';
  CPPC.MANIFEST.sons = CPPC.MANIFEST.sons || [];
  CPPC.MANIFEST.trombines = CPPC.MANIFEST.trombines || [];
  function applyListing(paths) {
    const img = /\.(jpe?g|png|gif|webp|svg)$/i, snd = /\.(mp3|wav|ogg|m4a)$/i;
    [['cartes', 'images', img], ['jetons', 'coins', img], ['trombines', 'trombines', img], ['sons', 'sons', snd]].forEach(([key, dir, ext]) => {
      const found = paths.filter(p => { const s = p.split('/'); return s.length === 2 && s[0].toLowerCase() === dir && s[1][0] !== '.' && ext.test(s[1]); });
      if (!found.length) return;
      CPPC.PATHS[key] = found[0].split('/')[0] + '/';
      CPPC.MANIFEST[key] = found.filter(p => p.startsWith(CPPC.PATHS[key])).map(p => p.split('/')[1]).sort((a, b) => a.localeCompare(b));
    });
  }
  const host = location.hostname;
  if (host.endsWith('.github.io')) {
    const owner = host.slice(0, -'.github.io'.length);
    const first = location.pathname.split('/')[1];
    const repo = first && !first.includes('.') ? first : host;
    const saved = store.get('listing.' + repo, null);
    if (saved) applyListing(saved);
    fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/HEAD?recursive=1`)
      .then(r => r.ok ? r.json() : null)
      .then(d => {
        if (!d || !d.tree) return;
        const paths = d.tree.filter(x => x.type === 'blob' && x.path.split('/').length === 2).map(x => x.path);
        store.set('listing.' + repo, paths); applyListing(paths);
      }).catch(() => {});
  }

  /* Une image introuvable est signalée à l'écran avec son chemin. */
  document.addEventListener('error', e => {
    const el = e.target;
    if (el.tagName !== 'IMG' || !el.closest('#game')) return;
    let box = $('#missing');
    if (!box) { box = document.createElement('div'); box.id = 'missing'; document.body.appendChild(box); box.onclick = () => box.remove(); }
    box.textContent = 'Image introuvable : ' + decodeURIComponent(el.getAttribute('src')) + ' (toucher pour fermer)';
    box.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:40;background:#a62f36;color:#fff;border-radius:10px;padding:10px;text-align:center;font-size:.95rem;overflow-wrap:anywhere';
  }, true);

  /* quetes.txt et competences.txt : relus à chaque lancement quand le jeu est en ligne.
     Accepte les fichiers enregistrés en UTF-8 ou en ANSI (Bloc-notes Windows). */
  if (location.protocol.startsWith('http')) {
    ['quetes', 'competences'].forEach(n => fetch(n + '.txt', { cache: 'no-cache' }).then(r => r.ok ? r.arrayBuffer() : null).then(b => {
      if (!b) return;
      try { CPPC.TXT[n] = new TextDecoder('utf-8', { fatal: true }).decode(b); }
      catch (e) { CPPC.TXT[n] = new TextDecoder('windows-1252').decode(b); }
    }).catch(() => {}));
  }

  /* En ligne : les fichiers data/*.json priment sur la copie de js/data.js. */
  if (location.protocol.startsWith('http')) {
    Promise.all(['cards', 'characters', 'events'].map(n => fetch(`data/${n}.json`).then(r => r.ok ? r.json() : null).catch(() => null)))
      .then(([a, b, c]) => { if (a) CPPC.DATA.cards = a; if (b) CPPC.DATA.characters = b; if (c) CPPC.DATA.events = c; });
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
