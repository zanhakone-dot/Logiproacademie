// Logipro Académie — application de cours en ligne (PWA), en français, anglais et arabe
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
let isAdmin = false, blockedMsg = '';
// Statut du compte : administrateur ? bloqué ? (un compte bloqué est déconnecté avec un message)
async function checkStatus() {
  isAdmin = false;
  if (!sb || !user) return false;
  try { const { data } = await sb.rpc('est_admin'); isAdmin = data === true; } catch (e) {}
  try {
    const { data, error } = await sb.rpc('mon_statut');
    if (!error && data && data.bloque) {
      blockedMsg = L('blocked_msg') + (data.motif ? ' ' + L('blocked_why', { m: data.motif }) : '');
      await sb.auth.signOut(); user = null; renderUser();
      return true;
    }
  } catch (e) {}
  return false;
}
const LANGS = ['fr', 'en', 'ar'];
let lang = (() => { try { const l = localStorage.getItem('lsc-lang'); if (LANGS.includes(l)) return l; } catch (e) {} const n = (navigator.language || 'fr').slice(0, 2); return LANGS.includes(n) ? n : 'fr'; })();
const L = (k, v = {}) => { const d = window.I18N[lang] || window.I18N.fr; let x = d[k] ?? window.I18N.fr[k] ?? k; if (typeof x === 'string') for (const [a, b] of Object.entries(v)) x = x.replace('{' + a + '}', b); return x; };
const tr = c => (lang !== 'fr' && c.tr && c.tr[lang]) || null;
const cs = (c, k) => { const t = tr(c); return t ? t[k] : c[k]; };
const tt = (c, t) => { const x = tr(c); return x ? x.toc[t.n - 1] : t.title; };
const sec = s => L('sec_' + s);
function applyLang() {
  const d = document.documentElement; d.lang = lang; d.dir = L('dir');
  try { localStorage.setItem('lsc-lang', lang); } catch (e) {}
  document.querySelectorAll('[data-t]').forEach(e => { e.innerHTML = L(e.dataset.t); });
  document.querySelectorAll('.langs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === lang));
}

// Préférences d'affichage (thème et taille du texte des leçons), gardées sur l'appareil.
const PREF_TH = ['auto', 'light', 'dark'], PREF_SZ = [1, 1.15, 1.3];
function applyPrefs() {
  const d = document.documentElement, th = store.get('lsc-theme', 'auto'), sz = store.get('lsc-size', 1);
  if (th === 'auto') d.removeAttribute('data-theme'); else d.dataset.theme = th;
  d.style.setProperty('--tz', PREF_SZ.includes(sz) ? sz : 1);
}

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
  const fr = await courseFile(id, 'fr');
  if (lang === 'fr') return fr;
  try { const t = await courseFile(id, lang); return { ...fr, content: t.content, _lang: lang }; }
  catch (e) { return { ...fr, _fallback: true }; }
}
async function courseFile(id, lg) {
  const ck = id + '.' + lg;
  if (cache[ck]) return cache[ck];
  const key = 'lsc-c-' + (lg === 'fr' ? id : ck);
  try {
    const { data, error } = await sb.storage.from('cours').download(lg === 'fr' ? `data/${id}.json` : `data/${id}.${lg}.json`);
    if (error) throw error;
    const txt = await data.text();
    try { localStorage.setItem(key, txt); } catch (e) {}
    return (cache[ck] = JSON.parse(txt));
  } catch (e) {
    const off = (() => { try { return localStorage.getItem(key); } catch (x) { return null; } })();
    if (off) return (cache[ck] = JSON.parse(off));
    throw new Error(L('e_course'));
  }
}

