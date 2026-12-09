'use strict';
(() => {
  const root = document.getElementById('root');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const RANKS = ['Servant Sombre', 'Fidèle Sombre 3e classe', 'Fidèle Sombre 2e classe', 'Fidèle Sombre 1re classe', 'Inquisiteur Sombre 3e classe', 'Inquisiteur Sombre 2e classe', 'Inquisiteur Sombre 1re classe', 'Émissaire Sombre 3e classe', 'Émissaire Sombre 2e classe', 'Émissaire Sombre 1re classe', 'Apôtre', 'Archonte', 'Disciple'];
  const POLES = ['Aucun', 'Médical', 'Scientifique', 'Diplomatie', 'Occultisme', 'Ravitaillement', 'Torture'];
  const TARGETS = ['Apôtre', 'Archonte', 'Disciple'];
  const FAMS = {
    zogratis: { n: 'Zogratis', sg: '♛', c: '#e0b43a', t: 'La lignée souveraine', d: 'Le pouvoir revient à ceux capables de le conserver.' },
    snyle: { n: 'Snyle', sg: '⛨', c: '#6fa3e8', t: 'Le Bouclier de Spade', d: 'Les armées et la défense du Royaume.' },
    niaflem: { n: 'Niaflem', sg: '✦', c: '#a77bff', t: 'Savoir et archives', d: 'La recherche, les archives, la mémoire de Spade.' },
    grinberryall: { n: 'Grinberryall', sg: '❦', c: '#4fc79a', t: 'L’ancienne maison royale', d: 'Famille régnante avant les Zogratis, déchue mais jamais oubliée.' },
  };
  const LORE = [
    ['origine', 'Origines', 'D’où viens-tu ? Ta famille, ton lieu de naissance, ton milieu social.'],
    ['enfance', 'Enfance et jeunesse', 'Les événements qui t’ont forgé avant ton arrivée à Spade.'],
    ['caractere', 'Caractère', 'Personnalité, qualités, défauts, manières, ce que les autres pensent de toi.'],
    ['magie', 'Magie et capacités', 'Ton affinité magique, ton style de combat, ton niveau, tes limites.'],
    ['spade', 'Rapport à Spade et à la Foi', 'Comment tu as rejoint le Royaume, ce que tu penses des démons, du culte et du Souverain.'],
    ['parcours', 'Parcours au sein du Royaume', 'Ton ascension, tes actes marquants, tes alliés et tes ennemis.'],
    ['objectifs', 'Ambitions', 'Ce que tu veux accomplir, pour toi et pour le Royaume.'],
    ['secrets', 'Zones d’ombre', 'Ce que tu caches, ce qui te hante, ce que ton personnage n’avoue à personne.'],
  ];
  const NOBLE = [
    ['lien', 'Ton lien avec la maison', 'Naissance, adoption, serment, alliance : comment appartiens-tu à cette famille ?'],
    ['place', 'Ta place dans la famille', 'Ton rang, ton statut, ton rôle, ce que la famille attend de toi.'],
    ['proches', 'Tes liens avec les membres', 'Le chef de la maison, tes parents, tes rivaux, tes alliés au sein de la lignée.'],
    ['devoirs', 'Devoirs et privilèges', 'Ce que ton nom t’apporte, ce qu’il t’interdit, ce qu’il te coûte.'],
    ['secret', 'Un secret ou un conflit de famille', 'Ce qui divise ou menace ta maison, et le rôle que tu y joues.'],
  ];
  const QUIZ_SIZE = 20, LIMIT = 90, KEY = 'spade_cand_etat', SALT = 'spade-hg-2026-v1';
  const S = { form: {}, origin: 'commun', family: '', noble: {}, lore: { mode: 'modele', sections: {}, fileName: '', fileData: '' } };
  const view = (html, wide) => { root.innerHTML = html; root.className = wide ? 'wide' : ''; root.style.animation = 'none'; void root.offsetWidth; root.style.animation = ''; window.scrollTo(0, 0); };
  const steps = n => `<div class="steps">${['Dossier', 'Lore', 'Épreuve', 'Envoi'].map((t, i) => `<div class="st ${i < n ? 'ok' : i === n ? 'on' : ''}" data-n="${i + 1}">${t}</div>`).join('')}</div>`;
  const shuffle = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
  const enc = s => { const b = new TextEncoder().encode(s); let o = ''; for (let i = 0; i < b.length; i += 8192) o += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(o); };
  const dec = s => { const o = atob(s), b = new Uint8Array(o.length); for (let i = 0; i < o.length; i++) b[i] = o.charCodeAt(i); return new TextDecoder().decode(b); };

  /* ---------- fond : braises ---------- */
  (() => {
    const c = document.getElementById('fx'), x = c.getContext('2d'); if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    let w, h, P = [];
    const mk = init => ({ x: Math.random() * w, y: init ? Math.random() * h : h + 10, r: .6 + Math.random() * 1.8, v: .15 + Math.random() * .5, d: Math.random() * 6.28, a: .15 + Math.random() * .5, g: Math.random() < .25 });
    const fit = () => { w = c.width = innerWidth; h = c.height = innerHeight; P = Array.from({ length: Math.min(70, Math.floor(w / 22)) }, () => mk(true)); };
    addEventListener('resize', fit); fit();
    (function loop() { x.clearRect(0, 0, w, h); for (const p of P) { p.y -= p.v; p.d += .012; p.x += Math.sin(p.d) * .35; if (p.y < -10) Object.assign(p, mk(false)); x.beginPath(); x.fillStyle = p.g ? `rgba(193,39,45,${p.a})` : `rgba(240,200,90,${p.a})`; x.shadowBlur = 10; x.shadowColor = p.g ? '#c1272d' : '#d4af37'; x.arc(p.x, p.y, p.r, 0, 6.28); x.fill(); } requestAnimationFrame(loop); })();
  })();

  /* ---------- tirage ---------- */
  function draw() {
    const cats = [...new Set(window.BANK.map(q => q.c))];
    const pools = new Map(cats.map(c => [c, shuffle(window.BANK.filter(q => q.c === c))]));
    const out = []; let order = shuffle(cats);
    while (out.length < QUIZ_SIZE && [...pools.values()].some(p => p.length)) {
      for (const c of order) { const q = pools.get(c).pop(); if (q && out.length < QUIZ_SIZE) out.push(q); }
      order = shuffle(cats);
    }
    return shuffle(out).map(q => ({ c: q.c, q: q.q, o: shuffle(q.o), h: q.h, choice: null, left: 0, ms: 0 }));
  }
  const load = () => { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } };
  const store = st => { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch { /* quota */ } };

  /* ---------- accueil ---------- */
  function home() {
    const st = load();
    if (st?.done) return finished(st.file, st.name);
    if (st?.qs && st.idx >= st.qs.length) return conclude(st);
    if (st?.qs) return resume(st);
    view(`<div class="hero"><div class="sigil">♠</div><small>Royaume de Spade</small><h1>Candidature<br>Haut Gradé</h1><div class="orn">♦</div>
      <p>Les Hauts Gradés guident le Royaume sous l’autorité du Souverain. Prouve que ton nom mérite d’être prononcé parmi eux.</p></div>
      <div class="pillars"><div class="pillar"><span>♠</span><b>Ton dossier</b><p>Identité, parcours, motivation, et ta maison si tu es de sang noble.</p></div>
      <div class="pillar"><span>♦</span><b>Ton lore</b><p>Écris l’histoire de ton personnage, ou envoie le fichier qui la raconte.</p></div>
      <div class="pillar"><span>♣</span><b>Ton épreuve</b><p>Vingt questions sur le Royaume. Aucune faveur, aucune seconde chance.</p></div></div>
      <div class="card"><p>Prévois une trentaine de minutes, au calme. Réponds seul et sérieusement : chaque candidat reçoit des questions différentes.</p>
      <div class="row"><button class="btn" id="go">Commencer ma candidature</button></div></div>`);
    document.getElementById('go').onclick = stepForm;
  }

  /* ---------- étape 1 ---------- */
  const opt = (arr, v) => arr.map(x => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join('');
  function stepForm() {
    const f = S.form;
    view(`${steps(0)}<form class="card" id="f" autocomplete="off">
      <h2>Ton dossier</h2><p class="hint">Les champs marqués d’une étoile sont obligatoires.</p>
      <div class="sec">Ton personnage</div>
      <div class="grid">
        <div><label>Prénom <em>*</em></label><input name="first" value="${esc(f.first)}" maxlength="40" required></div>
        <div><label>Nom <em>*</em></label><input name="last" value="${esc(f.last)}" maxlength="60" required></div>
        <div><label>Steam ID 64 <em>*</em></label><input name="steamId" value="${esc(f.steamId)}" inputmode="numeric" maxlength="17" placeholder="76561198…" required><div class="hint">17 chiffres, commence par 7656.</div></div>
        <div><label>Pseudo Discord <em>*</em></label><input name="discord" value="${esc(f.discord)}" maxlength="60" required></div>
      </div>
      <div class="sec">Ton sang</div>
      <div class="origin"><button type="button" class="o-btn ${S.origin === 'commun' ? 'on' : ''}" data-o="commun"><b>Spadien d’origine commune</b><span>Ton personnage ne descend d’aucune grande maison.</span></button>
      <button type="button" class="o-btn ${S.origin === 'noble' ? 'on' : ''}" data-o="noble"><b>Membre d’une famille noble</b><span>Tu écriras un lore supplémentaire sur ton lien avec ta maison.</span></button></div>
      <div id="fams" class="fams" ${S.origin === 'noble' ? '' : 'hidden'}>${Object.entries(FAMS).map(([k, m]) => `<button type="button" class="fam ${S.family === k ? 'on' : ''}" data-f="${k}" style="--acc:${m.c}"><span class="sg">${m.sg}</span><b>${m.n}</b><i>${m.t}</i><span class="t">${m.d}</span></button>`).join('')}</div>
      <div class="sec">Ta situation</div>
      <div class="grid">
        <div><label>Poste visé <em>*</em></label><select name="target">${opt(TARGETS, f.target)}</select></div>
        <div><label>Rang actuel <em>*</em></label><select name="rankNow">${opt(RANKS, f.rankNow)}</select></div>
        <div><label>Pôle actuel</label><select name="poleNow">${opt(POLES, f.poleNow)}</select></div>
        <div><label>Dans Spade depuis</label><input name="since" value="${esc(f.since)}" maxlength="80" placeholder="ex. 3 mois"></div>
        <div><label>Clan</label><input name="clan" value="${esc(f.clan)}" maxlength="80"></div>
        <div><label>Magie</label><input name="magic" value="${esc(f.magic)}" maxlength="120"></div>
      </div>
      <label>Disponibilités <em>*</em></label><textarea name="availability" maxlength="400" style="min-height:70px" required>${esc(f.availability)}</textarea>
      <div class="sec">Ta candidature</div>
      <label>Pourquoi veux-tu devenir Haut Gradé ? <em>*</em> <span class="count" id="cm"></span></label><textarea name="motivation" maxlength="2500" required>${esc(f.motivation)}</textarea>
      <label>Ton expérience (postes, responsabilités, actions marquantes)</label><textarea name="experience" maxlength="2000">${esc(f.experience)}</textarea>
      <div class="grid"><div><label>Tes points forts</label><textarea name="strengths" maxlength="1200" style="min-height:90px">${esc(f.strengths)}</textarea></div><div><label>Tes points faibles</label><textarea name="weaknesses" maxlength="1200" style="min-height:90px">${esc(f.weaknesses)}</textarea></div></div>
      <label>Comment vois-tu le rôle d’un Haut Gradé ?</label><textarea name="vision" maxlength="1500">${esc(f.vision)}</textarea>
      <div class="err" id="err"></div>
      <div class="row end"><button class="btn ghost" type="button" id="back">Retour</button><button class="btn" type="submit">Continuer</button></div></form>`);
    const form = document.getElementById('f'), err = document.getElementById('err');
    const counter = () => { const n = form.motivation.value.length, e = document.getElementById('cm'); e.textContent = n + ' / 80 min.'; e.classList.toggle('ok', n >= 80); };
    form.motivation.addEventListener('input', counter); counter();
    form.querySelectorAll('.o-btn').forEach(b => b.onclick = () => { S.origin = b.dataset.o; form.querySelectorAll('.o-btn').forEach(x => x.classList.toggle('on', x === b)); document.getElementById('fams').hidden = S.origin !== 'noble'; });
    form.querySelectorAll('.fam').forEach(b => b.onclick = () => { S.family = b.dataset.f; form.querySelectorAll('.fam').forEach(x => x.classList.toggle('on', x === b)); });
    document.getElementById('back').onclick = home;
    form.onsubmit = e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form).entries());
      for (const k in d) d[k] = String(d[k]).trim();
      if (!/^7656\d{13}$/.test(d.steamId)) return err.textContent = 'Le Steam ID 64 doit contenir 17 chiffres et commencer par 7656.';
      if (d.first.length < 2 || d.last.length < 2) return err.textContent = 'Indique le prénom et le nom de ton personnage.';
      if (S.origin === 'noble' && !S.family) return err.textContent = 'Choisis la famille noble de ton personnage.';
      if (d.motivation.length < 80) return err.textContent = 'Développe ta motivation (80 caractères minimum).';
      if (d.discord.length < 2 || d.availability.length < 3) return err.textContent = 'Renseigne ton Discord et tes disponibilités.';
      S.form = d; stepLore();
    };
  }

  /* ---------- étape 2 ---------- */
  function stepLore() {
    const L = S.lore, fam = S.origin === 'noble' ? FAMS[S.family] : null;
    const model = LORE.map(([k, t, h]) => `<label>${esc(t)}</label><div class="hint" style="margin:-2px 0 5px">${esc(h)}</div><textarea data-k="${k}" maxlength="2500">${esc(L.sections[k])}</textarea>`).join('');
    const noble = fam ? `<div class="card acc" style="--acc:${fam.c}"><span class="badge">${fam.sg} Maison ${fam.n}</span><h2 style="margin-top:12px">Lore de ta maison</h2><p class="hint">Ton personnage est de sang noble : raconte son lien avec la maison ${fam.n} (400 caractères au total au minimum). Ce texte est obligatoire, que tu suives le modèle ou que tu envoies un fichier.</p>${NOBLE.map(([k, t, h]) => `<label>${esc(t)}</label><div class="hint" style="margin:-2px 0 5px">${esc(h)}</div><textarea data-n="${k}" maxlength="2000" style="min-height:100px">${esc(S.noble[k])}</textarea>`).join('')}</div>` : '';
    view(`${steps(1)}<div class="card"><h2>Le lore de ton personnage</h2>
      <div class="tabs"><button type="button" data-m="modele">Suivre le modèle</button><button type="button" data-m="fichier">Envoyer un fichier</button></div>
      <div id="pane"></div></div>${noble}
      <div class="err" id="err"></div>
      <div class="row end"><button class="btn ghost" type="button" id="back">Retour</button><button class="btn" type="button" id="next">Continuer</button></div>`);
    const pane = document.getElementById('pane'), err = document.getElementById('err');
    const paint = () => {
      document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.m === L.mode));
      if (L.mode === 'modele') {
        pane.innerHTML = `<p class="hint">Remplis chaque partie avec soin (600 caractères au total au minimum).</p>${model}`;
        pane.querySelectorAll('textarea').forEach(t => t.addEventListener('input', () => { L.sections[t.dataset.k] = t.value; }));
      } else {
        pane.innerHTML = `<p class="hint">Envoie ton lore au format PDF, Word (doc, docx), texte, ODT ou RTF. 1,5 Mo maximum.</p><label class="drop" id="drop"><input type="file" id="file" accept=".pdf,.doc,.docx,.txt,.odt,.rtf" hidden><span class="ic">♠</span><div id="fname">${L.fileName ? '<b>' + esc(L.fileName) + '</b> prêt à l’envoi' : 'Clique ici ou dépose ton fichier'}</div></label>`;
        const take = f => {
          if (!f) return;
          if (f.size > 1.5 * 1024 * 1024) return err.textContent = 'Fichier trop lourd (1,5 Mo maximum).';
          if (!/\.(pdf|docx?|txt|odt|rtf)$/i.test(f.name)) return err.textContent = 'Format non accepté.';
          const rd = new FileReader();
          rd.onload = () => { L.fileName = f.name; L.fileData = String(rd.result); err.textContent = ''; document.getElementById('fname').innerHTML = '<b>' + esc(f.name) + '</b> prêt à l’envoi'; };
          rd.readAsDataURL(f);
        };
        const dz = document.getElementById('drop');
        document.getElementById('file').onchange = e => take(e.target.files[0]);
        ['dragover', 'dragenter'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add('over'); }));
        ['dragleave', 'drop'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove('over'); }));
        dz.addEventListener('drop', e => take(e.dataTransfer.files[0]));
      }
    };
    document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { L.mode = b.dataset.m; err.textContent = ''; paint(); });
    document.querySelectorAll('textarea[data-n]').forEach(t => t.addEventListener('input', () => { S.noble[t.dataset.n] = t.value; }));
    paint();
    document.getElementById('back').onclick = stepForm;
    document.getElementById('next').onclick = () => {
      if (L.mode === 'modele') { const n = Object.values(L.sections).join('').trim().length; if (n < 600) return err.textContent = `Ton lore est trop court (${n} / 600 caractères).`; }
      else if (!L.fileData) return err.textContent = 'Choisis un fichier à envoyer.';
      if (fam) { const n = Object.values(S.noble).join('').trim().length; if (n < 400) return err.textContent = `Le lore de ta maison est trop court (${n} / 400 caractères).`; }
      stepReady();
    };
  }

  /* ---------- avant l'épreuve ---------- */
  function stepReady() {
    view(`${steps(2)}<div class="card seal"><div class="wax">♠</div><h2>Vingt questions sur le Royaume</h2>
      <p>Les questions s’affichent une par une. Pour chacune, choisis la réponse qui te semble juste puis valide. Tu disposes de 90 secondes par question et tu ne peux pas revenir en arrière.</p>
      <p>Installe-toi, concentre-toi : quand tu seras prêt, lance l’épreuve.</p>
      <div class="row" style="justify-content:center"><button class="btn ghost" type="button" id="back">Retour</button><button class="btn" type="button" id="go">Lancer l’épreuve</button></div></div>`);
    document.getElementById('back').onclick = stepLore;
    document.getElementById('go').onclick = () => {
      const st = { form: S.form, origin: S.origin, family: S.origin === 'noble' ? S.family : '', noble: S.origin === 'noble' ? S.noble : {}, lore: S.lore, qs: draw(), idx: 0, startedAt: new Date().toISOString() };
      store(st); run(st);
    };
  }

  /* ---------- épreuve ---------- */
  let ST = null, leftFlag = false, tm = 0, choice = -1, busy = false, guard = null, shownAt = 0;
  const leave = () => { if (!ST || leftFlag) return; leftFlag = true; ST.qs[ST.idx].left++; store(ST); };
  function arm() {
    if (guard) return;
    let blurT = 0;
    guard = {
      vis: () => { if (document.hidden) leave(); },
      blur: () => { clearTimeout(blurT); blurT = setTimeout(() => { if (!document.hasFocus()) leave(); }, 700); },
      focus: () => clearTimeout(blurT),
      hide: () => leave(),
      pop: () => { leave(); history.pushState(null, '', location.href); },
      before: e => { if (ST) { e.preventDefault(); e.returnValue = ''; } },
      ctx: e => e.preventDefault(),
      key: e => { if ((e.ctrlKey || e.metaKey) && ['c', 'v', 'x', 'a', 'u', 's', 'p'].includes(e.key.toLowerCase())) e.preventDefault(); if (e.key === 'F12') e.preventDefault(); },
    };
    document.addEventListener('visibilitychange', guard.vis); addEventListener('blur', guard.blur); addEventListener('focus', guard.focus); addEventListener('pagehide', guard.hide);
    history.pushState(null, '', location.href); addEventListener('popstate', guard.pop); addEventListener('beforeunload', guard.before);
    document.addEventListener('contextmenu', guard.ctx); document.addEventListener('keydown', guard.key);
  }
  function disarm() {
    if (!guard) return;
    document.removeEventListener('visibilitychange', guard.vis); removeEventListener('blur', guard.blur); removeEventListener('focus', guard.focus); removeEventListener('pagehide', guard.hide);
    removeEventListener('popstate', guard.pop); removeEventListener('beforeunload', guard.before); document.removeEventListener('contextmenu', guard.ctx); document.removeEventListener('keydown', guard.key); guard = null;
  }
  function resume(st) { st.qs[st.idx].left++; store(st); run(st); }
  function run(st) {
    ST = st; leftFlag = false; choice = -1; busy = false; shownAt = Date.now(); arm();
    const q = st.qs[st.idx], n = st.idx + 1;
    const dots = st.qs.map((_, i) => `<i class="${i < st.idx ? 'done' : i === st.idx ? 'cur' : ''}"></i>`).join('');
    view(`${steps(2)}<div class="card quiz"><div class="qhead"><span>Question ${n} / ${st.qs.length}</span><span id="sec">${LIMIT} s</span></div><div class="dots">${dots}</div>
      <div class="qtext">${esc(q.q)}</div><div class="opts">${q.o.map((o, i) => `<button type="button" class="opt" data-i="${i}"><b>${'ABCD'[i]}</b><span>${esc(o)}</span></button>`).join('')}</div>
      <div class="tbar" id="tbar"><i id="tb"></i></div><div class="row"><button class="btn" id="ok" disabled>Valider</button></div></div>`);
    const ok = document.getElementById('ok');
    document.querySelectorAll('.opt').forEach(b => b.onclick = () => { choice = +b.dataset.i; document.querySelectorAll('.opt').forEach(x => x.classList.toggle('sel', x === b)); ok.disabled = false; });
    ok.onclick = () => submit();
    let left = LIMIT; const tb = document.getElementById('tb'), sec = document.getElementById('sec'), bar = document.getElementById('tbar');
    clearInterval(tm); tm = setInterval(() => { left--; sec.textContent = left + ' s'; tb.style.width = (left / LIMIT * 100) + '%'; bar.classList.toggle('low', left <= 15); if (left <= 0) submit(true); }, 1000);
  }
  function submit(timeout) {
    if (busy) return; busy = true; clearInterval(tm);
    const q = ST.qs[ST.idx];
    q.choice = timeout ? -1 : choice; q.ms = Date.now() - shownAt;
    ST.idx++; store(ST);
    if (ST.idx >= ST.qs.length) { disarm(); const done = ST; ST = null; return conclude(done); }
    run(ST);
  }

  /* ---------- scellé du dossier ---------- */
  async function grade(qs) {
    const out = [];
    for (const q of qs) out.push({ ...q, answer: (await Promise.all(q.o.map(o => sha(q.q + '|' + o)))).indexOf(q.h) });
    const total = out.length, ok = out.filter(q => q.choice === q.answer && !q.left).length, raw = out.filter(q => q.choice === q.answer).length;
    return { qs: out, total, correct: ok, raw, fautes: out.filter(q => q.left).length, pct: Math.round(ok * 100 / total), rawPct: Math.round(raw * 100 / total) };
  }
  async function seal(st) {
    const data = { v: 1, at: new Date().toISOString(), startedAt: st.startedAt, form: st.form, origin: st.origin, family: st.family, noble: st.noble, lore: st.lore, qs: st.qs.map(q => ({ q: q.q, o: q.o, h: q.h, choice: q.choice, left: q.left, ms: q.ms })) };
    const d = enc(JSON.stringify(data));
    return JSON.stringify({ spade: 1, d, s: await sha(SALT + d) });
  }
  function download(file, name) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(file instanceof Blob ? file : new Blob([file], { type: 'application/octet-stream' }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  async function conclude(st) {
    view(`<div class="card seal"><div class="wax">♠</div><h2>Scellage de ton dossier…</h2><p class="hint">Ne ferme pas cette page.</p></div>`);
    const file = await seal(st), name = `candidature-${(st.form.first + '-' + st.form.last).replace(/[^\w\-]+/g, '_')}.spade`;
    store({ done: true, file, name }); finished(file, name, true);
  }
  function finished(file, name, auto) {
    view(`${steps(4)}<div class="card seal"><div class="wax">♠</div><h2>Ton dossier est scellé</h2>
      <p>Tout est terminé de ton côté. Il reste à remettre ton dossier aux Hauts Gradés.</p>
      <div class="steps-list"><div>Télécharge ton dossier scellé ci-dessous.</div><div>Envoie ce fichier en message privé à un Haut Gradé sur Discord.</div><div>Ne le modifie pas : un dossier altéré est refusé.</div></div>
      <div class="row" style="justify-content:center"><button class="btn" id="dl">Télécharger mon dossier</button></div>
      <p class="hint">Tu seras contacté sur Discord pour la suite.</p></div>`);
    document.getElementById('dl').onclick = () => download(file, name);
    if (auto) download(file, name);
  }

  /* ---------- espace Haut Gradé ---------- */
  const files = [];
  async function readSealed(text) {
    const o = JSON.parse(text); if (!o.spade || !o.d) throw new Error('format');
    const valid = (await sha(SALT + o.d)) === o.s, data = JSON.parse(dec(o.d));
    return { data, valid, g: await grade(data.qs) };
  }
  function verif() {
    view(`<div class="hero" style="padding-bottom:6px"><small>Espace Haut Gradé</small><h1 style="font-size:clamp(1.7rem,5vw,2.6rem)">Dossiers de candidature</h1></div>
      <label class="drop" id="drop"><input type="file" id="file" multiple accept=".spade" hidden><span class="ic">♠</span><div>Dépose ici les dossiers <b>.spade</b> reçus, ou clique pour les choisir</div></label>
      <div id="list"></div>`, true);
    const dz = document.getElementById('drop');
    const add = async fl => {
      for (const f of fl) {
        try { const r = await readSealed(await f.text()); r.name = f.name; files.push(r); }
        catch { files.push({ bad: true, name: f.name }); }
      }
      paint();
    };
    document.getElementById('file').onchange = e => add([...e.target.files]);
    ['dragover', 'dragenter'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add('over'); }));
    ['dragleave', 'drop'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove('over'); }));
    dz.addEventListener('drop', e => add([...e.dataTransfer.files]));
    paint();
  }
  const cls = p => p >= 70 ? 'hi' : p >= 45 ? 'mid' : 'lo';
  const steam = id => `https://hq.yugenrp.com/lookup?steamid=${encodeURIComponent(id)}`;
  function paint() {
    const el = document.getElementById('list'); if (!el) return;
    if (!files.length) { el.innerHTML = ''; return; }
    const rows = files.map((r, i) => ({ r, i })).sort((a, b) => (b.r.g?.pct ?? -1) - (a.r.g?.pct ?? -1));
    el.innerHTML = `<div class="card"><h2>${files.length} candidature${files.length > 1 ? 's' : ''} <small>triées par réussite</small></h2>` + rows.map(({ r, i }) => {
      if (r.bad) return `<div class="qa no"><b>${esc(r.name)}</b> — fichier illisible</div>`;
      const f = r.data.form, g = r.g;
      return `<div class="qa ${r.valid ? (g.pct >= 70 ? 'ok' : g.pct >= 45 ? 'f' : 'no') : 'no'}" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:200px"><b style="font:700 1.05rem 'Cinzel',serif">${esc(f.first)} ${esc(f.last)}</b><br><span class="pill">${esc(f.target)}</span>${r.data.family ? `<span class="pill">Maison ${esc(FAMS[r.data.family]?.n)}</span>` : ''}${g.fautes ? `<span class="pill warn">${g.fautes} faute${g.fautes > 1 ? 's' : ''}</span>` : ''}${r.valid ? '' : '<span class="pill bad">dossier modifié</span>'}</div>
        <div style="font:700 1.7rem 'Cinzel',serif;color:${g.pct >= 70 ? 'var(--gold2)' : 'var(--txt)'}">${g.pct} %</div>
        <button class="btn sm ghost" data-d="${i}">Détail</button><a class="btn sm" href="${steam(f.steamId)}" target="_blank" rel="noopener">Voir sur HQ</a></div>`;
    }).join('') + '</div>';
    el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => detail(+b.dataset.d));
  }
  function detail(i) {
    const r = files[i], d = r.data, f = d.form, g = r.g, fam = d.family ? FAMS[d.family] : null;
    const kv = a => `<dl class="kv">${a.filter(x => x[1]).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
    view(`<div class="toolbar"><button class="btn ghost sm" id="back">← Retour</button><a class="btn sm" href="${steam(f.steamId)}" target="_blank" rel="noopener">Voir sur HQ</a></div>
      <div class="card ${fam ? 'acc' : ''}" ${fam ? `style="--acc:${fam.c}"` : ''}><div class="res-head"><div class="ring ${cls(g.pct)}" style="--p:${g.pct}"><b>${g.pct}%</b></div><div><h2>${esc(f.first)} ${esc(f.last)}</h2>
        <div><span class="pill ${g.pct >= 70 ? 'ok' : ''}">${g.correct} / ${g.total} bonnes réponses</span>${g.fautes ? `<span class="pill warn">${g.fautes} page(s) quittée(s) — sans fautes : ${g.rawPct} %</span>` : '<span class="pill ok">aucune faute</span>'}${r.valid ? '' : '<span class="pill bad">dossier modifié après scellage</span>'}${fam ? `<span class="pill" style="border-color:${fam.c};color:${fam.c}">${fam.sg} Maison ${fam.n}</span>` : ''}</div></div></div></div>
      <div class="card"><h2>Dossier</h2>${kv([['Steam ID 64', f.steamId], ['Discord', f.discord], ['Poste visé', f.target], ['Rang actuel', f.rankNow], ['Pôle', f.poleNow], ['Clan', f.clan], ['Magie', f.magic], ['Dans Spade depuis', f.since], ['Disponibilités', f.availability], ['Motivation', f.motivation], ['Expérience', f.experience], ['Points forts', f.strengths], ['Points faibles', f.weaknesses], ['Rôle d’un Haut Gradé', f.vision]])}</div>
      <div class="card"><h2>Lore</h2>${d.lore.mode === 'fichier' ? `<p>Fichier envoyé : <b>${esc(d.lore.fileName)}</b></p><div class="row"><button class="btn sm" id="lf">Télécharger le fichier</button></div>` : kv(LORE.map(([k, t]) => [t, d.lore.sections[k]]))}</div>
      ${fam ? `<div class="card acc" style="--acc:${fam.c}"><h2>Lore de la maison ${fam.n}</h2>${kv(NOBLE.map(([k, t]) => [t, d.noble[k]]))}</div>` : ''}
      <div class="card"><h2>Détail des réponses</h2>${g.qs.map((q, n) => `<div class="qa ${q.left ? 'f' : q.choice === q.answer ? 'ok' : 'no'}"><b>${n + 1}. ${esc(q.q)}</b>${q.left ? ' <span class="pill warn">faute : page quittée</span>' : ''}${q.o.map((o, j) => `<div class="o ${j === q.answer ? 'good' : j === q.choice ? 'bad' : ''}">${j === q.answer ? '✔' : j === q.choice ? '✘' : '·'} ${esc(o)}${j === q.choice ? ' ← réponse du candidat' : ''}</div>`).join('')}${q.choice === -1 ? '<div class="o bad">Aucune réponse</div>' : ''}<div class="o">${Math.round(q.ms / 1000)} s</div></div>`).join('')}</div>`, true);
    document.getElementById('back').onclick = verif;
    const lf = document.getElementById('lf');
    if (lf) lf.onclick = () => { const m = /^data:[^,]*,(.*)$/.exec(d.lore.fileData); const bin = atob(m ? m[1] : d.lore.fileData), a = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) a[k] = bin.charCodeAt(k); download(new Blob([a]), d.lore.fileName); };
  }

  /* ---------- routage ---------- */
  const route = () => { if (location.hash === '#verif') { if (!ST) verif(); } else home(); };
  addEventListener('hashchange', route);
  route();
})();
