/* Mode « appareil partagé » */
(() => {
  const { ui, actions, store, audio } = CPPC;
  const K = CPPC.cards, P = CPPC.characters, R = CPPC.rules.shared, esc = K.esc;
  let g = null, names = ['', '', ''], mode = 'joueur', sel = [], target = null, stealing = false;

  const save = () => store.set('shared', g && g.phase !== 'fin' ? g : null);
  const name = i => esc(g.players[i].name);
  const who = () => g.seigneur >= 0 ? name(g.seigneur) : 'la table';
  const coins = p => `<span class="pips">${[0, 1, 2].map(i => `<img src="${K.coinSrc(CPPC.MANIFEST.jetons[i % CPPC.MANIFEST.jetons.length])}" alt="" class="${i < p.jetons ? '' : 'lost'}">`).join('')}</span>`;
  const scores = () => `<ul class="scores">${g.players.map((p, i) => `<li class="${i === g.accused ? 'on' : ''}"><b>${esc(p.name)}</b>${i === g.seigneur ? '<em>Seigneur</em>' : ''}${coins(p)}<small>bagou ${p.bagou}</small></li>`).join('')}</ul>`;
  const patience = () => `<div class="patience" aria-label="Patience du Seigneur : ${g.patience}"><span>Patience</span>${g.patience ? '<i></i>'.repeat(g.patience) : '<b>à bout !</b>'}</div>`;
  const recap = () => `<div class="scroll small"><b>La catastrophe</b><p>${esc(g.cata)}</p></div>`;
  const screen = (body, key) => ui.screen(body, { title: `Manche ${g.round}`, back: 'shared.quit', key });

  function setup() {
    screen0(`${P.lord('Qui sont ces avortons ? Donnez-moi des noms.')}
      <div class="names">${names.map((n, i) => `<input maxlength="14" data-name="${i}" value="${esc(n)}" placeholder="Gobelin ${i + 1}" aria-label="Nom du joueur ${i + 1}">`).join('')}</div>
      <div class="actions"><button class="small-btn" data-a="shared.add" ${names.length >= 8 ? 'disabled' : ''}>+ Joueur</button><button class="small-btn" data-a="shared.remove" ${names.length <= 3 ? 'disabled' : ''}>− Joueur</button></div>
      <h3>Qui juge les excuses ?</h3>
      <div class="actions">
        <button class="small-btn ${mode === 'joueur' ? 'sel' : ''}" data-a="shared.mode" data-v="joueur">Un Seigneur tournant</button>
        <button class="small-btn ${mode === 'table' ? 'sel' : ''}" data-a="shared.mode" data-v="table">Le vote de la table</button>
      </div>
      <button class="plank gold" data-a="shared.begin">Commencer</button>`);
  }
  const screen0 = body => ui.screen(body, { title: 'Les gobelins', back: 'menu', key: 'setup' });
  document.addEventListener('input', e => { if (e.target.dataset.name !== undefined) names[+e.target.dataset.name] = e.target.value; });

  function render() {
    save();
    const p = g.players[g.accused], ph = g.phase;
    if (ph === 'mission') {
      audio.sfx('magie');
      screen(`${P.lord(P.line('mission'))}
        <div class="scroll"><b>Mission</b><p>${esc(g.mission)}.</p></div>
        <p class="hint">${g.seigneur >= 0 ? `<b>${who()}</b> est le Seigneur : lisez à voix haute, avec la grosse voix.` : 'Lisez la mission à voix haute.'}</p>
        <button class="plank gold" data-a="shared.back">Le gobelin revient…</button>${scores()}`);
    } else if (ph === 'retour') {
      audio.sfx('chute'); ui.shake();
      screen(`${P.goblin('Alors… il y a eu un léger contretemps.', 'colere')}
        <div class="scroll doom"><b>Catastrophe</b><p>${esc(g.cata)}</p></div>
        ${P.lord(P.line('retour'), 'colere')}
        <button class="plank gold" data-a="shared.who">Qui est responsable ?</button>`);
    } else if (ph === 'passe') {
      screen(`<div class="pass"><div class="portrait big"><img src="${CPPC.PATHS.gobelin}" alt=""></div>
        <p>Passez l’appareil à</p><h1>${name(g.accused)}</h1>
        ${g.accuser !== null ? `<p><b>${name(g.accuser)}</b> vous accuse : « ${esc(g.line || '')} »</p>` : '<p>Les soupçons tombent sur vous.</p>'}
        <p class="hint">Les autres, on ne regarde pas les cartes.</p>
        <button class="plank gold" data-a="shared.ready">C’est moi</button></div>`);
    } else if (ph === 'defense') {
      const pw = P.power(p.pw);
      const need = g.need2 ? 2 : 1;
      const usable = !p.used && p.pw !== 'pleurnicheur' && !(p.pw === 'menteur' && g.accuser === null);
      screen(`${patience()}
        ${g.twist ? `<div class="twist"><b>${esc(g.twist.titre)}</b><p>${esc(g.twist.texte)}</p></div>` : ''}
        ${g.rules.filter(r => !g.twist || r !== g.twist.texte).map(r => `<div class="twist"><p>${esc(r)}</p></div>`).join('')}
        ${recap()}
        <h3>${name(g.accused)}, ${need === 2 ? 'choisissez 2 cartes' : 'choisissez votre excuse'}</h3>
        <div class="hand">${p.hand.map((c, i) => K.html(c, `data-a="shared.select" data-v="${i}"`, sel.includes(i) ? 'sel' : '', i)).join('')}</div>
        <p class="hint">${need === 1 ? 'Une carte suffit. Deux si vous vous sentez en verve.' : 'Les deux doivent apparaître dans l’histoire.'}</p>
        <button class="plank gold" data-a="shared.lay" ${sel.length >= need ? '' : 'disabled'}>J’abats ${sel.length > 1 ? 'mes cartes' : 'ma carte'}</button>
        <div class="power ${usable ? '' : 'off'}"><div><b>${pw.nom}</b><p>${pw.pouvoir}</p></div>${usable ? '<button class="small-btn" data-a="shared.power">Utiliser</button>' : `<em>${p.used ? 'déjà utilisé' : 'en réserve'}</em>`}</div>
        ${stealing ? `<div class="targets">${g.players.map((o, i) => i === g.accused ? '' : `<button class="small-btn" data-a="shared.steal" data-v="${i}">${esc(o.name)}</button>`).join('')}</div>` : ''}`, 'def' + g.round + g.accused);
    } else if (ph === 'expose') {
      const others = R.gobelins(g).filter(i => i !== g.accused);
      screen(`${patience()}${recap()}
        <div class="hand shown">${g.played.map((c, i) => K.html(c, 'tabindex="-1"', '', i)).join('')}</div>
        ${g.rules.map(r => `<div class="twist"><p>${esc(r)}</p></div>`).join('')}
        ${P.lord(P.line('attente'))}
        ${CPPC.settings.chrono ? '<div id="chrono"><b></b></div>' : ''}
        <p class="hint"><b>${name(g.accused)}</b>, racontez ! Puis, si vous voulez, dénoncez.</p>
        ${g.patience > 0 && others.length ? `<h3>Accuser…</h3><div class="targets">${others.map(i => `<button class="small-btn" data-a="shared.accuse" data-v="${i}">${name(i)}</button>`).join('')}</div>` : '<p class="hint">Plus personne à accuser : la patience est à bout.</p>'}
        <button class="plank" data-a="shared.alone">Je n’accuse personne</button>`);
      ui.countdown(CPPC.settings.chrono);
    } else if (ph === 'verdict') {
      screen(`${P.lord(g.target !== null ? P.line('transfert') : P.line('attente'))}
        ${g.target !== null ? `<div class="scroll small"><b>${name(g.accused)} accuse ${name(g.target)}</b><p>« ${esc(g.line)} »</p></div>` : ''}
        <div class="hand mini">${g.played.map(c => K.html(c, 'tabindex="-1"')).join('')}</div>
        <p class="hint">${g.seigneur >= 0 ? `Au Seigneur (<b>${who()}</b>) de trancher.` : 'La table vote à main levée.'}</p>
        <button class="plank good" data-a="shared.verdict" data-v="1">${g.target !== null ? `Ça se tient : ${name(g.target)} doit s’expliquer` : 'Ça se tient : gracié'}</button>
        <button class="plank bad" data-a="shared.verdict" data-v="0">Lamentable : Regard Noir pour ${name(g.accused)}</button>`);
    } else if (ph === 'sursis') {
      screen(`${P.goblin('Pas le Regard ! J’ai une famille ! Plusieurs, même !', 'colere')}
        <p class="hint"><b>${name(g.accused)}</b> peut utiliser « Le Pleurnicheur » (une seule fois).</p>
        <button class="plank gold" data-a="shared.cry">Fondre en larmes</button>
        <button class="plank bad" data-a="shared.endure">Encaisser le Regard Noir</button>`);
    } else if (ph === 'resultat') {
      const r = g.result;
      screen(`${r.grace ? P.lord(r.cried ? 'Arrête de couler sur mes dalles. Va-t’en.' : P.line('gracie'), 'content') : P.lord(P.line('noir'), 'colere')}
        <h1 class="verdict ${r.grace ? '' : 'bad'}">${r.grace ? 'Gracié !' : 'Regard Noir !'}</h1>
        <p class="hint">${r.grace ? `${name(r.who)} s’en tire.` : `${name(r.who)} : ${Math.max(0, r.lost)} jeton(s) de grâce restant(s).`}</p>
        ${scores()}
        <button class="plank gold" data-a="shared.next">${R.isOver(g) ? 'Voir le classement' : 'Manche suivante'}</button>`);
    } else if (ph === 'fin') {
      const rk = R.ranking(g);
      screen(`${P.goblin('J’ai gagné ? C’est pas moi ! Ah, si, là c’est moi.', 'content')}
        <h1 class="verdict">${esc(rk[0].name)} l’emporte</h1>
        <ol class="ranking">${rk.map(x => `<li><b>${esc(x.name)}</b> ${coins(x)} <small>bagou ${x.bagou}</small></li>`).join('')}</ol>
        <button class="plank gold" data-a="shared.begin" data-v="again">Rejouer</button><button class="plank" data-a="home">Accueil</button>`);
    }
  }

  function glareFx() {
    if (g.phase !== 'resultat') return;
    if (g.result.grace) { audio.sfx('grace'); ui.flash('magic'); }
    else { audio.sfx('gong'); audio.cri(2 - Math.max(0, g.result.lost)); ui.flash('red'); ui.shake(); }
  }
  const go = phase => { if (phase) g.phase = phase; sel = []; stealing = false; render(); };

  Object.assign(actions, {
    'shared.setup': () => { if (g) { names = g.players.map(p => p.name); mode = g.seigneurMode; } setup(); },
    'shared.add': () => { names.push(''); setup(); },
    'shared.remove': () => { names.pop(); setup(); },
    'shared.mode': v => { mode = v; setup(); },
    'shared.begin': v => {
      const again = v === 'again' && g;
      const list = again ? g.players.map(p => p.name) : names.map((n, i) => n.trim() || `Gobelin ${i + 1}`);
      g = R.newGame(list, again ? g.seigneurMode : mode, +CPPC.settings.chrono, K.all()); go();
    },
    'shared.resume': () => { g = store.get('shared', null); if (!g) return actions.menu(); g.cards = K.all(); g.players.forEach(p => { p.hand = p.hand.filter(c => g.cards.includes(c)); R.fill(g, p, 3); }); go(); },
    'shared.quit': () => ui.modal('<h2>Quitter la manche ?</h2><p>La partie est sauvegardée sur cet appareil.</p><button class="plank" data-a="menu">Quitter</button><button class="plank gold" data-a="close">Continuer à jouer</button>'),
    'shared.back': () => go('retour'),
    'shared.who': () => {
      const el = document.querySelector('[data-a="shared.who"]'), ids = R.gobelins(g);
      el.disabled = true;
      let i = 0; const n = CPPC.settings.calme ? 1 : 14;
      (function spin() {
        if (!el.isConnected) return;
        if (++i < n) { el.textContent = g.players[ids[i % ids.length]].name + ' ?'; audio.sfx('tic'); setTimeout(spin, 60 + i * 12); }
        else go('passe');
      })();
    },
    'shared.ready': () => go('defense'),
    'shared.select': v => {
      const i = +v; audio.carte();
      if (sel.includes(i)) sel = sel.filter(x => x !== i); else { sel.push(i); if (sel.length > 2) sel.shift(); }
      render();
    },
    'shared.lay': () => { const cards = sel.map(i => g.players[g.accused].hand[i]); audio.carte(); R.play(g, cards, null); go('expose'); },
    'shared.accuse': v => { g.target = +v; const a = CPPC.rules.pick(CPPC.DATA.cards.accusations); g.line = `${a.titre} ${a.phrase}`; audio.sfx('magie'); accusationSheet(); },
    'shared.reroll': () => { const a = CPPC.rules.pick(CPPC.DATA.cards.accusations); g.line = `${a.titre} ${a.phrase}`; accusationSheet(); },
    'shared.confirm': () => go('verdict'),
    'shared.alone': () => { g.target = null; g.line = ''; go('verdict'); },
    'shared.verdict': v => { R.verdict(g, v === '1'); glareFx(); if (g.phase === 'passe') audio.sfx('magie'); go(); },
    'shared.cry': () => { g.players[g.accused].used = true; g.result = { grace: true, cried: true, who: g.accused }; audio.cri(1); go('resultat'); },
    'shared.endure': () => { R.glare(g); glareFx(); go(); },
    'shared.next': () => { if (R.isOver(g)) { audio.sfx('grace'); go('fin'); } else { R.newRound(g); go(); } },
    'shared.power': () => {
      if (g.players[g.accused].pw === 'chapardeur') { stealing = true; return render(); }
      if (R.power(g)) { audio.sfx('magie'); ui.flash('magic'); go(); }
    },
    'shared.steal': v => { if (R.power(g, +v)) { audio.carte(); go(); } }
  });
  function accusationSheet() {
    ui.stopTimer();
    ui.modal(`<h2>Accuser ${name(g.target)}</h2><p>Lancez votre accusation. Une idée, si l’inspiration manque :</p>
      <div class="scroll small"><p>« ${esc(g.line)} »</p></div>
      <button class="small-btn" data-a="shared.reroll">Une autre</button>
      <button class="plank gold" data-a="shared.confirm">C’est dit !</button>
      <button class="link" data-a="close">Annuler</button>`);
  }
})();