// ---------- vues ----------
function viewHome() {
  const last = store.get('lsc-last', null);
  const lc = last && catalogue.find(c => c.id === last.c);
  const totalL = catalogue.reduce((a, c) => a + c.lessons, 0);
  const exo = catalogue.reduce((a, c) => a + c.toc.filter(t => t.sec === 'Exercices corrigés' && !/^Présentation/.test(t.title)).length, 0);
  document.title = L('site_title');
  const first = user ? (uname()).trim().split(/\s+/)[0] : '';
  const inprog = catalogue.filter(c => { const p = pct(c); return p > 0 && p < 100; }), finished = catalogue.filter(c => pct(c) === 100);
  const keep = user ? [...inprog].sort((x, y) => (y.id === last?.c) - (x.id === last?.c)) : [];
  const doneAll = catalogue.reduce((a, c) => a + doneSet(c.id).size, 0);
  const DI = {
    play: '<svg viewBox="0 0 48 48"><path d="M17 12l20 12-20 12z" fill="var(--red)"/></svg>',
    medal: '<svg viewBox="0 0 48 48" fill="none" stroke="var(--red)" stroke-width="3"><circle cx="24" cy="19" r="11"/><path d="M19 19l4 4 7-8M17 28l-3 12 10-5 10 5-3-12" stroke-linejoin="round"/></svg>',
    spark: '<svg viewBox="0 0 48 48"><g fill="var(--red)"><circle cx="24" cy="24" r="6"/><circle cx="24" cy="9" r="3"/><circle cx="24" cy="39" r="3"/><circle cx="9" cy="24" r="3"/><circle cx="39" cy="24" r="3"/><circle cx="13" cy="13" r="2.5"/><circle cx="35" cy="35" r="2.5"/><circle cx="35" cy="13" r="2.5"/><circle cx="13" cy="35" r="2.5"/></g></svg>',
    user: '<svg viewBox="0 0 48 48"><circle cx="24" cy="17" r="8" fill="#141414"/><path d="M9 40c1-9 7-13 15-13s14 4 15 13z" fill="#141414"/></svg>',
    phone: '<svg viewBox="0 0 48 48"><rect x="15" y="6" width="18" height="36" rx="4" fill="none" stroke="var(--red)" stroke-width="3"/><circle cx="24" cy="35" r="2" fill="var(--red)"/></svg>'
  };
  const dash = [['en-cours', 'play', 'd_prog', 'd_prog_s', inprog.length], ['terminees', 'medal', 'd_done', 'd_done_s', 0], ['formations', 'spark', 'd_new', 'd_new_s', 0], [lc ? `${lc.id}-${last.n}` : 'bases-1', 'user', 'd_first', 'd_first_s', 0], ['installer', 'phone', 'd_app', 'd_app_s', 0]];
  app.innerHTML = `
  ${user ? `<section class="hero dash"><div class="in">
      <h1>${L('d_hello', { x: esc(first || '') })}</h1>
      <p class="l">${L('d_stats', { n: doneAll, c: finished.length })}</p>
      <form class="search big" id="sf2" role="search"><input id="q2" type="search" placeholder="${L('search_ph')}" aria-label="${L('search_label')}" autocomplete="off"></form>
      <ul class="results" id="res2"></ul>
      <div class="dicons">${dash.map(([h, ic, t, st, n]) => `<a href="#${h}"><span class="ci">${DI[ic]}${n ? `<em>${n}</em>` : ''}</span><b>${L(t)}</b><small>${L(st)}</small></a>`).join('')}</div>
  </div></section>` : `<section class="hero"><div class="in">
      <span class="bar" aria-hidden="true"></span>
      <h1>${L('hero_title')}</h1>
      <p class="l">${L('hero_sub')}</p>
      <div class="cta">
        ${user ? (lc ? `<a class="btn pill or" href="#${lc.id}-${last.n}">${L('cta_resume', { x: esc(cs(lc, 'short')) })}</a>` : `<a class="btn pill or" href="#bases">${L('cta_start')}</a>`) : `<a class="btn pill or" href="#compte">${L('cta_signup')}</a>`}
        <a class="btn pill wh" href="#formations">${L('cta_browse')}</a>
      </div>
      <div class="pills"><span>${L('n_courses', { n: catalogue.length })}</span><span>${L('n_lessons', { n: totalL })}</span><span>${L('n_exercises', { n: exo })}</span><span>${L('offline')}</span></div>
  </div></section>`}

  <section class="band" id="formations"><div class="in">
    ${keep.length ? `<div class="keep">${rail('rk', L('keep_h'), keep)}</div>` : ''}
    ${rail('rc', L('courses_h'), catalogue, `<p class="sub">${L('courses_sub')}</p>
    <form class="search" id="sf" role="search"><input id="q" type="search" placeholder="${L('search_ph')}" aria-label="${L('search_label')}" autocomplete="off"></form>
    <ul class="results" id="res"></ul>`)}
  </div></section>

  <section class="band alt"><div class="in">
    <h2>${L('how_h')}</h2>
    <p class="sub">${L('how_sub')}</p>
    <div class="how">${L('how').map(([h, p], i) => `<div><b>${i + 1}</b><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>
  </div></section>

  <section class="band" id="installer"><div class="in install">
    <div>
      <h2>${L('app_h')}</h2>
      <p class="sub">${L('app_sub')}</p>
      <p id="instbtn"></p>
      <p><button type="button" class="btn sh-app" data-share>${L('share_app')}</button></p>
      <h3>${L('android_h')}</h3>
      <ol>${L('android').map(x => `<li>${x}</li>`).join('')}</ol>
      <h3>${L('iphone_h')}</h3>
      <ol>${L('iphone').map(x => `<li>${x}</li>`).join('')}</ol>
    </div>
    <div class="phone" aria-hidden="true"><div class="scr"><div class="bar">${L('phone_bar')}</div>
      ${catalogue.slice(0, 6).map((c, i) => `<div class="row">${esc(cs(c, 'short'))}<i style="--w:${[72, 40, 18, 55, 0, 25][i]}%"></i></div>`).join('')}
    </div></div>
  </div></section>`;
  const norm = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  [['sf', 'q', 'res'], ['sf2', 'q2', 'res2']].forEach(([f, qi, ri]) => {
  const res = document.getElementById(ri), q = document.getElementById(qi);
  if (!q) return;
  document.getElementById(f).addEventListener('submit', e => e.preventDefault());
  q.addEventListener('input', () => {
    const v = norm(q.value.trim());
    if (v.length < 2) { res.innerHTML = ''; return; }
    const hits = [];
    catalogue.forEach(c => c.toc.forEach(t => {
      if (norm(t.title + ' ' + tt(c, t) + ' ' + sec(t.sec)).includes(v)) hits.push([c, t]);
    }));
    res.innerHTML = hits.length ? hits.slice(0, 12).map(([c, t]) => `<li><a href="#${c.id}-${t.n}">${esc(tt(c, t))}<small>${esc(cs(c, 'short'))} · ${esc(sec(t.sec))}</small></a></li>`).join('')
      : `<li class="note">${L('no_result')}</li>`;
  });
  });
  renderInstall();
  bindRails();
}

function viewList(kind) {
  const list = catalogue.filter(c => { const p = pct(c); return kind === 'terminees' ? p === 100 : p > 0 && p < 100; });
  const h = L(kind === 'terminees' ? 'd_done' : 'd_prog');
  document.title = h + ' — Logipro Académie';
  app.innerHTML = `<section class="band"><div class="in">
    <p class="crumb"><a href="#accueil">${L('home')}</a> / ${h}</p>
    <h2>${h}</h2>
    ${list.length ? `<div class="grid">${list.map(card).join('')}</div>` : `<p class="sub">${L(kind === 'terminees' ? 'none_done' : 'none_prog')}</p><p><a class="btn red" href="#formations">${L('cta_browse')}</a></p>`}
  </div></section>`;
}

function card(c) {
  const p = pct(c), st = p === 100 ? 'done' : p > 0 ? 'prog' : 'new';
  const last = store.get('lsc-last', null);
  const href = last && last.c === c.id && p < 100 ? `${c.id}-${last.n}` : c.id;
  return `<a class="course" href="#${href}">
    <span class="im"><img src="icons/cours/${c.id}.svg" alt="" loading="lazy" width="320" height="180">${c.paid ? `<em class="paidtag">${L('paid')}</em>` : ''}</span>
    <span class="bd">
      <small>${L('type_online')}${c.paid && PRICES[c.id]?.prix ? ` · <b class="pr">${priceTxt(c)}</b>` : ''}</small>
      <h3>${esc(cs(c, 'short'))}</h3>
      <span class="st s-${st}">${L('st_' + st)}${p && p < 100 ? ` · ${p} %` : ''}</span>
      ${p && p < 100 ? `<span class="prog" aria-hidden="true"><i style="width:${p}%"></i></span>` : ''}
      <span class="ft"><span>${L('lessons', { n: c.lessons })} · ${dur(c.min)}</span><b>${L('launch')}</b></span>
    </span>
  </a>`;
}
function rail(id, title, list, extra = '') {
  return `<div class="rhead"><h2>${title}</h2><div class="arr"><button type="button" data-r="${id}" data-d="-1" aria-label="${L('prev')}">‹</button><button type="button" data-r="${id}" data-d="1" aria-label="${L('next')}">›</button></div></div>${extra}
    <div class="rail" id="${id}">${list.map(card).join('')}</div>`;
}
function bindRails() {
  document.querySelectorAll('.arr button').forEach(b => {
    const r = document.getElementById(b.dataset.r);
    const upd = () => {
      const max = r.scrollWidth - r.clientWidth, x = Math.abs(r.scrollLeft);
      const btns = document.querySelectorAll(`.arr button[data-r="${r.id}"]`);
      btns[0].disabled = x < 4; btns[1].disabled = x > max - 4;
      btns[0].parentNode.hidden = max < 4;
    };
    b.onclick = () => r.scrollBy({ left: +b.dataset.d * (document.dir === 'rtl' ? -1 : 1) * r.clientWidth * .9, behavior: 'smooth' });
    r.onscroll = upd; addEventListener('resize', upd); upd();
  });
}


// ---------- formations payantes ----------
const ACCESS = {}; let PRICES = {};
async function loadPrices() {
  if (!sb) return;
  try { const { data } = await sb.from('formations_payantes').select('cours,prix,devise'); (data || []).forEach(p => { PRICES[p.cours] = p; }); } catch (e) {}
  try { const { data } = await sb.from('offres_premium').select('code,jours,prix,lien').order('jours'); if (data && data.length) OFFRES = data; } catch (e) {}
}
async function hasAccess(c) {
  if (!c || !c.paid) return true;
  if (!user || !sb) return false;
  const m = ACCESS[c.id];
  if (m && Date.now() - m.t < 60e3) return m.v; // revérifié chaque minute : le premium ouvre aussi ces formations, jusqu'à son échéance
  try { const { data, error } = await sb.rpc('a_acces', { c: c.id }); if (error) throw error; ACCESS[c.id] = { v: data === true, t: Date.now() }; }
  catch (e) { return !!m?.v; } // coupure de réseau : on garde la dernière réponse
  return ACCESS[c.id].v;
}
// Premium à durée limitée : documents, QCM et certificat, et accès complet aux formations payantes (« La gestion de projet »).
// Le blocage réel est fait par Supabase (a_documents, qcm_sujet, qcm_corriger).
const DOCS = {};
let OFFRES = [{ code: 'premium20', jours: 20, prix: 2000 }, { code: 'premium60', jours: 60, prix: 4000 }];
async function hasDocs(c) {
  if (!c.docs_paid) return hasAccess(c);
  if (!user || !sb) return false;
  if (isAdmin) return true;
  const k = user.id + c.id, m = DOCS[k];
  if (m && Date.now() - m.t < 60e3) return m.v; // revérifié chaque minute, à cause de l'échéance
  try { const { data, error } = await sb.rpc('a_documents', { c: c.id }); if (error) throw error; DOCS[k] = { v: data === true, t: Date.now() }; }
  catch (e) { return false; }
  return DOCS[k].v;
}
// Date de fin du premium, ou null s'il n'est pas en cours
async function premiumEnd() {
  try { const { data } = await sb.from('abonnements').select('fin').eq('user_id', user.id); const f = data?.[0] && new Date(data[0].fin); return f > new Date() ? f : null; }
  catch (e) { return null; }
}
const money = n => `${Number(n).toLocaleString(lang === 'en' ? 'en-US' : 'fr-FR')} FCFA`;
function priceTxt(c) {
  const p = PRICES[c.id];
  return p && p.prix ? `${Number(p.prix).toLocaleString(lang === 'en' ? 'en-US' : 'fr-FR')} ${esc(p.devise || 'FCFA')}` : L('paid');
}
function viewBuy(meta) {
  const prem = OFFRES.some(o => o.lien);
  document.title = cs(meta, 'short') + ' — Logipro Académie';
  app.innerHTML = `
  <section class="chead"><div class="in">
    <div>
      <p class="crumb"><a href="#formations">${L('nav_courses')}</a> / ${esc(cs(meta, 'short'))}</p>
      <span class="paidtag">${L('paid')}</span>
      <h1>${esc(cs(meta, 'title'))}</h1>
      <p class="l">${esc(cs(meta, 'subtitle'))}</p>
      <div class="meta"><span>${L('lessons', { n: meta.lessons })}</span><span>${L('reading', { d: dur(meta.min) })}</span><span>${esc(cs(meta, 'level'))}</span></div>
      <div class="buy"><b>${priceTxt(meta)}</b><button type="button" class="btn red" id="buyBtn">${L('buy')}</button>${prem ? `<button type="button" class="btn ghost" id="premBtn">${L('prem_go')}</button>` : ''}</div>
      <p class="note">${L('buy_note')}</p>
      ${prem ? `<p class="note">${L('prem_incl')}</p>` : ''}
      ${user && store.get('lsc-cert', []).includes(user.id + meta.id) ? `<p><a href="#${meta.id}-qcm">${L('q_cert')} →</a></p>` : ''}
    </div>
    <ol class="flow">${cs(meta, 'chain').map(x => `<li>${esc(x)}</li>`).join('')}</ol>
  </div></section>
  <div class="in cbody">
    <div><section class="sec"><h2>${L('contents')}</h2><ul class="lessons locked">${meta.toc.map(t => `<li><span class="lk"><span class="dot">🔒</span><span class="t">${esc(tt(meta, t))}</span><span class="m">${t.min} min</span></span></li>`).join('')}</ul></section></div>
    <aside class="side"><h3>${L('program')}</h3><ul>${cs(meta, 'items').map(x => `<li>${esc(x)}</li>`).join('')}</ul></aside>
  </div>`;
  document.getElementById('buyBtn').onclick = () => openBuy(meta);
  if (prem) document.getElementById('premBtn').onclick = () => openBuy(meta, null, true);
  resumePay(meta);
}
function resumePay(meta) {
  const pend = payWaiting();
  if (pend && pend.c === meta.id && user) startPayWait(meta);
}
// Fenêtre d'achat : une formation payante, ou une offre premium.
// renew = date de fin actuelle, pour une prolongation ; docs = offre premium plutôt que la formation seule.
function openBuy(meta, renew = null, docs = !!meta.docs_paid) {
  if (!user) { store.set('lsc-want', meta.id); go('compte'); return; }
  if (!(docs ? OFFRES.some(o => o.lien) : meta.buy_url)) { toast(L('pay_soon')); return; }
  let d = document.getElementById('buyDlg');
  if (!d) { d = document.createElement('dialog'); d.id = 'buyDlg'; d.className = 'share'; document.body.appendChild(d); d.addEventListener('click', e => { if (e.target === d) d.close(); }); }
  const link = (url, cls, txt) => `<a class="btn ${cls} buygo" href="${esc(url)}" target="_blank" rel="noopener">${txt}</a>`;
  d.innerHTML = `<div class="sh-in"><button type="button" class="sh-x" aria-label="${L('close')}">×</button>
    <h2>${L(docs ? (renew ? 'prem_renew' : 'prem_go') : 'buy')}</h2>
    ${docs ? `<p>${L('prem_text')}</p>` : ''}
    <p>${L('buy_email', { e: `<b dir="ltr">${esc(user.email)}</b>` })}</p>
    <p>${L(renew ? 'prem_add' : 'buy_auto')}</p>
    ${docs ? OFFRES.filter(o => o.lien).map((o, i) => link(o.lien, i ? 'red' : 'ghost', L('prem_offer', { n: o.jours, p: money(o.prix) }))).join('')
      : link(meta.buy_url, 'red', L('buy_go') + (PRICES[meta.id]?.prix ? ' · ' + priceTxt(meta) : ''))}</div>`;
  d.querySelector('.sh-x').onclick = () => d.close();
  d.querySelectorAll('.buygo').forEach(a => { a.onclick = () => {
    d.close();
    store.set('lsc-pay', { c: meta.id, prem: docs, t: Date.now(), ...(renew ? { fin: +renew } : {}) });
    if (renew || location.hash === '#' + meta.id) startPayWait(meta); else go(meta.id);
  }; });
  d.showModal();
}

// Activation automatique après paiement : sur n'importe quelle page du site, on revérifie l'accès tant qu'un
// paiement est attendu (toutes les 4 s pendant 5 min, puis toutes les 20 s pendant 2 h) et dès que l'élève
// revient sur l'onglet ou l'appli. Le premium s'affiche alors sans actualiser ni se reconnecter.
const PAY_MAX = 2 * 3600e3;
let payTimer = null, payBusy = false, seenAt = 0;
const payPrem = (p, meta) => p.prem ?? !!meta.docs_paid; // paiement d'une offre premium, ou d'une formation seule
const payWaiting = () => { const p = store.get('lsc-pay', null); return p && Date.now() - p.t < PAY_MAX ? p : null; };
function startPayWait(meta) {
  const p = payWaiting(), box = document.querySelector('.buy');
  if (p && box && location.hash === '#' + meta.id && Date.now() - p.t < 30 * 60e3) {
    if (!document.getElementById('payWait')) box.insertAdjacentHTML('afterend', '<p class="paywait" id="payWait" role="status"></p>');
    document.getElementById('payWait').textContent = L(Date.now() - p.t > 5 * 60e3 ? 'pay_late' : payPrem(p, meta) ? 'prem_check' : 'pay_check');
  }
  clearTimeout(payTimer); payTimer = setTimeout(payTick, 1500);
}
async function payTick() {
  clearTimeout(payTimer);
  const p = payWaiting(), meta = p && catalogue.find(c => c.id === p.c);
  if (!meta || !user || payBusy) return;
  if (document.visibilityState === 'visible') {
    payBusy = true;
    let ok = false;
    try {
      if (p.fin) { const f = await premiumEnd(); ok = !!f && +f > p.fin + 3600e3; } // prolongation : la date de fin a avancé
      else ok = await recheck(meta);
    } finally { payBusy = false; }
    if (ok) {
      store.set('lsc-pay', null); document.getElementById('buyDlg')?.close();
      toast(L(payPrem(p, meta) ? 'prem_ok' : 'pay_ok')); unlockPage(); return;
    }
    const x = document.getElementById('payWait'); if (x && Date.now() - p.t > 5 * 60e3) x.textContent = L('pay_late');
  }
  payTimer = setTimeout(payTick, Date.now() - p.t < 5 * 60e3 ? 4000 : 20000);
}
async function recheck(meta) {
  for (const m of [DOCS, ACCESS]) for (const k in m) delete m[k]; // un premium ouvre toutes les formations à la fois
  return hasDocs(meta);
}
// Débloque la page ouverte. Une leçon est débloquée sur place, pour ne pas perdre l'endroit de la lecture.
function unlockPage() {
  if (document.getElementById('qf')) return;
  const g = document.querySelector('.doc.guard');
  if (g) { g.classList.remove('guard', 'flou'); document.querySelector('.guardnote')?.remove(); }
  else if (document.querySelector('.files.locked, #premBtn, #buyBtn, #premSet')) route();
}
// Retour sur l'onglet ou l'appli : vérification immédiate, même si le paiement a été fait sur un autre appareil.
async function onReturn() {
  if (document.visibilityState !== 'visible' || !user) return;
  if (payWaiting()) { payTick(); return; }
  if (Date.now() - seenAt < 10e3 || !document.querySelector('.files.locked, .doc.guard, #premBtn, #buyBtn')) return;
  seenAt = Date.now();
  const h = location.hash, meta = catalogue.find(c => c.id === h.slice(1).replace(/-(\d+|qcm)$/, ''));
  if (meta && await recheck(meta) && location.hash === h) { toast(L(meta.docs_paid ? 'prem_ok' : 'pay_ok')); unlockPage(); }
}
document.addEventListener('visibilitychange', onReturn);
addEventListener('focus', onReturn);

async function viewCourse(id) {
  const meta = catalogue.find(c => c.id === id);
  if (!(await hasAccess(meta))) return viewBuy(meta);
  const [c, docs] = await Promise.all([course(id), hasDocs(meta)]);
  const ds = doneSet(id), p = pct(meta);
  const next = c.toc.find(t => !ds.has(t.n)) || c.toc[0];
  document.title = cs(meta, 'short') + ' — Logipro Académie';
  const secs = [...new Set(c.toc.map(t => t.sec))];
  const fl = f => { const k = f.f.split('/').pop().slice(0, 2); if (+k >= 5) { const m = meta.toc.filter(t => t.sec === 'Modules complémentaires')[+k - 5]; return m ? tt(meta, m) : f.t; } return L('f_' + k); };
  app.innerHTML = `
  <section class="chead"><div class="in">
    <div>
      <p class="crumb"><a href="#formations">${L('nav_courses')}</a> / ${esc(cs(meta, 'short'))}</p>
      <h1>${esc(cs(meta, 'title'))}</h1>
      <p class="l">${esc(cs(meta, 'subtitle'))}</p>
      <div class="meta"><span>${L('lessons', { n: c.lessons })}</span><span>${L('reading', { d: dur(c.min) })}</span><span>${esc(cs(meta, 'level'))}</span><span>${L('done_n', { n: ds.size })}</span></div>
      <div class="prog"><i style="width:${p}%"></i></div>
      <a class="btn red" href="#${id}-${next.n}">${L(ds.size ? 'btn_continue' : 'btn_start', { x: esc(tt(meta, next)) })}</a>
    </div>
    <ol class="flow">${cs(meta, 'chain').map(x => `<li>${esc(x)}</li>`).join('')}</ol>
  </div></section>
  <div class="in cbody">
    <div>${secs.map(s => `<section class="sec"><h2>${esc(sec(s))}</h2><ul class="lessons">${c.toc.filter(t => t.sec === s).map(t => `
      <li class="${ds.has(t.n) ? 'done' : ''}"><a href="#${id}-${t.n}"><span class="dot">${ds.has(t.n) ? '✓' : t.n}</span><span class="t">${esc(tt(meta, t))}</span><span class="m">${t.min} min</span></a></li>`).join('')}</ul></section>`).join('')}
      <section class="sec qcta"><h2>${L('q_cert')}</h2><p>${L('q_cta')}</p>${docs ? '' : `<p class="note">🔒 ${L('prem_q')}</p>`}<a class="btn red" href="#${id}-qcm">${L('q_open')}</a></section>
    </div>
    <aside class="side">
      <h3>${L('downloads')}</h3>
      ${docs ? '' : `<p class="note">${L('prem_note')}</p>
      <div class="buy"><button type="button" class="btn red" id="premBtn">${L('prem_go')}</button></div>`}
      <ul class="files${docs ? '' : ' locked'}">${c.files.map(f => `<li><a href="#${id}" data-f="${esc(f.f)}"><span class="ty ${esc(f.k)}">${f.k === 'PowerPoint' ? 'PPT' : esc(f.k)}</span><span>${esc(fl(f))}<small>${esc(f.k)} · ${f.kb} ${L('kb')}${docs ? '' : ' · 🔒 ' + L('prem')}</small></span></a></li>`).join('')}</ul>
      <p class="note">${L('files_fr')}</p>
      <h3 style="margin-top:26px">${L('program')}</h3>
      <ul>${cs(meta, 'items').map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    </aside>
  </div>`;
  document.querySelectorAll('.files a').forEach(a => a.addEventListener('click', async e => {
    e.preventDefault();
    if (!docs) { openBuy(meta); return; }
    // Téléchargement direct du fichier (même pour les PDF et Word, que certains navigateurs ouvrent au lieu de les enregistrer).
    toast(L('dl_wait'));
    const { data, error } = await sb.storage.from('cours').download(a.dataset.f);
    if (error || !data) { console.warn('download', a.dataset.f, error); toast(L('file_na')); return; }
    const u = URL.createObjectURL(data), x = document.createElement('a');
    x.href = u; x.download = a.dataset.f.split('/').pop(); document.body.appendChild(x); x.click(); x.remove();
    setTimeout(() => URL.revokeObjectURL(u), 60000);
  }));
  if (!docs) { document.getElementById('premBtn').onclick = () => openBuy(meta); resumePay(meta); }
}

// Comptes non premium : copie, impression et captures d'écran gênées pendant la lecture.
// C'est une dissuasion : aucun site web ne peut empêcher réellement une capture d'écran ou une photo de l'écran.
async function guardLesson(meta) {
  const doc = document.querySelector('.doc'); if (!doc || !meta.docs_paid || isAdmin) return;
  doc.classList.add('guard'); // verrouillé d'abord, ouvert si le compte est premium
  if (await hasDocs(meta)) { doc.classList.remove('guard'); return; }
  const mail = esc(user?.email || '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="340" height="190"><text x="10" y="150" transform="rotate(-24 10 150)" font-family="sans-serif" font-size="15" fill="#808080" fill-opacity=".28">${mail}</text></svg>`;
  doc.style.setProperty('--wm', `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27')}")`);
  doc.insertAdjacentHTML('beforebegin', `<p class="note guardnote">${L('prem_guard')} <button type="button" class="lnk" id="premLes">${L('prem_go')}</button></p>`);
  document.getElementById('premLes').onclick = () => openBuy(meta);
}
const guarded = () => document.querySelector('.doc.guard');
const veil = on => guarded()?.classList.toggle('flou', on);
['copy', 'cut', 'contextmenu', 'dragstart', 'selectstart'].forEach(ev => document.addEventListener(ev, e => {
  if (e.target instanceof Node && guarded()?.contains(e.target)) e.preventDefault();
}));
addEventListener('blur', () => veil(true));
addEventListener('focus', () => veil(false));
document.addEventListener('pointerdown', () => veil(false));
document.addEventListener('keydown', e => {
  if (!guarded()) return;
  const k = (e.key || '').toLowerCase();
  if ((e.ctrlKey || e.metaKey) && ['p', 's'].includes(k) && !e.shiftKey) { e.preventDefault(); toast(L('prem_guard')); }
  if (k === 'printscreen' || (e.metaKey && e.shiftKey)) veil(true);
});
document.addEventListener('keyup', e => {
  if (e.key !== 'PrintScreen' || !guarded()) return;
  navigator.clipboard?.writeText('').catch(() => {});
  veil(true); toast(L('prem_guard')); setTimeout(() => { if (document.hasFocus()) veil(false); }, 1500);
});

async function viewLesson(id, n) {
  const meta = catalogue.find(c => c.id === id);
  if (!(await hasAccess(meta))) { go(id); return; }
  const c = await course(id);
  const t = c.toc.find(x => x.n === n);
  if (!t) return go(id);
  const body = (c.content.find(x => x.n === n) || {}).html || '';
  const ds = doneSet(id);
  const prev = c.toc.find(x => x.n === n - 1), next = c.toc.find(x => x.n === n + 1);
  store.set('lsc-last', { c: id, n });
  document.title = tt(meta, t) + ' — ' + cs(meta, 'short');
  let s0 = '';
  const toc = c.toc.map(x => { const h = x.sec !== s0 ? `<div class="s">${esc(sec(s0 = x.sec))}</div>` : ''; return h + `<a href="#${id}-${x.n}" class="${x.n === n ? 'cur' : ''} ${ds.has(x.n) ? 'done' : ''}">${esc(tt(meta, x))}</a>`; }).join('');
  const fb = c._fallback;
  app.innerHTML = `<div class="in reader">
    <nav class="toc" aria-label="${L('toc')}"><h3><a href="#${id}" style="text-decoration:none">${esc(cs(meta, 'short'))}</a></h3>${toc}</nav>
    <article>
      <div class="mtoc"><label class="note" for="jump">${L('jump')}</label>
        <select id="jump">${c.toc.map(x => `<option value="${x.n}" ${x.n === n ? 'selected' : ''}>${ds.has(x.n) ? '✓ ' : ''}${esc(tt(meta, x))}</option>`).join('')}</select></div>
      <p class="crumb"><a href="#formations">${L('nav_courses')}</a> / <a href="#${id}">${esc(cs(meta, 'short'))}</a> / ${esc(sec(t.sec))}</p>
      <h1>${esc(tt(meta, t))}</h1>
      <div class="lmeta"><span>${L('lesson_of', { n, t: c.lessons })}</span><span>${L('min_read', { m: t.min })}</span>${ds.has(n) ? `<span style="color:var(--ok);font-weight:700">${L('done')}</span>` : ''}</div>
      ${fb ? `<p class="msg">${L('not_translated')}</p>` : ''}
      <div class="doc" ${fb ? 'lang="fr" dir="ltr"' : ''}>${body}</div>
      <div class="nav2">
        ${prev ? `<a class="btn ghost" href="#${id}-${prev.n}">${L('prev')}</a>` : ''}
        <span class="grow"></span>
        <button class="btn ${ds.has(n) ? 'ghost' : 'red'}" id="mark">${ds.has(n) ? L('unmark') : next ? L('finish_next') : L('finish_course')}</button>
      </div>
    </article>
  </div>`;
  guardLesson(meta);
  document.getElementById('jump').addEventListener('change', e => go(`${id}-${e.target.value}`));
  document.getElementById('mark').addEventListener('click', () => {
    if (ds.has(n)) { setDone(id, n, false); toast(L('t_unmarked')); viewLesson(id, n); return; }
    setDone(id, n, true);
    if (next) { toast(L('t_done')); go(`${id}-${next.n}`); }
    else { toast(L('t_bravo')); go(id); }
  });
  const cur = document.querySelector('.toc a.cur'); if (cur) cur.scrollIntoView({ block: 'center' });
}

// ---------- QCM noté et certificat ----------
// Les questions viennent de Supabase sans les réponses ; la correction et le certificat sont faits par le serveur.
const shuffle = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
async function viewQcm(meta) {
  // Premium terminé : seul un certificat déjà obtenu reste consultable
  if (!(await hasAccess(meta)) && !(user && sb && (await sb.rpc('qcm_sujet', { c: meta.id })).data?.certificat)) { go(meta.id); return; }
  const id = meta.id;
  document.title = L('q_title') + ' — ' + cs(meta, 'short');
  const page = html => { app.innerHTML = `<section class="band"><div class="in qcm">
    <p class="crumb"><a href="#formations">${L('nav_courses')}</a> / <a href="#${id}">${esc(cs(meta, 'short'))}</a> / ${L('q_title')}</p>${html}</div></section>`; };
  page(`<p class="loading">${L('loading')}</p>`);
  // Envoie d'abord les leçons cochées sur cet appareil : le serveur vérifie qu'elles sont toutes terminées.
  const { data: srv, error: ep } = await sb.from('progression').select('lecons').eq('cours', id).eq('user_id', user.id);
  if (!ep) {
    const all = [...new Set([...(srv?.[0]?.lecons || []), ...doneSet(id)])];
    if (all.length > (srv?.[0]?.lecons || []).length) await sb.from('progression').upsert({ user_id: user.id, cours: id, lecons: all, maj: new Date().toISOString() });
  }
  const { data: s, error } = await sb.rpc('qcm_sujet', { c: id });
  if (location.hash !== `#${id}-qcm`) return;
  const back = `<p><a class="btn ghost" href="#${id}">${L('q_back')}</a></p>`;
  if (!s && meta.docs_paid && navigator.onLine && !(await hasDocs(meta))) {
    page(`<h1>${L('q_title')}</h1><p class="msg">🔒 ${L('prem_q')}</p><p>${L('prem_text')}</p>
      <p class="acc-act"><button type="button" class="btn red" id="premBtn">${L('prem_go')}</button><a class="btn ghost" href="#${id}">${L('q_back')}</a></p>`);
    document.getElementById('premBtn').onclick = () => openBuy(meta); return;
  }
  if (error || !s) { page(`<h1>${L('q_title')}</h1><p class="msg">${L(navigator.onLine ? 'q_soon' : 'q_offline')}</p>${back}`); return; }
  if (s.certificat) { await showCert(meta, s.certificat, page); return; }
  const intro = `<h1>${L('q_title')}</h1><p class="sub">${L('q_rule', { m: s.note_min })}</p>`;
  if (s.faites < s.lecons) { page(`${intro}<p class="msg">${L('q_lessons', { n: s.faites, t: s.lecons })}</p>${back}`); return; }
  if (!s.questions) {
    const t = s.prochain_essai ? new Date(s.prochain_essai).toLocaleString(lang === 'ar' ? 'ar' : lang === 'en' ? 'en-GB' : 'fr-FR', { dateStyle: 'long', timeStyle: 'short' }) : '';
    page(`${intro}<p class="msg">${s.prochain_essai ? L('q_wait', { m: s.essais_max, d: t }) : L('q_soon')}</p>${back}`); return;
  }
  const qs = shuffle(s.questions);
  page(`${intro}
    <p class="note">${L('q_tries', { n: s.essais_restants })} ${L('q_name', { x: `<b>${esc(uname() || user.email)}</b>` })} <a href="#parametres">${L('q_name_edit')}</a></p>
    ${lang === 'fr' ? '' : `<p class="msg">${L('q_fr')}</p>`}
    <form id="qf" novalidate>${qs.map((q, i) => `<fieldset lang="fr" dir="ltr"><legend>${i + 1}. ${esc(q.question)}</legend>${shuffle(q.choix.map((x, k) => [x, k + 1])).map(([x, k]) => `<label><input type="radio" name="q${q.n}" value="${k}"><span>${esc(x)}</span></label>`).join('')}</fieldset>`).join('')}
      <p class="err" id="qerr" role="alert"></p>
      <button class="btn red" type="submit">${L('q_send')}</button></form>`);
  document.getElementById('qf').addEventListener('submit', async e => {
    e.preventDefault();
    const err = document.getElementById('qerr'), btn = e.target.querySelector('button[type=submit]'), fd = new FormData(e.target);
    const miss = qs.findIndex(q => !fd.get('q' + q.n));
    if (miss >= 0) { err.textContent = L('q_missing', { n: miss + 1 }); e.target.querySelectorAll('fieldset')[miss].scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    err.textContent = ''; btn.disabled = true;
    const { data: r, error: ko } = await sb.rpc('qcm_corriger', { c: id, r: Object.fromEntries(qs.map(q => [q.n, +fd.get('q' + q.n)])) });
    if (ko || !r) { btn.disabled = false; err.textContent = L('q_err'); return; }
    if (r.certificat) { toast(L('q_pass', { n: r.note })); await showCert(meta, r.certificat, page); }
    else page(`<h1>${L('q_score', { n: r.note })}</h1><p class="sub">${L('q_fail', { m: r.note_min })}</p>
      <h2>${L('q_review')}</h2><ul>${(r.revoir || []).map(n => meta.toc.find(t => t.n === n)).filter(Boolean).map(t => `<li><a href="#${id}-${t.n}">${esc(tt(meta, t))}</a></li>`).join('')}</ul>
      <p class="note">${L('q_tries', { n: r.essais_restants })}</p>
      <p class="acc-act">${r.essais_restants ? `<button type="button" class="btn red" id="again">${L('q_again')}</button>` : ''}<a class="btn ghost" href="#${id}">${L('q_back')}</a></p>`);
    document.getElementById('again')?.addEventListener('click', () => { viewQcm(meta); window.scrollTo(0, 0); });
    window.scrollTo(0, 0);
  });
}
// Bulle de rappel du certificat : à l'accueil et à l'ouverture de chaque formation, une fois par visite.
let bubbleTimer = null;
function certBubble(h) {
  clearTimeout(bubbleTimer); document.getElementById('bubble')?.remove();
  if (!user || !sb) return;
  const home = !h || h === 'accueil' || h === 'formations', last = store.get('lsc-last', null);
  const c = catalogue.find(x => x.id === (home ? last?.c || 'bases' : h.replace(/-\d+$/, '')));
  if (!c || (c.paid && !ACCESS[c.id]?.v) || store.get('lsc-cert', []).includes(user.id + c.id)) return;
  const key = 'lsc-bulle-' + (home ? 'accueil' : c.id);
  try { if (sessionStorage.getItem(key)) return; } catch (e) {}
  bubbleTimer = setTimeout(() => {
    try { sessionStorage.setItem(key, '1'); } catch (e) {}
    const left = c.lessons - doneSet(c.id).size;
    document.body.insertAdjacentHTML('beforeend', `<aside id="bubble" class="bubble" role="status"><button type="button" class="sh-x" aria-label="${L('close')}">×</button>
      <b>${L('b_title')}</b><p>${L('b_text', { x: esc(cs(c, 'short')) })}</p><p class="note">${left > 0 ? L('b_left', { n: left }) : L('b_ready')}${c.docs_paid && !DOCS[user.id + c.id]?.v && !isAdmin ? ' ' + L('prem_q') : ''}</p>
      <a class="btn red" href="#${c.id}-qcm">${L(left > 0 ? 'b_more' : 'q_open')}</a></aside>`);
    document.querySelector('#bubble .sh-x').onclick = () => document.getElementById('bubble').remove();
  }, 1500);
}
// Le certificat est toujours en français, quelle que soit la langue du site.
async function showCert(meta, c, page) {
  store.set('lsc-cert', [...new Set([...store.get('lsc-cert', []), user.id + meta.id])]); // plus de rappel pour cette formation
  const mods = meta.toc.filter(t => t.sec === 'Modules complémentaires').length, exo = meta.toc.filter(t => /^Exercice \d/.test(t.title)).length;
  const cv = await window.CERTIFICAT.dessiner({ nom: c.nom, cours: meta.title, programme: meta.items, note: c.note, numero: c.numero,
    detail: `${meta.lessons} leçons, dont ${mods} modules complémentaires et ${exo} exercices corrigés`,
    date: new Date(c.delivre_le).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) });
  if (location.hash !== `#${meta.id}-qcm`) return;
  page(`<h1>${L('q_bravo')}</h1><p class="sub">${L('q_got', { n: c.note })}</p><div id="cert"></div>
    <p class="acc-act"><button type="button" class="btn red" id="certDl">${L('q_dl')}</button><a class="btn ghost" href="#${meta.id}">${L('q_back')}</a></p>`);
  cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', `${L('q_cert')} ${c.numero}, ${c.nom}, ${c.note}/100`);
  document.getElementById('cert').append(cv);
  document.getElementById('certDl').onclick = async () => {
    const u = URL.createObjectURL(await window.CERTIFICAT.pdf(cv)), x = document.createElement('a');
    x.href = u; x.download = `Certificat_${c.numero}.pdf`; document.body.appendChild(x); x.click(); x.remove();
    setTimeout(() => URL.revokeObjectURL(u), 60000);
  };
}

// Nom affiché : saisi à l'inscription, ou fourni par Microsoft lors d'une connexion avec Outlook.
function uname() { const m = user?.user_metadata || {}; return m.nom || m.full_name || m.name || ''; }
// Le bouton Microsoft n'apparaît que si le fournisseur « Azure » est activé dans Supabase.
let msOn = null;
async function microsoftOn() {
  if (msOn !== null) return msOn;
  try { const r = await fetch(CFG.url + '/auth/v1/settings', { headers: { apikey: CFG.key } }); msOn = !!(await r.json()).external?.azure; } catch (e) { msOn = false; }
  return msOn;
}

function viewAuth(mode, msg) {
  document.title = L('acc_title') + ' — Logipro Académie';
  if (!sb) { app.innerHTML = `<p class="loading">${L('acc_off')}</p>`; return; }
  if (user && !recovering) {
    app.innerHTML = `<section class="auth"><div class="card"><h1>${L('acc_title')}</h1>
      <p>${L('logged_as')} <b>${esc(uname() || user.email)}</b><br><span class="note">${esc(user.email)}</span></p>
      <p class="acc-act"><a class="btn red" href="#formations">${L('see_courses')}</a><a class="btn ghost" href="#parametres">${L('settings')}</a>${supBtn()}
      <button class="btn ghost" id="out">${L('logout')}</button></p></div></section>`;
    document.getElementById('out').addEventListener('click', async () => { await sb.auth.signOut(); toast(L('t_logout')); go('accueil'); });
    return;
  }
  mode = recovering ? 'nouveau' : (mode || 'inscription');
  const T = { inscription: L('m_inscription'), connexion: L('m_connexion'), oubli: L('m_oubli'), nouveau: L('m_nouveau') };
  app.innerHTML = `<section class="auth"><div class="card">
    <h1>${T[mode]}</h1>
    ${blockedMsg && !msg ? `<p class="msg blk"><b>${L('blocked_h')}</b><br>${esc(blockedMsg)}</p>` : msg ? `<p class="msg">${esc(msg)}</p>` : `<p class="note">${L('auth_note')}</p>`}
    ${mode === 'inscription' || mode === 'connexion' ? `<div class="tabs"><button data-m="inscription" class="${mode === 'inscription' ? 'on' : ''}">${L('tab_new')}</button><button data-m="connexion" class="${mode === 'connexion' ? 'on' : ''}">${L('tab_have')}</button></div>` : ''}
    <form id="af" novalidate>
      ${mode === 'inscription' ? `<label>${L('f_name')}<input id="a-nom" autocomplete="name" required></label>` : ''}
      ${mode !== 'nouveau' ? `<label>${L('f_mail')}<input id="a-mail" type="email" autocomplete="email" required></label>` : ''}
      ${mode !== 'oubli' ? `<label for="a-pw">${L('f_pw')}</label><div class="pw"><input id="a-pw" type="password" autocomplete="${mode === 'connexion' ? 'current-password' : 'new-password'}" minlength="6" required><button type="button" class="eye" aria-label="${L('show_pw')}" aria-pressed="false">${EYE}</button></div>` : ''}
      <p class="err" id="aerr" role="alert"></p>
      <button class="btn red" type="submit">${mode === 'oubli' ? L('get_link') : T[mode]}</button>
    </form>
    ${mode === 'inscription' || mode === 'connexion' ? `<div class="ms" id="msBox" hidden><p class="or"><span>${L('or')}</span></p><button type="button" class="btn ms-btn" id="msBtn"><svg viewBox="0 0 21 21" width="20" height="20" aria-hidden="true"><path fill="#f25022" d="M1 1h9v9H1z"/><path fill="#7fba00" d="M11 1h9v9h-9z"/><path fill="#00a4ef" d="M1 11h9v9H1z"/><path fill="#ffb900" d="M11 11h9v9h-9z"/></svg>${L('ms_login')}</button></div>` : ''}
    ${mode === 'connexion' ? `<p><a href="#" id="forgot">${L('forgot')}</a></p>` : ''}
    ${mode === 'oubli' ? `<p><a href="#" data-m="connexion">${L('back_login')}</a></p>` : ''}
  </div></section>`;
  app.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); viewAuth(b.dataset.m); }));
  document.getElementById('forgot')?.addEventListener('click', e => { e.preventDefault(); viewAuth('oubli'); });
  const msBox = document.getElementById('msBox');
  if (msBox) microsoftOn().then(on => { msBox.hidden = !on; });
  document.getElementById('msBtn')?.addEventListener('click', async () => {
    const want = store.get('lsc-want', null);
    const { error } = await sb.auth.signInWithOAuth({ provider: 'azure', options: { scopes: 'email openid profile', redirectTo: location.origin + location.pathname + (want ? '#' + want : '') } });
    if (error) document.getElementById('aerr').textContent = frErr(error);
  });
  bindEyes(app);
  const err = document.getElementById('aerr');
  document.getElementById('af').addEventListener('submit', async e => {
    e.preventDefault(); err.textContent = '';
    const v = i => document.getElementById(i)?.value.trim() || '';
    const btn = e.target.querySelector('button'); btn.disabled = true;
    try {
      if (mode === 'inscription') {
        if (!v('a-nom')) throw new Error(L('e_name'));
        const { data, error } = await sb.auth.signUp({ email: v('a-mail'), password: v('a-pw'), options: { data: { nom: v('a-nom') }, emailRedirectTo: location.origin + location.pathname } });
        if (error) throw error;
        if (!data.session) { viewAuth('connexion', L('created_confirm')); return; }
        toast(L('welcome')); afterLogin();
      } else if (mode === 'connexion') {
        const { error } = await sb.auth.signInWithPassword({ email: v('a-mail'), password: v('a-pw') });
        if (error) throw error;
        toast(L('t_login')); afterLogin();
      } else if (mode === 'oubli') {
        const { error } = await sb.auth.resetPasswordForEmail(v('a-mail'), { redirectTo: location.origin + location.pathname });
        if (error) throw error;
        viewAuth('connexion', L('reset_sent'));
      } else {
        const { error } = await sb.auth.updateUser({ password: v('a-pw') });
        if (error) throw error;
        recovering = false; toast(L('pw_changed')); afterLogin();
      }
    } catch (x) { err.textContent = frErr(x); }
    finally { btn.disabled = false; }
  });
}
// ---------- support : l'élève écrit à l'administrateur, qui répond dans admin.html ----------
const SUJETS = ['paiement', 'cours', 'certificat', 'technique', 'autre'];
let supN = 0; // élève : réponses non lues ; administrateur : messages à traiter
const supDot = () => supN ? ` <em class="supn">${supN}</em>` : '';
const supBtn = () => `<a class="btn ghost" data-sup href="${isAdmin ? 'admin.html#messages' : '#support'}">${L(isAdmin ? 'sup_admin' : 'sup_h')}${supDot()}</a>`;
const supKey = k => 'lsc-sup-' + k + '-' + user.id;
async function supCheck() {
  if (!sb || !user) { supN = 0; return; }
  const uid = user.id;
  try {
    const q = () => sb.from('support_messages').select('id', { count: 'exact', head: true }), vu = store.get(supKey('vu'), '1970-01-01');
    let { count, error } = await (isAdmin ? q().is('traite_le', null) : q().eq('user_id', uid).or(`repondu_le.gt."${vu}",ia_le.gt."${vu}"`));
    if (error && !isAdmin) ({ count, error } = await q().eq('user_id', uid).gt('repondu_le', vu)); // 13_support_ia.sql pas encore exécuté
    if (error || user?.id !== uid) return;
    supN = count || 0;
  } catch (e) { return; }
  renderUser();
  document.querySelectorAll('[data-sup]').forEach(a => { a.outerHTML = supBtn(); });
  if (supN && !isAdmin && location.hash !== '#support') toast(L('sup_new'));
}
// Assistant IA (fonction Supabase « support-ia ») : allumé seulement si elle est déployée avec une clé
let iaOn = false;
async function supIa() {
  if (iaOn) return true; // « éteint » n'est pas retenu : l'administrateur peut l'allumer pendant que le site est ouvert
  try { const r = await fetch(CFG.url + '/functions/v1/support-ia', { headers: { apikey: CFG.key } }); iaOn = r.ok && (await r.json()).actif === true; } catch (e) { return false; }
  return iaOn;
}
let supMaj = null;
const iaWait = new Set(); // messages que l'IA est en train de lire
// Demande à l'IA de lire ces messages ; chaque réponse s'affiche dès qu'elle arrive
async function supAsk(ids) {
  const maj = () => { if (location.hash === '#support' && supMaj) return supMaj(); };
  if (!(await supIa())) { maj(); return; }
  ids = ids.filter(i => !iaWait.has(i)); ids.forEach(i => iaWait.add(i)); maj();
  for (const id of ids) {
    let ok = false;
    try { const { data, error } = await sb.functions.invoke('support-ia', { body: { id } }); if (error) console.warn('support-ia', error); ok = data?.repondu === true; } catch (x) { console.warn('support-ia', x); }
    iaWait.delete(id);
    if (ok) toast(L('sup_ia_ok'));
    if (location.hash === '#support') await maj(); else if (ok) supCheck();
  }
}
async function viewSupport() {
  document.title = L('sup_h') + ' — Logipro Académie';
  const d = store.get(supKey('texte'), {}); // brouillon gardé sur l'appareil jusqu'à l'envoi
  app.innerHTML = `<section class="auth settings"><div class="sets">
    <h1>${L('sup_h')}</h1>
    <p class="note stsub">${L('sup_sub')}</p>
    ${isAdmin ? `<div class="card"><p class="acc-act" style="margin:0">${supBtn()}</p></div>` : ''}
    <div class="card"><form id="supF" novalidate>
      <label for="supS">${L('sup_subj')}</label><select id="supS"><option value="">${L('sup_pick')}</option>${SUJETS.map(k => `<option value="${k}" ${d.s === k ? 'selected' : ''}>${L('sup_s')[k]}</option>`).join('')}</select>
      <label for="supM">${L('sup_msg')}</label><textarea id="supM" rows="6" maxlength="3000" placeholder="${L('sup_ph')}">${esc(d.m || '')}</textarea>
      <p class="err" id="supE" role="alert"></p>
      <button class="btn red" type="submit">${L('sup_send')}</button></form></div>
    <div class="card" id="supC" hidden><h2>${L('sup_mine')}</h2><ul class="supl" id="supL"></ul></div>
  </div></section>`;
  const f = document.getElementById('supF'), s = document.getElementById('supS'), m = document.getElementById('supM'), err = document.getElementById('supE');
  const draft = () => store.set(supKey('texte'), { s: s.value, m: m.value });
  s.addEventListener('change', draft); m.addEventListener('input', draft);
  const missing = e => /PGRST20\d|42P01|42883/.test(e.code || ''); // 12_support.sql pas encore exécuté
  f.addEventListener('submit', async e => {
    e.preventDefault(); err.textContent = '';
    if (!s.value) { err.textContent = L('sup_e_subj'); s.focus(); return; }
    if (!m.value.trim()) { err.textContent = L('sup_e_msg'); m.focus(); return; }
    const btn = f.querySelector('button'); btn.disabled = true;
    let error, id;
    try { ({ data: id, error } = await sb.rpc('support_envoyer', { s: s.value, m: m.value.trim() })); } catch (x) { error = x; }
    btn.disabled = false;
    if (error) { console.warn('support', error); err.textContent = L(/support_limite/.test(error.message) ? 'sup_e_max' : missing(error) ? 'sup_soon' : 'sup_e'); return; }
    f.reset(); s.value = ''; m.value = ''; store.set(supKey('texte'), {});
    toast(L('sup_sent'));
    if (id) supAsk([id]); else list();
  });
  const list = async () => {
    const { data, error } = await sb.from('support_messages').select('*').eq('user_id', user.id).order('id', { ascending: false }).limit(50);
    const ul = document.getElementById('supL'); if (!ul) return;
    if (error && missing(error)) { err.textContent = L('sup_soon'); return; }
    document.getElementById('supC').hidden = !error && !data.length;
    if (error) { ul.innerHTML = `<li class="note">${L('sup_load')}</li>`; return; }
    const day = x => new Date(x).toLocaleDateString(lang === 'ar' ? 'ar' : lang === 'en' ? 'en-GB' : 'fr-FR', { dateStyle: 'medium' });
    ul.innerHTML = data.map(x => `<li><p class="suph"><b>${L('sup_s')[x.sujet] || esc(x.sujet)}</b><span class="note">${day(x.cree_le)} · ${L(x.reponse ? 'sup_answered' : !x.traite_le ? (x.ia_essai_le && !iaWait.has(x.id) ? 'sup_ia_sent' : 'sup_wait') : x.ia_reponse ? 'sup_ia_st' : 'sup_done')}</span></p>
      <p class="supt" dir="auto">${esc(x.message)}</p>${iaWait.has(x.id) ? `<p class="note" role="status">${L('sup_ia_wait')}</p>` : ''}
      ${x.ia_reponse ? `<div class="msg ia"><b>${L('sup_ia_reply')}</b> <span class="note">${L('sup_ia_warn')}</span><p class="supt" dir="auto">${esc(x.ia_reponse)}</p>${x.reponse || x.transmis_le ? '' : `<button type="button" class="btn ghost" data-tr="${x.id}">${L('sup_ia_more')}</button>`}</div>` : ''}${x.reponse ? `<div class="msg"><b>${L('sup_reply')}</b> <span class="note">${day(x.repondu_le)}</span><p class="supt" dir="auto">${esc(x.reponse)}</p></div>` : ''}</li>`).join('');
    const vu = data.flatMap(x => [x.repondu_le, x.ia_le]).filter(Boolean).sort().pop();
    if (vu) store.set(supKey('vu'), vu);
    if (!isAdmin && supN) { supN = 0; renderUser(); }
    ul.querySelectorAll('[data-tr]').forEach(b => { b.onclick = async () => {
      b.disabled = true;
      const { error: e } = await sb.rpc('support_transmettre', { i: +b.dataset.tr });
      if (e) { console.warn('support_transmettre', e); b.disabled = false; toast(L('sup_load')); return; }
      toast(L('sup_ia_sent')); list();
    }; });
    return data;
  };
  supMaj = list; // la réponse de l'IA met à jour la page ouverte, même si l'élève en est sorti puis revenu
  const l = await list();
  // Messages jamais lus par l'IA (envoyés avant son allumage, ou page fermée trop tôt) : elle les lit maintenant
  const rest = (l || []).filter(x => x.ia_essai_le === null && !x.traite_le).slice(0, 3).map(x => x.id);
  if (rest.length) supAsk(rest);
}

