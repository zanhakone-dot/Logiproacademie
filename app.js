// Cours Logistique — application de cours en ligne (PWA, sans serveur)
{
const app = document.getElementById('app');
const toastEl = document.getElementById('toast');
let catalogue = [];
const cache = {};
let installEvt = null;
const CFG = window.LOGIPRO || {};
const sb = (CFG.url && CFG.key && window.supabase) ? window.supabase.createClient(CFG.url, CFG.key, { auth: { flowType: 'pkce', persistSession: true, detectSessionInUrl: true } }) : null;
let user = null;
let recovering = false;

const EYE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.9 17.9A10.4 10.4 0 0 1 12 19C5 19 1 12 1 12a18 18 0 0 1 5.1-5.9M9.9 5.2A9.6 9.6 0 0 1 12 5c7 0 11 7 11 7a18 18 0 0 1-2.2 3.2M14.1 14.1a3 3 0 1 1-4.2-4.2"/><path d="M1 1l22 22"/></svg>';
const ICONS = {
  chain: '<svg viewBox="0 0 64 40"><rect x="2" y="13" width="14" height="14" fill="#141414"/><rect x="25" y="13" width="14" height="14" fill="#141414"/><rect x="48" y="13" width="14" height="14" fill="#141414"/><rect x="16" y="19" width="9" height="3" fill="#141414"/><rect x="39" y="19" width="9" height="3" fill="#141414"/></svg>',
  truck: '<svg viewBox="0 0 64 40"><rect x="2" y="6" width="36" height="22" fill="#141414"/><path d="M38 12h14l9 10v6H38z" fill="#141414"/><circle cx="14" cy="31" r="6" fill="#141414" stroke="#fff" stroke-width="2"/><circle cx="50" cy="31" r="6" fill="#141414" stroke="#fff" stroke-width="2"/></svg>',
  rack: '<svg viewBox="0 0 64 40"><rect x="3" y="2" width="4" height="36" fill="#141414"/><rect x="57" y="2" width="4" height="36" fill="#141414"/><rect x="3" y="17" width="58" height="3" fill="#141414"/><rect x="3" y="33" width="58" height="3" fill="#141414"/><rect x="12" y="6" width="12" height="10" fill="#c8361f"/><rect x="30" y="8" width="10" height="8" fill="#c8361f"/><rect x="14" y="23" width="14" height="10" fill="#c8361f"/><rect x="40" y="23" width="12" height="10" fill="#c8361f"/></svg>',
  doc: '<svg viewBox="0 0 64 40"><rect x="10" y="2" width="30" height="36" fill="#fff" stroke="#141414" stroke-width="3"/><rect x="16" y="10" width="18" height="3" fill="#141414"/><rect x="16" y="17" width="18" height="3" fill="#141414"/><rect x="16" y="24" width="12" height="3" fill="#141414"/><circle cx="45" cy="26" r="11" fill="#141414"/><path d="M39 26l4 4 8-8" fill="none" stroke="#fff" stroke-width="3"/></svg>',
  building: '<svg viewBox="0 0 64 40"><rect x="18" y="2" width="28" height="36" fill="#141414"/><g fill="#fff"><rect x="22" y="7" width="5" height="5"/><rect x="30" y="7" width="5" height="5"/><rect x="38" y="7" width="5" height="5"/><rect x="22" y="16" width="5" height="5"/><rect x="30" y="16" width="5" height="5"/><rect x="38" y="16" width="5" height="5"/></g><rect x="29" y="28" width="6" height="10" fill="#c8361f"/></svg>',
  car: '<svg viewBox="0 0 64 40"><path d="M4 22l7-14h34l9 14h6v10H4z" fill="#141414"/><path d="M15 11h12v9H11zM31 11h12l5 9H31z" fill="#fff"/><circle cx="16" cy="32" r="6" fill="#141414" stroke="#fff" stroke-width="2"/><circle cx="48" cy="32" r="6" fill="#141414" stroke="#fff" stroke-width="2"/></svg>'
};

// ---------- stockage local (progression) ----------
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const progress = () => store.get('lsc-progress', {});
const doneSet = id => new Set(progress()[id] || []);
function setDone(id, n, val) {
  const p = progress(); const s = new Set(p[id] || []);
  val ? s.add(n) : s.delete(n);
  p[id] = [...s]; store.set('lsc-progress', p);
  if (sb && user) sb.from('progression').upsert({ user_id: user.id, cours: id, lecons: p[id], maj: new Date().toISOString() }).then(() => {});
}
async function pullProgress() {
  if (!sb || !user) return;
  const { data, error } = await sb.from('progression').select('cours,lecons');
  if (error || !data) return;
  const p = progress();
  data.forEach(r => { p[r.cours] = [...new Set([...(p[r.cours] || []), ...(r.lecons || [])])]; });
  store.set('lsc-progress', p);
}
const pct = c => Math.round(doneSet(c.id).size / c.lessons * 100);

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dur = m => m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : `${m} min`;
function toast(t) { toastEl.textContent = t; toastEl.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => toastEl.classList.remove('on'), 2200); }

