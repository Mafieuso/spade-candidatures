'use strict';
(() => {
  const root = document.getElementById('root');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const RANKS = ['Servant Sombre', 'Fidèle Sombre 3e classe', 'Fidèle Sombre 2e classe', 'Fidèle Sombre 1re classe', 'Inquisiteur Sombre 3e classe', 'Inquisiteur Sombre 2e classe', 'Inquisiteur Sombre 1re classe', 'Émissaire Sombre 3e classe', 'Émissaire Sombre 2e classe', 'Émissaire Sombre 1re classe', 'Apôtre', 'Archonte', 'Disciple'];
  const POLES = ['Aucun', 'Médical', 'Scientifique', 'Diplomatie', 'Occultisme', 'Ravitaillement', 'Torture'];
  const TARGETS = ['Apôtre', 'Archonte', 'Disciple'];
  const LORE = [
    ['origine', 'Origines', 'D’où viens-tu ? Ta famille, ton lieu de naissance, ta lignée, ton milieu social.'],
    ['enfance', 'Enfance et jeunesse', 'Les événements qui t’ont forgé avant ton arrivée à Spade.'],
    ['caractere', 'Caractère', 'Personnalité, qualités, défauts, manières, ce que les autres pensent de toi.'],
    ['magie', 'Magie et capacités', 'Ton affinité magique, ton style de combat, ton niveau, tes limites.'],
    ['spade', 'Rapport à Spade et à la Foi', 'Comment tu as rejoint le Royaume, ce que tu penses des démons, du culte et du Souverain.'],
    ['parcours', 'Parcours au sein du Royaume', 'Ton ascension, tes actes marquants, tes alliés et tes ennemis.'],
    ['objectifs', 'Ambitions', 'Ce que tu veux accomplir, pour toi et pour le Royaume.'],
    ['secrets', 'Zones d’ombre', 'Ce que tu caches, ce qui te hante, ce que ton personnage n’avoue à personne.'],
  ];
  const QUIZ_SIZE = 20, LIMIT = 90, KEY = 'spade_cand_etat';
  const S = { form: {}, lore: { mode: 'modele', sections: {}, fileName: '', fileData: '' } };
  const view = html => { root.innerHTML = html; window.scrollTo(0, 0); };
  const crest = sub => `<div class="crest"><div class="sp">♠</div><h1>Candidature Haut Gradé</h1><small>${esc(sub || 'Royaume de Spade')}</small></div>`;
  const stepsBar = n => `<div class="steps">${[0, 1, 2].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div>`;
  const shuffle = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');

  /* ---------- tirage : 20 questions équilibrées, propositions mélangées ---------- */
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

  /* ---------- accueil ---------- */
  function home() {
    const st = load();
    if (st?.done) return finished(st);
    if (st?.qs && st.idx >= st.qs.length) { ST = st; return conclude(st); }
    if (st?.qs) return resume(st);
    view(`${crest()}<div class="card"><h2>Rejoindre les Hauts Gradés</h2>
      <p>Les Hauts Gradés guident le Royaume sous l’autorité du Souverain. Cette candidature se déroule en trois étapes :</p>
      <p>♠ <b>Ton dossier</b> : identité, parcours, motivation.<br>♠ <b>Le lore de ton personnage</b> : en suivant notre modèle, ou avec un fichier.<br>♠ <b>L’épreuve de connaissances</b> : vingt questions sur le Royaume.</p>
      <p class="hint">Prévois une trentaine de minutes, au calme. Réponds seul et sérieusement : chaque candidat reçoit des questions différentes.</p>
      <div class="row"><button class="btn" id="go">Commencer</button></div></div>`);
    document.getElementById('go').onclick = stepForm;
  }
  const load = () => { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } };
  const store = st => { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch { /* quota */ } };

  /* ---------- étape 1 : dossier ---------- */
  const opt = (arr, v) => arr.map(x => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join('');
  function stepForm() {
    const f = S.form;
    view(`${crest('Étape 1 sur 3 · Ton dossier')}${stepsBar(0)}<form class="card" id="f" autocomplete="off">
      <div class="grid">
        <div><label>Prénom du personnage <em>*</em></label><input name="first" value="${esc(f.first)}" maxlength="40" required></div>
        <div><label>Nom du personnage <em>*</em></label><input name="last" value="${esc(f.last)}" maxlength="60" required></div>
        <div><label>Steam ID 64 <em>*</em></label><input name="steamId" value="${esc(f.steamId)}" inputmode="numeric" maxlength="17" placeholder="76561198…" required><div class="hint">17 chiffres, commence par 7656.</div></div>
        <div><label>Pseudo Discord <em>*</em></label><input name="discord" value="${esc(f.discord)}" maxlength="60" required></div>
        <div><label>Poste visé <em>*</em></label><select name="target">${opt(TARGETS, f.target)}</select></div>
        <div><label>Rang actuel <em>*</em></label><select name="rankNow">${opt(RANKS, f.rankNow)}</select></div>
        <div><label>Pôle actuel</label><select name="poleNow">${opt(POLES, f.poleNow)}</select></div>
        <div><label>Clan ou lignée</label><input name="clan" value="${esc(f.clan)}" maxlength="80"></div>
        <div><label>Magie</label><input name="magic" value="${esc(f.magic)}" maxlength="120"></div>
        <div><label>Dans Spade depuis</label><input name="since" value="${esc(f.since)}" maxlength="80" placeholder="ex. 3 mois"></div>
      </div>
      <label>Disponibilités <em>*</em></label><textarea name="availability" maxlength="400" style="min-height:70px" required>${esc(f.availability)}</textarea>
      <label>Pourquoi veux-tu devenir Haut Gradé ? <em>*</em> <span class="count" data-c="motivation"></span></label><textarea name="motivation" maxlength="2500" required>${esc(f.motivation)}</textarea>
      <label>Ton expérience (postes, responsabilités, actions marquantes)</label><textarea name="experience" maxlength="2000">${esc(f.experience)}</textarea>
      <label>Tes points forts</label><textarea name="strengths" maxlength="1200" style="min-height:80px">${esc(f.strengths)}</textarea>
      <label>Tes points faibles</label><textarea name="weaknesses" maxlength="1200" style="min-height:80px">${esc(f.weaknesses)}</textarea>
      <label>Comment vois-tu le rôle d’un Haut Gradé ?</label><textarea name="vision" maxlength="1500">${esc(f.vision)}</textarea>
      <div class="err" id="err"></div>
      <div class="row"><button class="btn ghost" type="button" id="back">Retour</button><button class="btn" type="submit">Continuer</button></div></form>`);
    const form = document.getElementById('f');
    const counter = () => { form.querySelector('[data-c=motivation]').textContent = form.motivation.value.length + ' / 80 min.'; };
    form.motivation.addEventListener('input', counter); counter();
    document.getElementById('back').onclick = home;
    form.onsubmit = e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form).entries());
      for (const k in d) d[k] = String(d[k]).trim();
      const err = document.getElementById('err');
      if (!/^7656\d{13}$/.test(d.steamId)) return err.textContent = 'Le Steam ID 64 doit contenir 17 chiffres et commencer par 7656.';
      if (d.first.length < 2 || d.last.length < 2) return err.textContent = 'Indique le prénom et le nom de ton personnage.';
      if (d.motivation.length < 80) return err.textContent = 'Développe ta motivation (80 caractères minimum).';
      if (d.discord.length < 2 || d.availability.length < 3) return err.textContent = 'Renseigne ton Discord et tes disponibilités.';
      S.form = d; stepLore();
    };
  }

  /* ---------- étape 2 : lore ---------- */
  function stepLore() {
    const L = S.lore;
    const model = LORE.map(([k, t, h]) => `<label>${esc(t)}</label><div class="hint" style="margin:-2px 0 5px">${esc(h)}</div><textarea data-k="${k}" maxlength="2500">${esc(L.sections[k])}</textarea>`).join('');
    view(`${crest('Étape 2 sur 3 · Le lore de ton personnage')}${stepsBar(1)}<div class="card">
      <div class="tabs"><button type="button" data-m="modele" class="${L.mode === 'modele' ? 'on' : ''}">Suivre le modèle</button><button type="button" data-m="fichier" class="${L.mode === 'fichier' ? 'on' : ''}">Envoyer un fichier</button></div>
      <div id="pane"></div><div class="err" id="err"></div>
      <div class="row"><button class="btn ghost" type="button" id="back">Retour</button><button class="btn" type="button" id="next">Continuer</button></div></div>`);
    const pane = document.getElementById('pane'), err = document.getElementById('err');
    const draw2 = () => {
      document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.m === L.mode));
      if (L.mode === 'modele') {
        pane.innerHTML = `<p class="hint">Remplis chaque partie avec soin (600 caractères au total au minimum).</p>${model}`;
        pane.querySelectorAll('textarea').forEach(t => t.addEventListener('input', () => { L.sections[t.dataset.k] = t.value; }));
      } else {
        pane.innerHTML = `<p class="hint">Envoie ton lore au format PDF, Word (doc, docx), texte, ODT ou RTF. 1,5 Mo maximum.</p><label class="drop" style="display:block;cursor:pointer;text-transform:none;letter-spacing:0;font-size:1rem"><input type="file" id="file" accept=".pdf,.doc,.docx,.txt,.odt,.rtf" hidden><div id="fname">${L.fileName ? '<b>' + esc(L.fileName) + '</b> prêt à l’envoi' : 'Clique ici pour choisir un fichier'}</div></label>`;
        document.getElementById('file').onchange = e => {
          const f = e.target.files[0]; if (!f) return;
          if (f.size > 1.5 * 1024 * 1024) { err.textContent = 'Fichier trop lourd (1,5 Mo maximum).'; return; }
          if (!/\.(pdf|docx?|txt|odt|rtf)$/i.test(f.name)) { err.textContent = 'Format non accepté.'; return; }
          const rd = new FileReader();
          rd.onload = () => { L.fileName = f.name; L.fileData = String(rd.result); err.textContent = ''; document.getElementById('fname').innerHTML = '<b>' + esc(f.name) + '</b> prêt à l’envoi'; };
          rd.readAsDataURL(f);
        };
      }
    };
    document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { L.mode = b.dataset.m; draw2(); });
    draw2();
    document.getElementById('back').onclick = stepForm;
    document.getElementById('next').onclick = () => {
      if (L.mode === 'modele') { const n = Object.values(L.sections).join('').trim().length; if (n < 600) return err.textContent = `Ton lore est trop court (${n} / 600 caractères).`; }
      else if (!L.fileData) return err.textContent = 'Choisis un fichier à envoyer.';
      stepReady();
    };
  }

  /* ---------- étape 3 : avant l'épreuve ---------- */
  function stepReady() {
    view(`${crest('Étape 3 sur 3 · Épreuve de connaissances')}${stepsBar(2)}<div class="card"><h2>Vingt questions sur le Royaume</h2>
      <p>Les questions s’affichent une par une. Pour chacune, choisis la réponse qui te semble juste puis valide. Tu disposes de 90 secondes par question et tu ne peux pas revenir en arrière.</p>
      <p>Installe-toi, concentre-toi : quand tu seras prêt, lance l’épreuve.</p>
      <div class="row"><button class="btn ghost" type="button" id="back">Retour</button><button class="btn" type="button" id="go">Lancer l’épreuve</button></div></div>`);
    document.getElementById('back').onclick = stepLore;
    document.getElementById('go').onclick = () => {
      const st = { form: S.form, lore: S.lore, qs: draw(), idx: 0, startedAt: new Date().toISOString() };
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
  // page rechargée ou rouverte pendant l'épreuve : la question en cours est une faute
  function resume(st) { st.qs[st.idx].left++; store(st); run(st); }
  function run(st) {
    ST = st; leftFlag = false; choice = -1; busy = false; shownAt = Date.now(); arm();
    const q = st.qs[st.idx], n = st.idx + 1;
    const dots = st.qs.map((_, i) => `<i class="${i < st.idx ? 'done' : i === st.idx ? 'cur' : ''}"></i>`).join('');
    view(`${crest('Épreuve de connaissances')}<div class="card quiz"><div class="qhead"><span>Question ${n} / ${st.qs.length}</span><span id="sec">${LIMIT} s</span></div><div class="dots">${dots}</div>
      <div class="qtext">${esc(q.q)}</div><div class="opts">${q.o.map((o, i) => `<button type="button" class="opt" data-i="${i}"><b>${'ABCD'[i]}</b>${esc(o)}</button>`).join('')}</div>
      <div class="tbar"><i id="tb"></i></div><div class="row"><button class="btn" id="ok" disabled>Valider</button></div></div>`);
    const ok = document.getElementById('ok');
    document.querySelectorAll('.opt').forEach(b => b.onclick = () => { choice = +b.dataset.i; document.querySelectorAll('.opt').forEach(x => x.classList.toggle('sel', x === b)); ok.disabled = false; });
    ok.onclick = () => submit();
    let left = LIMIT; const tb = document.getElementById('tb'), sec = document.getElementById('sec');
    clearInterval(tm); tm = setInterval(() => { left--; sec.textContent = left + ' s'; tb.style.width = (left / LIMIT * 100) + '%'; if (left <= 0) submit(true); }, 1000);
  }
  async function submit(timeout) {
    if (busy) return; busy = true; clearInterval(tm);
    const q = ST.qs[ST.idx];
    q.choice = timeout ? -1 : choice; q.ms = Date.now() - shownAt;
    ST.idx++; store(ST);
    if (ST.idx >= ST.qs.length) { disarm(); return conclude(ST); }
    run(ST);
  }

  /* ---------- score et envoi à Discord ---------- */
  async function grade(st) {
    for (const q of st.qs) { const hs = await Promise.all(q.o.map(o => sha(q.q + '|' + o))); q.answer = hs.indexOf(q.h); }
    const total = st.qs.length, correct = st.qs.filter(q => q.choice === q.answer && !q.left).length, raw = st.qs.filter(q => q.choice === q.answer).length;
    return { total, correct, raw, fautes: st.qs.filter(q => q.left).length, pct: Math.round(correct * 100 / total), rawPct: Math.round(raw * 100 / total) };
  }
  function report(st, sc) {
    const f = st.form, L = st.lore, line = (k, v) => v ? `${k} : ${v}\n` : '';
    let t = `CANDIDATURE HAUT GRADÉ — ${f.first} ${f.last}\n${'='.repeat(50)}\n\n`;
    t += line('Steam ID 64', f.steamId) + `Fiche HQ : https://hq.yugenrp.com/lookup?steamid=${f.steamId}\n` + line('Discord', f.discord) + line('Poste visé', f.target) + line('Rang actuel', f.rankNow) + line('Pôle', f.poleNow) + line('Clan / lignée', f.clan) + line('Magie', f.magic) + line('Dans Spade depuis', f.since);
    t += `\nRÉUSSITE : ${sc.pct} % (${sc.correct} / ${sc.total}) — ${sc.fautes} faute(s) de page quittée — sans les fautes : ${sc.rawPct} %\n`;
    t += `\n--- DISPONIBILITÉS ---\n${f.availability}\n\n--- MOTIVATION ---\n${f.motivation}\n\n--- EXPÉRIENCE ---\n${f.experience || '—'}\n\n--- POINTS FORTS ---\n${f.strengths || '—'}\n\n--- POINTS FAIBLES ---\n${f.weaknesses || '—'}\n\n--- VISION DU RÔLE ---\n${f.vision || '—'}\n`;
    t += L.mode === 'fichier' ? `\n--- LORE ---\nEnvoyé en fichier joint : ${L.fileName}\n` : '\n--- LORE ---\n' + LORE.map(([k, n]) => `\n[${n}]\n${L.sections[k] || '—'}`).join('\n') + '\n';
    t += `\n--- DÉTAIL DES RÉPONSES ---\n` + st.qs.map((q, i) => `\n${i + 1}. ${q.q}${q.left ? '   [FAUTE : page quittée]' : ''}\n` + q.o.map((o, j) => `   ${j === q.answer ? '✔' : j === q.choice ? '✘' : '·'} ${o}${j === q.choice ? '   <- réponse du candidat' : ''}`).join('\n') + (q.choice === -1 ? '\n   (aucune réponse)' : '') + `\n   ${Math.round(q.ms / 1000)} s`).join('\n') + '\n';
    return t;
  }
  const b64blob = d => { const m = /^data:([^;,]*)[^,]*,(.*)$/.exec(d); const bin = atob(m ? m[2] : d); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new Blob([a], { type: 'application/octet-stream' }); };
  async function send(st, sc) {
    const url = (window.CONFIG || {}).WEBHOOK;
    if (!url) throw new Error('Envoi non configuré');
    const f = st.form, id = f.steamId, name = `${f.first} ${f.last}`;
    const color = sc.pct >= 70 ? 0x2f8f57 : sc.pct >= 45 ? 0xd4af37 : 0xc1272d;
    const payload = { username: 'Candidatures Spade', embeds: [{ title: `♠ Candidature Haut Gradé — ${name}`, color, fields: [
      { name: 'Réussite', value: `**${sc.pct} %** (${sc.correct} / ${sc.total})${sc.fautes ? ` · ⚠ ${sc.fautes} faute(s)` : ''}`, inline: true },
      { name: 'Poste visé', value: f.target || '—', inline: true },
      { name: 'Steam ID 64', value: `\`${id}\`\n[Voir sur HQ](https://hq.yugenrp.com/lookup?steamid=${id})`, inline: false },
      { name: 'Discord', value: f.discord || '—', inline: true },
      { name: 'Rang actuel', value: f.rankNow || '—', inline: true },
    ], timestamp: new Date().toISOString() }], allowed_mentions: { parse: [] } };
    const fd = new FormData();
    fd.append('payload_json', JSON.stringify(payload));
    const safe = name.replace(/[^\w\-]+/g, '_');
    fd.append('files[0]', new Blob([report(st, sc)], { type: 'text/plain;charset=utf-8' }), `candidature-${safe}.txt`);
    if (st.lore.mode === 'fichier' && st.lore.fileData) fd.append('files[1]', b64blob(st.lore.fileData), `lore-${safe}-${st.lore.fileName.replace(/[^\w.\-]+/g, '_')}`);
    const r = await fetch(url, { method: 'POST', body: fd });
    if (!r.ok) throw new Error('Envoi refusé (' + r.status + ')');
  }
  async function conclude(st) {
    view(`${crest()}<div class="card done"><div class="sp">♠</div><h2>Envoi en cours…</h2><p class="hint">Ne ferme pas cette page.</p></div>`);
    const sc = await grade(st);
    try { await send(st, sc); st.done = true; st.qs = null; store({ done: true }); finished(); }
    catch (e) {
      view(`${crest()}<div class="card done"><div class="sp">♠</div><h2>Envoi impossible</h2><p class="err">${esc(e.message)}</p><p class="hint">Réessaie dans un instant. Tes réponses sont conservées dans cette page.</p><div class="row" style="justify-content:center"><button class="btn" id="retry">Réessayer</button></div></div>`);
      document.getElementById('retry').onclick = () => conclude(st);
    }
  }
  function finished() {
    view(`${crest()}<div class="card done"><div class="sp">♠</div><h2>Candidature envoyée</h2><p>Ton dossier et tes réponses ont été transmis aux Hauts Gradés.</p><p class="hint">Tu seras contacté sur Discord. Tu peux fermer cette page.</p></div>`);
  }

  home();
})();
