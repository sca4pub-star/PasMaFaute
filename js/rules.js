/* Règles pures (aucun accès à la page) : utilisables aussi sous Node pour les tests. */
(function (root) {
  const C = root.CPPC = root.CPPC || {};
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* Pioche : évite les doublons avec les mains en cours tant que c'est possible. */
  function draw(all, inUse) {
    const free = all.filter(c => !inUse.includes(c));
    return pick(free.length ? free : all);
  }

  /* ---------- Appareil partagé ---------- */
  const R = {};
  R.newGame = (names, seigneurMode, timer, cards) => {
    const pw = shuffle(C.DATA.characters.pouvoirs);
    const g = {
      players: names.map((n, i) => ({ name: n, pw: pw[i % pw.length].id, used: false, jetons: 3, bagou: 0, hand: [] })),
      seigneurMode, timer, cards, round: 0
    };
    g.players.forEach(p => R.fill(g, p, 3));
    return R.newRound(g);
  };
  R.fill = (g, p, n) => { while (p.hand.length < n) p.hand.push(draw(g.cards, g.players.flatMap(x => x.hand))); };
  R.gobelins = g => g.players.map((_, i) => i).filter(i => i !== g.seigneur);
  R.newRound = g => {
    g.players.forEach(p => { p.hand.length = Math.min(p.hand.length, 3); R.fill(g, p, 3); });
    g.seigneur = g.seigneurMode === 'joueur' ? g.round % g.players.length : -1;
    g.round++;
    const m = pick(C.DATA.events.missions);
    Object.assign(g, {
      mission: m.mission, cata: pick(m.catastrophes), phase: 'mission', accused: pick(R.gobelins(g)), accuser: null,
      patience: Math.min(6, R.gobelins(g).length + 2), played: [], target: null, rules: [], need2: false, twist: null, result: null
    });
    return g;
  };
  R.twist = (g, forced) => {
    const t = forced || pick(C.DATA.events.retournements), p = g.players[g.accused];
    g.twist = t;
    if (t.effet === 'patience+') g.patience += t.valeur;
    if (t.effet === 'patience-') g.patience = Math.max(0, g.patience - t.valeur);
    if (t.effet === 'redraw') { p.hand = []; R.fill(g, p, 3); }
    if (t.effet === 'two') g.need2 = true;
    if (t.effet === 'draw') R.fill(g, p, p.hand.length + t.valeur);
    if (t.effet === 'rule') g.rules.push(t.texte);
    if (t.effet === 'swap') {
      const others = R.gobelins(g).filter(i => i !== g.accused);
      if (others.length) { g.accused = pick(others); g.accuser = null; }
    }
    return g;
  };
  /* Le gobelin accusé abat ses cartes et désigne (ou non) un coupable. */
  R.play = (g, cards, target) => {
    const p = g.players[g.accused];
    g.played = cards;
    cards.forEach(c => { const i = p.hand.indexOf(c); if (i >= 0) p.hand.splice(i, 1); });
    R.fill(g, p, 3);
    g.target = g.patience > 0 ? target : null;
    g.need2 = false;
    return g;
  };
  R.verdict = (g, convincing) => {
    const p = g.players[g.accused];
    if (convincing && g.target !== null) {
      p.bagou += 1; g.accuser = g.accused; g.accused = g.target; g.target = null; g.played = [];
      g.patience = Math.max(0, g.patience - 1); g.rules = []; g.twist = null; g.phase = 'passe';
      if (Math.random() < .25) R.twist(g);
    } else if (convincing) {
      p.bagou += 2; g.result = { grace: true, who: g.accused }; g.phase = 'resultat';
    } else if (p.pw === 'pleurnicheur' && !p.used) g.phase = 'sursis';
    else R.glare(g);
    return g;
  };
  R.glare = g => {
    g.players[g.accused].jetons -= 1;
    g.result = { grace: false, who: g.accused, lost: g.players[g.accused].jetons };
    g.phase = 'resultat';
  };
  R.isOver = g => g.players.some(p => p.jetons <= 0);
  R.ranking = g => g.players.slice().sort((a, b) => b.jetons - a.jetons || b.bagou - a.bagou);
  R.power = (g, targetIdx) => {
    const p = g.players[g.accused];
    if (p.used) return false;
    if (p.pw === 'menteur') {
      if (g.accuser === null) return false;
      [g.accused, g.accuser] = [g.accuser, g.accused]; g.patience = Math.max(0, g.patience - 1); g.phase = 'passe'; g.rules = []; g.twist = null;
    } else if (p.pw === 'fouineur') { p.hand = []; R.fill(g, p, 3); }
    else if (p.pw === 'lechebottes') g.patience += 2;
    else if (p.pw === 'embrouilleur') R.twist(g);
    else if (p.pw === 'chapardeur') {
      const o = g.players[targetIdx];
      if (!o || !o.hand.length) return false;
      p.hand.push(o.hand.splice(rnd(o.hand.length), 1)[0]); R.fill(g, o, 3);
    } else return false;
    p.used = true;
    return true;
  };

  /* ---------- Solo : le Seigneur juge les mots-clés des cartes et son humeur ---------- */
  const S = {};
  S.TOTAL = 5;
  S.newGame = cards => S.newMission({ cards, n: 0, jetons: 3, hand: [] });
  S.newMission = s => {
    const m = pick(C.DATA.events.missions);
    s.n++;
    while (s.hand.length < 4) s.hand.push(draw(s.cards, s.hand));
    return Object.assign(s, {
      mission: m.mission, cata: pick(m.catastrophes), mood: rnd(C.DATA.characters.humeurs.length),
      suspicion: 4 + Math.floor((s.n - 1) / 2), tries: 3, usedTags: [], usedNpc: [], redraw: true, phase: 'plaide', feedback: null
    });
  };
  S.tags = title => (C.DATA.cards.excuses.find(c => c.titre === title) || { tags: [] }).tags;
  S.judge = (s, cards, npcId) => {
    const mood = C.DATA.characters.humeurs[s.mood], notes = [];
    let pts = 1, liked = false, hated = false;
    const all = cards.flatMap(S.tags);
    cards.forEach(c => {
      const t = S.tags(c);
      if (t.some(x => mood.deteste.includes(x))) { pts -= 2; hated = true; notes.push(`« ${c} » l'irrite franchement.`); }
      else if (t.some(x => mood.aime.includes(x))) { pts += 2; liked = true; notes.push(`« ${c} » lui plaît.`); }
      else notes.push(`« ${c} » le laisse de marbre.`);
    });
    if (cards.length === 2) {
      if (liked && !hated) { pts += 1; notes.push('Une histoire à deux étages : audacieux.'); }
      if (hated) { pts -= 1; notes.push('Trop de détails, et pas les bons.'); }
    }
    if (all.some(t => s.usedTags.includes(t))) { pts -= 1; notes.push('Vous radotez : il a déjà entendu ce genre de chose.'); }
    const npc = C.DATA.characters.secondaires.find(x => x.id === npcId);
    if (npc) {
      if (s.usedNpc.includes(npc.id)) { pts -= 2; notes.push('Encore le même suspect ? Louche.'); }
      else if (npc.tags.some(t => all.includes(t))) { pts += 1; notes.push('Le coupable colle avec votre histoire.'); }
      else notes.push('Le rapport avec le suspect lui échappe.');
      s.usedNpc.push(npc.id);
    }
    s.usedTags.push(...all);
    cards.forEach(c => { const i = s.hand.indexOf(c); if (i >= 0) s.hand.splice(i, 1); });
    while (s.hand.length < 4) s.hand.push(draw(s.cards, s.hand.concat(cards)));
    s.suspicion = Math.max(0, Math.min(8, s.suspicion - pts));
    s.tries--;
    s.feedback = { pts, notes };
    if (s.suspicion === 0) s.phase = 'gracie';
    else if (s.tries === 0) { s.jetons--; s.phase = 'noir'; }
    return s;
  };
  S.redraw = s => { if (!s.redraw) return false; s.redraw = false; s.hand = []; while (s.hand.length < 4) s.hand.push(draw(s.cards, s.hand)); return true; };

  C.rules = { rnd, pick, shuffle, draw, shared: R, solo: S };
})(typeof window !== 'undefined' ? window : globalThis);