async function getJSON(u) {
  const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return r.json();
}
async function course(id) {
  if (cache[id]) return cache[id];
  const key = 'lsc-c-' + id;
  try {
    const { data, error } = await sb.storage.from('cours').download(`data/${id}.json`);
    if (error) throw error;
    const txt = await data.text();
    try { localStorage.setItem(key, txt); } catch (e) {}
    return (cache[id] = JSON.parse(txt));
  } catch (e) {
    const off = (() => { try { return localStorage.getItem(key); } catch (x) { return null; } })();
    if (off) return (cache[id] = JSON.parse(off));
    throw new Error('ce cours n’est pas encore disponible');
  }
}

// ---------- vues ----------
function viewHome() {
  const last = store.get('lsc-last', null);
  const lc = last && catalogue.find(c => c.id === last.c);
  const totalL = catalogue.reduce((a, c) => a + c.lessons, 0);
  const exo = catalogue.reduce((a, c) => a + c.toc.filter(t => t.sec === 'Exercices corrigés' && !/^Présentation/.test(t.title)).length, 0);
  document.title = 'Logipro Académie — Cours de logistique en ligne';
  app.innerHTML = `
  <section class="hero"><div class="in">
      <span class="bar" aria-hidden="true"></span>
      <h1>Se former. Progresser. Faire avancer la supply chain.</h1>
      <p class="l">Formations en ligne en logistique, transport et supply chain, du BAC+2 au BAC+5 et pour les professionnels.</p>
      <div class="cta">
        ${user ? (lc ? `<a class="btn pill or" href="#${lc.id}-${last.n}">Reprendre : ${esc(lc.short)}</a>` : `<a class="btn pill or" href="#bases">Commencer par les bases</a>`) : `<a class="btn pill or" href="#compte">Créer mon compte gratuit</a>`}
        <a class="btn pill wh" href="#formations">Parcourir les formations</a>
      </div>
      <div class="pills"><span>${catalogue.length} formations</span><span>${totalL} leçons</span><span>${exo} exercices corrigés</span><span>Accès hors ligne</span></div>
  </div></section>

  <section class="band" id="formations"><div class="in">
    <h2>Les formations</h2>
    <p class="sub">Chaque formation suit le même parcours : le cours principal par chapitres, trois modules complémentaires, puis les exercices corrigés pour s’entraîner.</p>
    <form class="search" id="sf" role="search"><input id="q" type="search" placeholder="Chercher une leçon : Wilson, Incoterms, kanban, TCO…" aria-label="Chercher une leçon" autocomplete="off"></form>
    <ul class="results" id="res"></ul>
    <div class="grid">${catalogue.map(c => card(c)).join('')}</div>
  </div></section>

  <section class="band alt"><div class="in">
    <h2>Comment ça marche</h2>
    <p class="sub">Un parcours progressif, du niveau BAC+2 aux approfondissements BAC+4/5.</p>
    <div class="how">
      <div><b>1</b><h3>Lire le cours</h3><p>Chaque chapitre est une leçon courte, lisible sur téléphone, avec tableaux, schémas et encadrés « À retenir ».</p></div>
      <div><b>2</b><h3>Approfondir</h3><p>Trois modules complémentaires par formation, avec des exemples chiffrés en francs CFA.</p></div>
      <div><b>3</b><h3>S’entraîner</h3><p>Des exercices corrigés : la correction reste masquée jusqu’à ce que vous l’ouvriez.</p></div>
      <div><b>4</b><h3>Mettre en pratique</h3><p>Tableaux de bord Excel, présentations PowerPoint et supports PDF à télécharger.</p></div>
    </div>
  </div></section>

  <section class="band" id="installer"><div class="in install">
    <div>
      <h2>L’application sur votre téléphone</h2>
      <p class="sub">Le site s’installe comme une application : icône sur l’écran d’accueil, plein écran, et lecture des cours même sans connexion.</p>
      <p id="instbtn"></p>
      <h3>Sur Android (Chrome)</h3>
      <ol><li>Ouvrez le site dans Chrome.</li><li>Touchez le menu ⋮ puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».</li></ol>
      <h3>Sur iPhone (Safari)</h3>
      <ol><li>Ouvrez le site dans Safari.</li><li>Touchez le bouton Partager, puis « Sur l’écran d’accueil ».</li></ol>
    </div>
    <div class="phone" aria-hidden="true"><div class="scr"><div class="bar">Logistique et<br>Supply Chain</div>
      ${catalogue.slice(0, 6).map((c, i) => `<div class="row">${esc(c.short)}<i style="--w:${[72, 40, 18, 55, 0, 25][i]}%"></i></div>`).join('')}
    </div></div>
  </div></section>`;
  const res = document.getElementById('res'), q = document.getElementById('q');
  document.getElementById('sf').addEventListener('submit', e => e.preventDefault());
  q.addEventListener('input', () => {
    const v = q.value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (v.length < 2) { res.innerHTML = ''; return; }
    const hits = [];
    catalogue.forEach(c => c.toc.forEach(t => {
      if ((t.title + ' ' + t.sec).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(v)) hits.push([c, t]);
    }));
    res.innerHTML = hits.length ? hits.slice(0, 12).map(([c, t]) => `<li><a href="#${c.id}-${t.n}">${esc(t.title)}<small>${esc(c.short)} · ${esc(t.sec)}</small></a></li>`).join('')
      : '<li class="note">Aucune leçon ne correspond. Essayez un autre mot.</li>';
  });
  renderInstall();
}