// ---------- paramètres ----------
async function viewSettings() {
  document.title = L('settings') + ' — Logipro Académie';
  const th = store.get('lsc-theme', 'auto'), sz = store.get('lsc-size', 1);
  const seg = (name, opts, cur) => `<div class="seg" role="radiogroup" data-g="${name}">${opts.map(([v, t]) => `<button type="button" role="radio" data-v="${esc(String(v))}" aria-checked="${String(v) === String(cur)}">${t}</button>`).join('')}</div>`;
  const paid = catalogue.filter(c => c.paid);
  const prem = catalogue.filter(c => c.docs_paid);
  const [acc, dac] = user ? await Promise.all([paid, prem].map(l => Promise.all(l.map(hasDocs)))) : [[], []];
  const fin = user ? await premiumEnd() : null;
  const doneAll = catalogue.reduce((a, c) => a + doneSet(c.id).size, 0);
  const pwField = (id, lab) => `<label for="${id}">${lab}</label><div class="pw"><input id="${id}" type="password" autocomplete="new-password" minlength="6" required><button type="button" class="eye" aria-label="${L('show_pw')}" aria-pressed="false">${EYE}</button></div>`;
  app.innerHTML = `<section class="auth settings"><div class="sets">
    <h1>${L('settings')}</h1>
    <p class="note stsub">${L('st_sub')}</p>
    ${user ? `
    <div class="card"><h2>${L('st_profile')}</h2>
      <form id="stProf" novalidate>
        <label>${L('st_name')}<input id="st-nom" autocomplete="name" required value="${esc(uname())}"></label>
        <label>${L('st_mail')}<input value="${esc(user.email)}" readonly dir="ltr" class="ro"></label>
        <p class="note">${L('st_mail_note')}</p>
        <p class="err" id="errProf" role="alert"></p>
        <button class="btn red" type="submit">${L('st_save')}</button>
      </form></div>
    <div class="card"><h2>${L('st_security')}</h2>
      <form id="stPw" novalidate>
        ${pwField('st-pw1', L('st_pw_new'))}${pwField('st-pw2', L('st_pw_conf'))}
        <p class="err" id="errPw" role="alert"></p>
        <button class="btn red" type="submit">${L('st_pw_btn')}</button>
      </form></div>` : `<div class="card"><p>${L('st_guest')}</p><p class="acc-act"><a class="btn red" href="#connexion">${L('login')}</a><a class="btn ghost" href="#compte">${L('signup')}</a></p></div>`}
    <div class="card"><h2>${L('st_lang')}</h2><p class="note">${L('st_lang_sub')}</p>
      ${seg('lang', LANGS.map(l => [l, `<span lang="${l}">${window.I18N[l].name}</span>`]), lang)}</div>
    <div class="card"><h2>${L('st_display')}</h2>
      <h3>${L('st_theme')}</h3>${seg('theme', PREF_TH.map(t => [t, L('th_' + t)]), th)}
      <h3>${L('st_size')}</h3>${seg('size', PREF_SZ.map((v, i) => [v, L('sz_' + (i + 1))]), sz)}
      <div class="doc stprev"><p>${L('st_preview')}</p></div></div>
    ${user && paid.length ? `<div class="card"><h2>${L('st_courses')}</h2><ul class="stc">${paid.map((c, i) => `<li><span><b>${esc(cs(c, 'short'))}</b><small class="${acc[i] ? 'ok' : ''}">${L(acc[i] ? 'st_has' : 'st_not')}</small></span><a class="btn ${acc[i] ? 'red' : 'ghost'}" href="#${c.id}">${L(acc[i] ? 'st_open' : 'st_see')}</a></li>`).join('')}</ul></div>` : ''}
    ${user && prem.length ? `<div class="card"><h2>${L('st_prem')}</h2>
      <p>${isAdmin ? L('prem_admin') : fin ? L('prem_until', { d: `<b>${fin.toLocaleDateString(lang === 'ar' ? 'ar' : lang === 'en' ? 'en-GB' : 'fr-FR', { dateStyle: 'long' })}</b>`, n: Math.ceil((fin - Date.now()) / 864e5) }) : L('prem_off')}</p>
      ${!fin && !isAdmin && dac.some(Boolean) ? `<p class="note">${L('prem_perm', { x: esc(prem.filter((c, i) => dac[i]).map(c => cs(c, 'short')).join(', ')) })}</p>` : ''}
      <p class="note">${L('prem_text')}</p>
      ${isAdmin ? '' : `<p class="acc-act"><button type="button" class="btn red" id="premSet">${L(fin ? 'prem_renew' : 'prem_go')}</button></p>`}</div>` : ''}
    ${user ? `<div class="card"><h2>${L('st_progress')}</h2><p class="note">${L('st_prog_sub', { n: doneAll })}</p>
      <p class="acc-act" id="rstBox"><button type="button" class="btn ghost" id="rst" ${doneAll ? '' : 'disabled'}>${L('st_reset')}</button></p></div>
    ${isAdmin ? `<div class="card adm-c" id="admCard"><h2>${L('ad_h')}</h2><p class="note">${L('ad_sub')}</p>
      <input type="search" id="admQ" class="admq" placeholder="${L('ad_search')}" aria-label="${L('ad_search')}" autocomplete="off">
      <p class="note" id="admTot"></p><ul class="adml" id="admL"><li class="note">${L('loading')}</li></ul>
      <p><a href="admin.html">${L('ad_full')} →</a></p></div>` : ''}
    <div class="card"><h2>${L(isAdmin ? 'sup_admin' : 'sup_h')}</h2>${isAdmin ? '' : `<p class="note">${L('sup_sub')}</p>`}<p class="acc-act">${supBtn()}</p></div>
    <div class="card"><h2>${L('st_session')}</h2><p class="note">${L('logged_as')} <b>${esc(user.email)}</b></p><button type="button" class="btn ghost" id="out">${L('logout')}</button></div>` : ''}
  </div></section>`;
  const ps = document.getElementById('premSet'); if (ps) ps.onclick = () => openBuy(prem.find(c => c.id === store.get('lsc-last', null)?.c) || prem[0], fin);
  bindEyes(app);
  app.querySelectorAll('.seg').forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const v = b.dataset.v;
    if (g.dataset.g === 'lang') { if (v === lang) return; lang = v; applyLang(); renderUser(); viewSettings(); return; }
    if (g.dataset.g === 'theme') store.set('lsc-theme', v); else store.set('lsc-size', +v);
    applyPrefs();
    g.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === b));
  }));
  if (!user) return;
  const busy = async (form, errId, fn) => {
    const err = document.getElementById(errId), btn = form.querySelector('button[type=submit]');
    err.textContent = ''; btn.disabled = true;
    try { await fn(); } catch (x) { err.textContent = frErr(x); } finally { btn.disabled = false; }
  };
  document.getElementById('stProf').addEventListener('submit', e => { e.preventDefault(); busy(e.target, 'errProf', async () => {
    const nom = document.getElementById('st-nom').value.trim();
    if (!nom) throw new Error(L('e_name'));
    const { data, error } = await sb.auth.updateUser({ data: { nom } });
    if (error) throw error;
    if (data?.user) user = data.user;
    // Met aussi à jour la fiche vue par l'administrateur (sans effet si la règle n'est pas encore installée).
    sb.from('profils').update({ nom }).eq('id', user.id).then(() => {});
    renderUser(); toast(L('st_saved'));
  }); });
  document.getElementById('stPw').addEventListener('submit', e => { e.preventDefault(); busy(e.target, 'errPw', async () => {
    const a = document.getElementById('st-pw1').value, b = document.getElementById('st-pw2').value;
    if (a.length < 6) throw new Error(L('e_pw'));
    if (a !== b) throw new Error(L('st_pw_diff'));
    const { error } = await sb.auth.updateUser({ password: a });
    if (error) throw error;
    e.target.reset(); toast(L('pw_changed'));
  }); });
  const box = document.getElementById('rstBox');
  const rstBind = () => { const r = document.getElementById('rst'); if (r) r.onclick = () => {
    box.innerHTML = `<button type="button" class="btn red" id="rstOk">${L('st_reset_sure')}</button><button type="button" class="btn ghost" id="rstNo">${L('st_cancel')}</button>`;
    document.getElementById('rstNo').onclick = () => { box.innerHTML = `<button type="button" class="btn ghost" id="rst">${L('st_reset')}</button>`; rstBind(); };
    document.getElementById('rstOk').onclick = async () => {
      const p = progress();
      await Promise.all(Object.keys(p).map(c => sb.from('progression').upsert({ user_id: user.id, cours: c, lecons: [], maj: new Date().toISOString() })));
      store.set('lsc-progress', {}); store.set('lsc-last', null);
      toast(L('st_reset_done')); viewSettings();
    };
  }; };
  rstBind();
  if (isAdmin) adminAccounts();
  document.getElementById('out').addEventListener('click', async () => { await sb.auth.signOut(); toast(L('t_logout')); go('accueil'); });
}

