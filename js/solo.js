/* Mode solo */
(() => {
  const { ui, actions, audio } = CPPC;
  const K = CPPC.cards, P = CPPC.characters, R = CPPC.rules.solo, esc = K.esc;
  let s, sel = [], npc = null, story = '';
  const mood = () => CPPC.DATA.characters.humeurs[s.mood];

  function render() {
    const head = `<div class="status"><span>Mission ${s.n}/${R.TOTAL}</span><span class="pips">${[0, 1, 2].map(i => `<img src="${K.coinSrc(CPPC.MANIFEST.jetons[i % CPPC.MANIFEST.jetons.length])}" alt="" class="${i < s.jetons ? '' : 'lost'}">`).join('')}</span></div>`;
    const scr = body => ui.screen(head + body, { title: 'Seul face au Seigneur', key: 'solo' + s.n + s.phase });
    if (s.phase === 'plaide') {
      const f = s.feedback;
      scr(`${P.lord(f ? (f.pts > 1 ? 'Hmm… continue.' : 'Tu te moques de moi ?') : mood().indice, f && f.pts <= 1 ? 'colere' : 'calme')}
        ${f ? `<div class="twist"><ul>${f.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>` : ''}
        <div class="scroll small"><b>${esc(s.mission)}</b><p>${esc(s.cata)}</p></div>
        <div class="gauge"><span>Soupçons</span><div><i style="width:${s.suspicion / 8 * 100}%"></i></div><small>${s.tries} argument(s) restant(s)</small></div>
        <h3>1. Votre excuse (1 ou 2 cartes)</h3>
        <div class="hand four">${s.hand.map((c, i) => K.html(c, `data-a="solo.card" data-v="${i}"`, sel.includes(i) ? 'sel' : '', i)).join('')}</div>
        ${s.redraw ? '<button class="link" data-a="solo.redraw">Changer toute la main (une fois par mission)</button>' : ''}
        <h3>2. Un coupable ? (facultatif)</h3>
        <div class="npcs">${CPPC.DATA.characters.secondaires.map(x => `<button type="button" class="npc ${npc === x.id ? 'sel' : ''}" data-a="solo.npc" data-v="${x.id}"><img src="${P.npcSrc(x.id)}" alt=""><span>${esc(x.nom)}</span></button>`).join('')}</div>
        <h3>3. Racontez</h3>
        <textarea id="story" rows="2" placeholder="À voix haute, ou écrivez-le ici pour la postérité…">${esc(story)}</textarea>
        <button class="plank gold" data-a="solo.plead" ${sel.length ? '' : 'disabled'}>Plaider</button>`);
    } else {
      const ok = s.phase === 'gracie', over = !s.jetons || s.n >= R.TOTAL;
      scr(`${P.lord(P.line(ok ? 'gracie' : 'noir'), ok ? 'content' : 'colere')}
        <h1 class="verdict ${ok ? '' : 'bad'}">${ok ? 'Gracié !' : 'Regard Noir !'}</h1>
        <div class="twist"><ul>${s.feedback.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>
        <p class="hint">Son humeur du jour : <b>${esc(mood().nom)}</b>.</p>
        ${over ? `${P.goblin(s.jetons ? `Cinq missions, et toujours en un seul morceau. ${s.jetons} jeton(s) en poche !` : 'Les oubliettes, c’est pas si mal. Il y a de la paille.', s.jetons ? 'content' : 'colere')}
          <button class="plank gold" data-a="solo.start">Rejouer</button><button class="plank" data-a="home">Accueil</button>`
          : '<button class="plank gold" data-a="solo.next">Mission suivante</button>'}`);
    }
  }
  document.addEventListener('input', e => { if (e.target.id === 'story') story = e.target.value; });
  const reset = () => { sel = []; npc = null; story = ''; };
  Object.assign(actions, {
    'solo.start': () => { s = R.newGame(K.all()); reset(); audio.sfx('magie'); render(); },
    'solo.card': v => { const i = +v; audio.carte(); if (sel.includes(i)) sel = sel.filter(x => x !== i); else { sel.push(i); if (sel.length > 2) sel.shift(); } render(); },
    'solo.npc': v => { npc = npc === v ? null : v; render(); },
    'solo.redraw': () => { if (R.redraw(s)) { sel = []; audio.carte(); render(); } },
    'solo.plead': () => {
      R.judge(s, sel.map(i => s.hand[i]), npc); reset();
      if (s.phase === 'gracie') { audio.sfx('grace'); ui.flash('magic'); }
      else if (s.phase === 'noir') { audio.sfx('gong'); audio.cri(2 - s.jetons); ui.flash('red'); ui.shake(); }
      else audio.sfx(s.feedback.pts > 1 ? 'magie' : 'chute');
      render(); document.getElementById('game').scrollTop = 0;
    },
    'solo.next': () => { R.newMission(s); reset(); audio.sfx('magie'); render(); }
  });
})();