function card(c) {
  const p = pct(c);
  return `<a class="course" href="#${c.id}">
    <div class="hd">${ICONS[c.icon]}<h3>${esc(c.short)}</h3></div>
    <p>${esc(c.subtitle)}</p>
    <div class="meta"><span>${c.lessons} leçons</span><span>${dur(c.min)} de lecture</span><span>${esc(c.level)}</span></div>
    <div class="prog" aria-label="Progression ${p} %"><i style="width:${p}%"></i></div>
    <div class="ft"><span>${p ? p + ' % terminé' : 'Pas encore commencé'}</span><span>${p ? 'Continuer →' : 'Commencer →'}</span></div>
  </a>`;
}

async function viewCourse(id) {
  const meta = catalogue.find(c => c.id === id);
  const c = await course(id);
  const ds = doneSet(id), p = pct(meta);
  const next = c.toc.find(t => !ds.has(t.n)) || c.toc[0];
  document.title = c.short + ' — Logipro Académie';
  const secs = [...new Set(c.toc.map(t => t.sec))];
  app.innerHTML = `
  <section class="chead"><div class="in">
    <div>
      <p class="crumb"><a href="#accueil">Formations</a> / ${esc(c.short)}</p>
      <h1>${esc(c.title)}</h1>
      <p class="l">${esc(c.subtitle)}</p>
      <div class="meta"><span>${c.lessons} leçons</span><span>${dur(c.min)} de lecture</span><span>${esc(c.level)}</span><span>${ds.size} leçon${ds.size > 1 ? 's' : ''} terminée${ds.size > 1 ? 's' : ''}</span></div>
      <div class="prog"><i style="width:${p}%"></i></div>
      <a class="btn red" href="#${id}-${next.n}">${ds.size ? 'Continuer' : 'Commencer'} : ${esc(next.title)}</a>
    </div>
    <ol class="flow">${c.chain.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
  </div></section>
  <div class="in cbody">
    <div>${secs.map(s => `<section class="sec"><h2>${esc(s)}</h2><ul class="lessons">${c.toc.filter(t => t.sec === s).map(t => `
      <li class="${ds.has(t.n) ? 'done' : ''}"><a href="#${id}-${t.n}"><span class="dot">${ds.has(t.n) ? '✓' : t.n}</span><span class="t">${esc(t.title)}</span><span class="m">${t.min} min</span></a></li>`).join('')}</ul></section>`).join('')}
    </div>
    <aside class="side">
      <h3>Supports à télécharger</h3>
      <ul class="files">${c.files.map(f => `<li><a href="#${id}" data-f="${esc(f.f)}"><span class="ty ${esc(f.k)}">${f.k === 'PowerPoint' ? 'PPT' : esc(f.k)}</span><span>${esc(f.t)}<small>${esc(f.k)} · ${f.kb} Ko</small></span></a></li>`).join('')}</ul>
      <p class="note" id="fnote"></p>
      <h3 style="margin-top:26px">Au programme</h3>
      <ul>${c.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    </aside>
  </div>`;
  document.querySelectorAll('.files a').forEach(a => a.addEventListener('click', async e => {
    e.preventDefault();
    const { data, error } = await sb.storage.from('cours').createSignedUrl(a.dataset.f, 600, { download: true });
    if (error || !data) { toast('Fichier indisponible pour le moment'); return; }
    location.href = data.signedUrl;
  }));
}