// Liste des comptes pour l'administrateur, avec blocage / déblocage
async function adminAccounts() {
  const ul = document.getElementById('admL'), q = document.getElementById('admQ'), tot = document.getElementById('admTot');
  if (!ul) return;
  const [{ data: prof, error }, { data: prog }] = await Promise.all([
    sb.from('profils').select('id,nom,email,cree_le,bloque,motif').order('cree_le', { ascending: false }),
    sb.from('progression').select('user_id,lecons')]);
  if (error) {
    // Colonne « bloque » absente : le SQL des paramètres n'a pas encore été exécuté
    ul.innerHTML = `<li class="note">${L('ad_err')}</li>`; return;
  }
  const done = {}; (prog || []).forEach(r => { done[r.user_id] = (done[r.user_id] || 0) + (r.lecons || []).length; });
  const list = prof || [];
  let shown = 50;
  const loc = lang === 'ar' ? 'ar' : lang === 'en' ? 'en-GB' : 'fr-FR';
  const norm = x => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const row = p => `<li data-u="${esc(p.id)}" class="${p.bloque ? 'is-b' : ''}">
      <span class="who"><b>${esc(p.nom || '—')}</b>${p.id === user.id ? ` <em class="you">${L('ad_you')}</em>` : ''}<small dir="ltr">${esc(p.email || '')}</small>
        <small>${L('ad_since', { d: p.cree_le ? new Date(p.cree_le).toLocaleDateString(loc) : '—' })} · ${L('ad_lessons', { n: done[p.id] || 0 })}${p.bloque && p.motif ? ' · ' + esc(p.motif) : ''}</small></span>
      <span class="act"><span class="badge ${p.bloque ? 'b' : 'a'}">${L(p.bloque ? 'ad_blocked' : 'ad_active')}</span>
        ${p.id === user.id ? '' : `<button type="button" class="btn ${p.bloque ? 'ghost' : 'red'}" data-a="${p.bloque ? 'u' : 'b'}">${L(p.bloque ? 'ad_unblock' : 'ad_block')}</button>`}</span>
      <span class="ask"></span></li>`;
  const draw = () => {
    const v = norm(q.value.trim());
    const f = v ? list.filter(p => norm(p.nom + ' ' + p.email).includes(v)) : list;
    tot.textContent = L('ad_total', { n: list.length, b: list.filter(p => p.bloque).length });
    ul.innerHTML = f.length ? f.slice(0, shown).map(row).join('') + (f.length > shown ? `<li><button type="button" class="btn ghost" id="admMore">${L('ad_more')}</button></li>` : '') : `<li class="note">${L('ad_none')}</li>`;
  };
  q.addEventListener('input', () => { shown = 50; draw(); });
  const act = async (p, b, raison, btn) => {
    if (btn) btn.disabled = true;
    const { error: e } = await sb.rpc('admin_bloquer', { uid: p.id, b, raison: raison || null });
    if (e) { console.warn('admin_bloquer', e); toast(L('ad_err')); if (btn) btn.disabled = false; return; }
    p.bloque = b; p.motif = b ? (raison || null) : null;
    toast(L(b ? 'ad_done_b' : 'ad_done_u')); draw();
  };
  ul.addEventListener('click', e => {
    if (e.target.id === 'admMore') { shown += 50; draw(); return; }
    const li = e.target.closest('li[data-u]'); if (!li) return;
    const p = list.find(x => x.id === li.dataset.u); if (!p) return;
    const ask = li.querySelector('.ask');
    if (e.target.dataset.a === 'u') act(p, false, null, e.target);
    else if (e.target.dataset.a === 'b') {
      ask.innerHTML = `<input type="text" maxlength="200" placeholder="${L('ad_reason')}" aria-label="${L('ad_reason')}"><button type="button" class="btn red" data-a="ok">${L('ad_confirm')}</button><button type="button" class="btn ghost" data-a="no">${L('st_cancel')}</button>`;
      ask.querySelector('input').focus();
    }
    else if (e.target.dataset.a === 'ok') act(p, true, ask.querySelector('input').value.trim(), e.target);
    else if (e.target.dataset.a === 'no') ask.innerHTML = '';
  });
  draw();
}

