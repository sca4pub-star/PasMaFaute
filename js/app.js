/* Navigation, accueil, options, règles, effets. */
(() => {
  const $ = s => document.querySelector(s);
  const store = {
    get(k, d) { try { const v = localStorage.getItem('cppc.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { v === null ? localStorage.removeItem('cppc.' + k) : localStorage.setItem('cppc.' + k, JSON.stringify(v)); } catch (e) {} }
  };
  CPPC.store = store;
  CPPC.settings = Object.assign({ sons: true, musique: false, volume: .8, vibre: true, vies: 'jetons', calme: matchMedia('(prefers-reduced-motion: reduce)').matches }, store.get('settings', {}));
  const actions = CPPC.actions = {};
  store.set('shared', null); // ancienne partie « appareil partagé »

  const ui = CPPC.ui = {
    /* Affiche un écran de jeu. back = action du bouton retour. */
    screen(body, { title = '', back = 'home', key = '' } = {}) {
      const el = $('#game'), same = key && el.dataset.key === key;
      const y = same ? el.scrollTop : 0;
      el.dataset.key = key;
      el.innerHTML = `<header class="bar"><button class="icon" data-a="${back}" aria-label="Retour">‹</button><h2>${title}</h2><button class="icon" data-a="options" aria-label="Options">⚙</button></header><main class="${same ? 'still' : 'enter'}">${body}</main>`;
      $('#home').hidden = true; el.hidden = false; el.scrollTop = y;
    },
    home() { $('#game').hidden = true; $('#home').hidden = false; },
    modal(html) { const m = $('#modal'); m.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`; m.hidden = false; },
    close() { $('#modal').hidden = true; },
    shake() { if (CPPC.settings.vibre && navigator.vibrate) navigator.vibrate([80, 40, 120]); if (CPPC.settings.calme) return; const b = document.body; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); },
    flash(kind) { const f = $('#flash'); f.className = ''; void f.offsetWidth; f.className = CPPC.settings.calme ? '' : kind; },
  };

  /* D'où vient la liste des fichiers, et fichiers de IMAGES/ que le jeu ne peut pas utiliser. */
  let source = 'liste du jeu (js/assets-manifest.js)', ignored = [];
  function cardCount() {
    const files = CPPC.MANIFEST.cartes, titles = files.map(CPPC.cards.title);
    const twins = [...new Set(titles.filter((x, i) => titles.indexOf(x) !== i))];
    const names = a => a.map(CPPC.cards.esc).join(', ');
    return `<div class="count">
      <div class="row"><span>Images prises en compte (IMAGES)</span><b id="count">${files.length}</b></div>
      <small>Source : ${source}</small>
      ${ignored.length ? `<small class="warn">Ignorés (format non reconnu ou sous-dossier) : ${names(ignored)}</small>` : ''}
      ${twins.length ? `<small class="warn">Même nom en plusieurs formats, un seul affiché : ${names(twins)}</small>` : ''}
    </div>`;
  }

  function options() {
    const s = CPPC.settings;
    const check = (k, label) => `<label class="row"><span>${label}</span><input type="checkbox" data-set="${k}" ${s[k] ? 'checked' : ''}></label>`;
    ui.modal(`<h2>Options</h2>
      ${check('sons', 'Bruitages et cris')}${check('musique', 'Musique d’ambiance')}
      <label class="row"><span>Volume</span><input type="range" min="0" max="1" step="0.05" value="${s.volume}" data-set="volume"></label>
      <label class="row"><span>Vies du gobelin</span><select data-set="vies">${[['jetons', 'Jetons'], ['trombines', 'Trombines']].map(([v, n]) => `<option value="${v}" ${s.vies === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      ${check('vibre', 'Vibrations')}${check('calme', 'Réduire les animations')}
      ${cardCount()}
      <button class="link" data-a="fullscreen">Plein écran</button>
      <button class="link" data-a="about">Crédits</button>
      <button class="plank" data-a="close">Fermer</button>`);
  }

  Object.assign(actions, {
    home: ui.home, options, close: ui.close,
    play() { CPPC.audio.unlock(); CPPC.audio.music(); CPPC.audio.sfx('magie'); ui.flash('magic'); actions['table.open'](); },
    fullscreen() { const d = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (d.requestFullscreen) d.requestFullscreen(); else ui.modal('<p>Sur iPhone : Partager, puis « Sur l’écran d’accueil ».</p><button class="plank" data-a="close">Fermer</button>'); },
    about() { ui.modal('<h2>Crédits</h2><p><b>C’était pas prévu, chef !</b></p><p>Illustration de lancement et son de carte : fournis par l’auteur du jeu.</p><p>Cartes, trombines, cris et musique provisoires : créés pour cette refonte.</p><p><b>Remerciements au Seigneur du Mal pour sa mansuétude.</b></p><p>Police Crimson Text (SIL Open Font License).</p><button class="plank" data-a="close">Fermer</button>'); }
  });

  document.addEventListener('click', e => {
    if (e.target.id === 'modal') return ui.close();
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
    const a = b.dataset.a;
    if (!['play', 'table.card', 'table.coin'].includes(a)) CPPC.audio.sfx('clic');
    if (!['options', 'about', 'fullscreen'].includes(a)) ui.close();
    if (actions[a]) actions[a](b.dataset.v, b);
  });
  document.addEventListener('change', e => {
    const k = e.target.dataset.set; if (!k) return;
    const s = CPPC.settings;
    s[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'range' ? +e.target.value : e.target.value;
    store.set('settings', s);
    document.body.classList.toggle('calme', s.calme);
    if (k === 'vies') CPPC.refreshCoins();
    if (k === 'musique' || k === 'volume') CPPC.audio.music();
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
  CPPC.PATHS.jetons = CPPC.PATHS.jetons || 'COINS/';
  CPPC.MANIFEST.jetons = CPPC.MANIFEST.jetons || [];
  CPPC.MANIFEST.sons = CPPC.MANIFEST.sons || [];
  CPPC.MANIFEST.trombines = CPPC.MANIFEST.trombines || [];
  function applyListing(paths) {
    const img = /\.(jpe?g|png|gif|webp|svg)$/i, snd = /\.(mp3|wav|ogg|m4a)$/i;
    [['cartes', 'images', img], ['jetons', 'coins', img], ['trombines', 'trombines', img], ['sons', 'sons', snd]].forEach(([key, dir, ext]) => {
      const found = paths.filter(p => { const s = p.split('/'); return s.length === 2 && s[0].toLowerCase() === dir && s[1][0] !== '.' && ext.test(s[1]); });
      if (!found.length) return;
      CPPC.PATHS[key] = found[0].split('/')[0] + '/';
      if (key === 'cartes') ignored = paths.filter(p => { const s = p.split('/'); return s[0].toLowerCase() === dir && s[s.length - 1][0] !== '.' && !(s.length === 2 && ext.test(p)); }).map(p => p.slice(p.indexOf('/') + 1));
      CPPC.MANIFEST[key] = found.filter(p => p.startsWith(CPPC.PATHS[key])).map(p => p.split('/')[1]).sort((a, b) => a.localeCompare(b));
    });
  }
  const host = location.hostname;
  if (host.endsWith('.github.io')) {
    const owner = host.slice(0, -'.github.io'.length);
    const first = location.pathname.split('/')[1];
    const repo = first && !first.includes('.') ? first : host;
    const saved = store.get('listing.' + repo, null);
    if (saved) { applyListing(saved); source = 'dernière lecture de GitHub'; }
    fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/HEAD?recursive=1`)
      .then(r => { if (r.ok) return r.json(); if (r.status === 403 || r.status === 429) source += ', limite GitHub atteinte, réessayez dans une heure'; return null; })
      .then(d => {
        if (!d || !d.tree) return;
        const paths = d.tree.filter(x => x.type === 'blob' && x.path.includes('/')).map(x => x.path);
        store.set('listing.' + repo, paths); applyListing(paths); source = 'dossier GitHub, lu à l’instant';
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

  if (location.protocol.startsWith('http') && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