async function viewLesson(id, n) {
  const c = await course(id);
  const t = c.toc.find(x => x.n === n);
  if (!t) return go(id);
  const body = c.content.find(x => x.n === n).html;
  const ds = doneSet(id);
  const prev = c.toc.find(x => x.n === n - 1), next = c.toc.find(x => x.n === n + 1);
  store.set('lsc-last', { c: id, n });
  document.title = t.title + ' — ' + c.short;
  let s0 = '';
  const toc = c.toc.map(x => { const h = x.sec !== s0 ? `<div class="s">${esc(s0 = x.sec)}</div>` : ''; return h + `<a href="#${id}-${x.n}" class="${x.n === n ? 'cur' : ''} ${ds.has(x.n) ? 'done' : ''}">${esc(x.title)}</a>`; }).join('');
  app.innerHTML = `<div class="in reader">
    <nav class="toc" aria-label="Sommaire"><h3><a href="#${id}" style="text-decoration:none">${esc(c.short)}</a></h3>${toc}</nav>
    <article>
      <div class="mtoc"><label class="note" for="jump">Aller à une leçon</label>
        <select id="jump">${c.toc.map(x => `<option value="${x.n}" ${x.n === n ? 'selected' : ''}>${ds.has(x.n) ? '✓ ' : ''}${esc(x.title)}</option>`).join('')}</select></div>
      <p class="crumb"><a href="#accueil">Formations</a> / <a href="#${id}">${esc(c.short)}</a> / ${esc(t.sec)}</p>
      <h1>${esc(t.title)}</h1>
      <div class="lmeta"><span>Leçon ${n} sur ${c.lessons}</span><span>${t.min} min de lecture</span>${ds.has(n) ? '<span style="color:var(--ok);font-weight:700">✓ Terminée</span>' : ''}</div>
      <div class="doc">${body}</div>
      <div class="nav2">
        ${prev ? `<a class="btn ghost" href="#${id}-${prev.n}">← Précédente</a>` : ''}
        <span class="grow"></span>
        <button class="btn ${ds.has(n) ? 'ghost' : 'red'}" id="mark">${ds.has(n) ? 'Marquer comme non terminée' : next ? 'Terminer et passer à la suivante →' : 'Terminer la formation'}</button>
      </div>
    </article>
  </div>`;
  document.getElementById('jump').addEventListener('change', e => go(`${id}-${e.target.value}`));
  document.getElementById('mark').addEventListener('click', () => {
    if (ds.has(n)) { setDone(id, n, false); toast('Leçon marquée comme non terminée'); viewLesson(id, n); return; }
    setDone(id, n, true);
    if (next) { toast('Leçon terminée ✓'); go(`${id}-${next.n}`); }
    else { toast('Bravo, formation parcourue jusqu’au bout !'); go(id); }
  });
  const cur = document.querySelector('.toc a.cur'); if (cur) cur.scrollIntoView({ block: 'center' });
}