function bindEyes(root) {
  root.querySelectorAll('.pw .eye').forEach(b => b.addEventListener('click', () => {
    const i = b.previousElementSibling, show = i.type === 'password';
    i.type = show ? 'text' : 'password';
    b.innerHTML = show ? EYE_OFF : EYE;
    b.setAttribute('aria-pressed', show); b.setAttribute('aria-label', show ? L('hide_pw') : L('show_pw'));
    i.focus();
  }));
}
function frErr(x) {
  const m = (x && x.message) || String(x);
  if (/Invalid login/i.test(m)) return L('e_login');
  if (/already registered|already exists/i.test(m)) return L('e_exists');
  if (/Password should be|at least 6/i.test(m)) return L('e_pw');
  if (/valid email|invalid format|Unable to validate email/i.test(m)) return L('e_mail');
  if (/Email not confirmed/i.test(m)) return L('e_confirm');
  if (/rate limit|too many/i.test(m)) return L('e_rate');
  return m;
}
async function afterLogin() {
  if (await checkStatus()) { go('connexion'); return; }
  blockedMsg = '';
  await pullProgress(); supCheck();
  const want = store.get('lsc-want', null); store.set('lsc-want', null);
  go(want || 'formations');
}
function renderUser() {
  const a = document.getElementById('acct'); if (!a) return;
  a.innerHTML = user ? `<a class="btn pill or" href="#compte">${esc((uname() || L('my_account')).split(' ')[0])}${supDot()}</a>`
    : `<a class="btn pill wh" href="#connexion">${L('login')}</a><a class="btn pill or" href="#compte">${L('signup')}</a>`;
}

function go(h) { if (location.hash === '#' + h) route(); else location.hash = h; }

async function route() {
  clearTimeout(bubbleTimer); document.getElementById('bubble')?.remove();
  const h = decodeURIComponent(location.hash.slice(1));
  try {
    if (!catalogue.length) catalogue = await getJSON('data/catalogue.json');
    const m = h.match(/^([a-z]+)-(\d+)$/);
    const mq = h.match(/^([a-z]+)-qcm$/), qc = mq && catalogue.find(c => c.id === mq[1]);
    const prot = qc || (m && catalogue.some(c => c.id === m[1])) || catalogue.some(c => c.id === h);
    if ((h === 'en-cours' || h === 'terminees') && !user) { store.set('lsc-want', h); viewAuth('connexion'); window.scrollTo(0, 0); return; }
    if (h === 'parametres') { await viewSettings(); window.scrollTo(0, 0); return; }
    if (h === 'support') { if (user) await viewSupport(); else { store.set('lsc-want', h); viewAuth('connexion'); } window.scrollTo(0, 0); return; }
    if (h === 'connexion' && !user) { viewAuth('connexion'); window.scrollTo(0, 0); return; }
    if (h === 'compte' || h === 'connexion' || recovering) { viewAuth(); window.scrollTo(0, 0); return; }
    if ((h === 'en-cours' || h === 'terminees') && user) { viewList(h); window.scrollTo(0, 0); return; }
    if (prot && !user) { store.set('lsc-want', h); viewAuth('inscription'); window.scrollTo(0, 0); return; }
    if (qc) { await viewQcm(qc); window.scrollTo(0, 0); return; }
    if (m && catalogue.some(c => c.id === m[1])) { await viewLesson(m[1], +m[2]); window.scrollTo(0, 0); certBubble(h); }
    else if (catalogue.some(c => c.id === h)) { await viewCourse(h); window.scrollTo(0, 0); certBubble(h); }
    else {
      viewHome(); certBubble(h);
      if (h === 'formations' || h === 'installer') document.getElementById(h)?.scrollIntoView();
      else window.scrollTo(0, 0);
    }
  } catch (e) {
    app.innerHTML = `<p class="loading">${L('e_load', { x: esc(e.message) })}</p>`;
  }
}