function viewAuth(mode, msg) {
  document.title = 'Mon compte — Logipro Académie';
  if (!sb) { app.innerHTML = '<p class="loading">Les comptes ne sont pas encore activés sur ce site.</p>'; return; }
  if (user && !recovering) {
    app.innerHTML = `<section class="auth"><div class="card"><h1>Mon compte</h1>
      <p>Connecté en tant que <b>${esc(user.user_metadata?.nom || user.email)}</b><br><span class="note">${esc(user.email)}</span></p>
      <p><a class="btn red" href="#formations">Voir les formations</a></p>
      <button class="btn ghost" id="out">Se déconnecter</button></div></section>`;
    document.getElementById('out').addEventListener('click', async () => { await sb.auth.signOut(); toast('Vous êtes déconnecté'); go('accueil'); });
    return;
  }
  mode = recovering ? 'nouveau' : (mode || 'inscription');
  const T = { inscription: 'Créer un compte', connexion: 'Se connecter', oubli: 'Mot de passe oublié', nouveau: 'Nouveau mot de passe' };
  app.innerHTML = `<section class="auth"><div class="card">
    <h1>${T[mode]}</h1>
    ${msg ? `<p class="msg">${esc(msg)}</p>` : '<p class="note">Un compte gratuit est nécessaire pour suivre les cours. Votre progression est conservée sur tous vos appareils.</p>'}
    ${mode === 'inscription' || mode === 'connexion' ? `<div class="tabs"><button data-m="inscription" class="${mode === 'inscription' ? 'on' : ''}">Créer un compte</button><button data-m="connexion" class="${mode === 'connexion' ? 'on' : ''}">J’ai déjà un compte</button></div>` : ''}
    <form id="af" novalidate>
      ${mode === 'inscription' ? '<label>Nom et prénom<input id="a-nom" autocomplete="name" required></label>' : ''}
      ${mode !== 'nouveau' ? '<label>Adresse e-mail<input id="a-mail" type="email" autocomplete="email" required></label>' : ''}
      ${mode !== 'oubli' ? `<label for="a-pw">Mot de passe</label><div class="pw"><input id="a-pw" type="password" autocomplete="${mode === 'connexion' ? 'current-password' : 'new-password'}" minlength="6" required><button type="button" class="eye" aria-label="Afficher le mot de passe" aria-pressed="false">${EYE}</button></div>` : ''}
      <p class="err" id="aerr" role="alert"></p>
      <button class="btn red" type="submit">${mode === 'oubli' ? 'Recevoir le lien' : T[mode]}</button>
    </form>
    ${mode === 'connexion' ? '<p><a href="#" id="forgot">Mot de passe oublié ?</a></p>' : ''}
    ${mode === 'oubli' ? '<p><a href="#" data-m="connexion">← Retour à la connexion</a></p>' : ''}
  </div></section>`;
  app.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); viewAuth(b.dataset.m); }));
  document.getElementById('forgot')?.addEventListener('click', e => { e.preventDefault(); viewAuth('oubli'); });
  bindEyes(app);
  const err = document.getElementById('aerr');
  document.getElementById('af').addEventListener('submit', async e => {
    e.preventDefault(); err.textContent = '';
    const v = i => document.getElementById(i)?.value.trim() || '';
    const btn = e.target.querySelector('button'); btn.disabled = true;
    try {
      if (mode === 'inscription') {
        if (!v('a-nom')) throw new Error('Indiquez votre nom.');
        const { data, error } = await sb.auth.signUp({ email: v('a-mail'), password: v('a-pw'), options: { data: { nom: v('a-nom') }, emailRedirectTo: location.origin + location.pathname } });
        if (error) throw error;
        if (!data.session) { viewAuth('connexion', 'Compte créé. Ouvrez l’e-mail de confirmation que vous venez de recevoir, puis connectez-vous.'); return; }
        toast('Bienvenue !'); afterLogin();
      } else if (mode === 'connexion') {
        const { error } = await sb.auth.signInWithPassword({ email: v('a-mail'), password: v('a-pw') });
        if (error) throw error;
        toast('Connexion réussie'); afterLogin();
      } else if (mode === 'oubli') {
        const { error } = await sb.auth.resetPasswordForEmail(v('a-mail'), { redirectTo: location.origin + location.pathname });
        if (error) throw error;
        viewAuth('connexion', 'Si un compte existe pour cette adresse, un lien pour changer le mot de passe vient d’être envoyé.');
      } else {
        const { error } = await sb.auth.updateUser({ password: v('a-pw') });
        if (error) throw error;
        recovering = false; toast('Mot de passe modifié'); afterLogin();
      }
    } catch (x) { err.textContent = frErr(x); }
    finally { btn.disabled = false; }
  });
}
function bindEyes(root) {
  root.querySelectorAll('.pw .eye').forEach(b => b.addEventListener('click', () => {
    const i = b.previousElementSibling, show = i.type === 'password';
    i.type = show ? 'text' : 'password';
    b.innerHTML = show ? EYE_OFF : EYE;
    b.setAttribute('aria-pressed', show); b.setAttribute('aria-label', show ? 'Masquer le mot de passe' : 'Afficher le mot de passe');
    i.focus();
  }));
}
function frErr(x) {
  const m = (x && x.message) || String(x);
  if (/Invalid login/i.test(m)) return 'E-mail ou mot de passe incorrect.';
  if (/already registered|already exists/i.test(m)) return 'Un compte existe déjà avec cet e-mail. Choisissez « J’ai déjà un compte ».';
  if (/Password should be|at least 6/i.test(m)) return 'Le mot de passe doit contenir au moins 6 caractères.';
  if (/valid email|invalid format|Unable to validate email/i.test(m)) return 'Adresse e-mail invalide.';
  if (/Email not confirmed/i.test(m)) return 'Confirmez d’abord votre adresse avec le lien reçu par e-mail.';
  if (/rate limit|too many/i.test(m)) return 'Trop de tentatives. Réessayez dans quelques minutes.';
  return m;
}
async function afterLogin() {
  await pullProgress();
  const want = store.get('lsc-want', null); store.set('lsc-want', null);
  go(want || 'formations');
}
function renderUser() {
  const a = document.getElementById('acct'); if (!a) return;
  a.innerHTML = user ? `<a class="btn pill or" href="#compte">${esc((user.user_metadata?.nom || 'Mon compte').split(' ')[0])}</a>`
    : '<a class="btn pill wh" href="#connexion">Connexion</a><a class="btn pill or" href="#compte">Inscription</a>';
}