// ---------- partage ----------
const SH = {
  wa: ['WhatsApp', '#25D366', '<path fill="#fff" d="M12 3.5a8.4 8.4 0 0 0-7.3 12.6L3.5 20.5l4.5-1.2A8.4 8.4 0 1 0 12 3.5zm4.9 11.9c-.2.6-1.2 1.1-1.7 1.2-.4 0-1 .1-3.2-.8-2.7-1.1-4.4-3.9-4.5-4.1-.1-.2-1.1-1.4-1.1-2.7s.7-1.9.9-2.2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.4z"/>', u => `https://wa.me/?text=${encodeURIComponent(L('share_text') + ' ' + u)}`],
  fb: ['Facebook', '#1877F2', '<path fill="#fff" d="M13.5 21v-7.5H16l.4-3H13.5V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H8v3h2.5V21z"/>', u => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(u)}`],
  li: ['LinkedIn', '#0A66C2', '<path fill="#fff" d="M6.9 8.8H4.1V20h2.8zM5.5 4a1.6 1.6 0 1 0 0 3.3 1.6 1.6 0 0 0 0-3.3zM20 13.6c0-3-1.6-4.9-4.2-4.9-1.4 0-2.3.8-2.7 1.4V8.8h-2.8V20h2.8v-5.9c0-1.5.6-2.6 2-2.6s1.9 1 1.9 2.6V20H20z"/>', u => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(u)}`],
  tg: ['Telegram', '#229ED9', '<path fill="#fff" d="M20.2 4.6 3.6 11c-1.1.4-1.1 1.1-.2 1.4l4.3 1.3 1.6 5c.2.6.4.8.9.8.4 0 .6-.2.9-.4l2.1-2 4.3 3.2c.8.4 1.4.2 1.6-.7l2.9-13.6c.3-1.2-.5-1.7-1.8-1.4zM9.6 14l8.2-7.4c.4-.3-.1-.5-.6-.2l-9.6 6.1z"/>', u => `https://t.me/share/url?url=${encodeURIComponent(u)}&text=${encodeURIComponent(L('share_text'))}`],
  x: ['X', '#141414', '<path fill="#fff" d="M17.5 3.5h3l-6.6 7.5 7.8 9.5h-6.1l-4.8-5.9-5.5 5.9h-3l7.1-7.9L1.8 3.5H8l4.3 5.3zm-1 15.2h1.7L7.6 5.2H5.8z"/>', u => `https://x.com/intent/post?text=${encodeURIComponent(L('share_text'))}&url=${encodeURIComponent(u)}`],
  em: [null, '#5d5752', '<path fill="none" stroke="#fff" stroke-width="2" d="M3.5 6.5h17v11h-17zM3.5 7l8.5 6.5L20.5 7"/>', u => `mailto:?subject=${encodeURIComponent('Logipro Académie')}&body=${encodeURIComponent(L('share_text') + '\n\n' + u)}`]
};
function shareUrl() { return location.origin + location.pathname.replace(/index\.html$/, ''); }
function openShare() {
  const u = shareUrl();
  let d = document.getElementById('shareDlg');
  if (!d) { d = document.createElement('dialog'); d.id = 'shareDlg'; d.className = 'share'; document.body.appendChild(d);
    d.addEventListener('click', e => { if (e.target === d) d.close(); }); }
  d.innerHTML = `<div class="sh-in">
    <button type="button" class="sh-x" aria-label="${L('close')}">×</button>
    <h2>${L('share_h')}</h2><p>${L('share_sub')}</p>
    <div class="sh-grid">${Object.values(SH).map(([n, c, ic, f]) => `<a href="${esc(f(u))}" target="_blank" rel="noopener"><span style="background:${c}"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">${ic}</svg></span>${n || L('email')}</a>`).join('')}</div>
    <div class="sh-link"><input readonly value="${esc(u)}" aria-label="URL"><button type="button" class="btn red" id="shCopy">${L('copy_link')}</button></div>
    ${navigator.share ? `<button type="button" class="btn sh-more" id="shMore">${L('more_opts')}</button>` : ''}
  </div>`;
  d.querySelector('.sh-x').onclick = () => d.close();
  d.querySelector('#shCopy').onclick = async () => {
    const inp = d.querySelector('.sh-link input');
    try { await navigator.clipboard.writeText(u); } catch (e) { inp.select(); document.execCommand('copy'); }
    toast(L('copied'));
  };
  const m = d.querySelector('#shMore');
  if (m) m.onclick = () => navigator.share({ title: 'Logipro Académie', text: L('share_text'), url: u }).catch(() => {});
  d.showModal();
}

function renderInstall() {
  const el = document.getElementById('instbtn'); if (!el) return;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (standalone) { el.innerHTML = `<b>${L('installed')}</b>`; return; }
  if (installEvt) {
    el.innerHTML = `<button class="btn red" id="inst">${L('install_btn')}</button>`;
    document.getElementById('inst').addEventListener('click', async () => {
      installEvt.prompt(); const r = await installEvt.userChoice; installEvt = null;
      if (r.outcome === 'accepted') toast(L('app_installed')); renderInstall();
    });
  } else el.innerHTML = '';
}

applyPrefs();
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; renderInstall(); });
addEventListener('hashchange', route);
(async () => {
  if (sb) {
    const { data } = await sb.auth.getSession();
    user = data.session?.user || null;
    sb.auth.onAuthStateChange((ev, sess) => {
      const was = user; user = sess?.user || null; if (!user) supN = 0; renderUser();
      for (const k in ACCESS) delete ACCESS[k];
      if (ev === 'PASSWORD_RECOVERY') { recovering = true; viewAuth(); }
      else if (!!was !== !!user && ev === 'SIGNED_OUT') route();
    });
    if (user && await checkStatus()) location.hash = 'connexion';
    if (user) pullProgress();
  }
  await Promise.race([loadPrices(), new Promise(r => setTimeout(r, 1500))]);
  applyLang();
  document.addEventListener('click', e => { if (e.target.closest('#shareBtn,[data-share]')) openShare(); });
  document.querySelectorAll('.langs button').forEach(b => b.addEventListener('click', () => { lang = b.dataset.l; applyLang(); renderUser(); route(); }));
  renderUser();
  // Retour de la page de paiement (PayDunya revient sur l'accueil avec ?token=…) : on retourne sur la formation achetée.
  const pend = store.get('lsc-pay', null);
  if (/[?&]token=/.test(location.search)) history.replaceState(null, '', location.pathname + location.hash);
  if (pend && Date.now() - pend.t < 30 * 60e3 && (!location.hash || location.hash === '#' || location.hash === '#accueil')) { payTick(); location.hash = pend.c; return; }
  route(); payTick(); supCheck();
})();

if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') {
  const hadSW = !!navigator.serviceWorker?.controller;
  // Mise à jour automatique pour tous (site et application installée) : on cherche une nouvelle version
  // au démarrage, chaque fois que l'élève revient sur l'appli, et toutes les 30 minutes.
  navigator.serviceWorker?.register('sw.js', { updateViaCache: 'none' }).then(r => {
    r.update();
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') r.update().catch(() => {}); });
    setInterval(() => r.update().catch(() => {}), 30 * 60e3);
  }).catch(() => {});
  // Nouvelle version installée : on recharge la page pour l'afficher. La session et la progression sont conservées.
  // Pas pendant un QCM ni pendant une saisie : on attend le prochain changement de page ou que l'appli passe en arrière-plan.
  let reloaded = false, pending = false;
  const busy = () => /-qcm$/.test(location.hash) || ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName) || !!document.querySelector('dialog[open]');
  const doReload = () => { if (pending && !reloaded) { reloaded = true; location.reload(); } };
  navigator.serviceWorker?.addEventListener('controllerchange', () => {
    if (!hadSW) return;
    pending = true;
    if (!busy()) doReload();
  });
  addEventListener('hashchange', () => { if (pending && !/-qcm$/.test(location.hash)) doReload(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && !/-qcm$/.test(location.hash)) doReload(); });
}
}