function go(h) { if (location.hash === '#' + h) route(); else location.hash = h; }

async function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  try {
    if (!catalogue.length) catalogue = await getJSON('data/catalogue.json');
    const m = h.match(/^([a-z]+)-(\d+)$/);
    const prot = (m && catalogue.some(c => c.id === m[1])) || catalogue.some(c => c.id === h);
    if (h === 'connexion' && !user) { viewAuth('connexion'); window.scrollTo(0, 0); return; }
    if (h === 'compte' || h === 'connexion' || recovering) { viewAuth(); window.scrollTo(0, 0); return; }
    if (prot && !user) { store.set('lsc-want', h); viewAuth('inscription'); window.scrollTo(0, 0); return; }
    if (m && catalogue.some(c => c.id === m[1])) { await viewLesson(m[1], +m[2]); window.scrollTo(0, 0); }
    else if (catalogue.some(c => c.id === h)) { await viewCourse(h); window.scrollTo(0, 0); }
    else {
      viewHome();
      if (h === 'formations' || h === 'installer') document.getElementById(h)?.scrollIntoView();
      else window.scrollTo(0, 0);
    }
  } catch (e) {
    app.innerHTML = `<p class="loading">Impossible de charger ce contenu : ${esc(e.message)}. Vérifiez votre connexion puis rechargez la page.</p>`;
  }
}

function renderInstall() {
  const el = document.getElementById('instbtn'); if (!el) return;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (standalone) { el.innerHTML = '<b>L’application est installée sur cet appareil.</b>'; return; }
  if (installEvt) {
    el.innerHTML = '<button class="btn red" id="inst">Installer l’application</button>';
    document.getElementById('inst').addEventListener('click', async () => {
      installEvt.prompt(); const r = await installEvt.userChoice; installEvt = null;
      if (r.outcome === 'accepted') toast('Application installée'); renderInstall();
    });
  } else el.innerHTML = '';
}

addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; renderInstall(); });
addEventListener('hashchange', route);
(async () => {
  if (sb) {
    const { data } = await sb.auth.getSession();
    user = data.session?.user || null;
    sb.auth.onAuthStateChange((ev, sess) => {
      const was = user; user = sess?.user || null; renderUser();
      if (ev === 'PASSWORD_RECOVERY') { recovering = true; viewAuth(); }
      else if (!!was !== !!user && ev === 'SIGNED_OUT') route();
    });
    if (user) pullProgress();
  }
  renderUser();
  route();
})();

if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') {
  navigator.serviceWorker?.register('sw.js').catch(() => {});
}
}
