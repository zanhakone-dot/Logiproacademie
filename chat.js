// Conversation du support : bulles partagées par le site (app.js) et la page administrateur (admin.html)
window.CHAT = {
  // Une ligne de la base peut porter jusqu'à trois messages : celui de l'élève (ou de l'administrateur), la réponse de l'IA, la réponse de l'administrateur
  messages(rows) {
    return rows.flatMap(r => [
      { qui: r.de_admin ? 'admin' : 'eleve', t: r.cree_le, txt: r.message, r },
      r.ia_reponse && { qui: 'ia', t: r.ia_le, txt: r.ia_reponse, r },
      r.reponse && { qui: 'admin', t: r.repondu_le, txt: r.reponse, r }
    ].filter(Boolean)).sort((a, b) => new Date(a.t) - new Date(b.t));
  },
  jour(t, loc) {
    const d = new Date(t), n = Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5);
    return n > -2 ? new Intl.RelativeTimeFormat(loc, { numeric: 'auto' }).format(n, 'day') : d.toLocaleDateString(loc, { day: 'numeric', month: 'long', year: 'numeric' });
  },
  heure: (t, loc) => new Date(t).toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' }),
  // moi(m) : bulle à droite ? · nom(m) : auteur affiché · suite(m) : HTML ajouté sous la bulle
  html(msgs, { esc, loc, moi, nom, suite = () => '' }) {
    let j = '';
    return msgs.map(m => {
      const d = this.jour(m.t, loc), sep = d !== j ? `<p class="cday"><span>${esc(j = d)}</span></p>` : '', n = nom(m);
      return `${sep}<div class="cb ${moi(m) ? 'me' : 'ot'}">${n ? `<b class="cn ${m.qui}">${esc(n)}</b>` : ''}<span class="supt" dir="auto">${esc(m.txt)}</span><time datetime="${esc(m.t)}">${this.heure(m.t, loc)}</time></div>${suite(m)}`;
    }).join('');
  },
  // Remplace le contenu seulement s'il a changé, et reste en bas si on y était
  poser(box, html) {
    if (box._h === html) return;
    const bas = !box._h || box.scrollHeight - box.scrollTop - box.clientHeight < 80;
    box.innerHTML = box._h = html;
    if (bas) box.scrollTop = box.scrollHeight;
  },
  // Zone de saisie : grandit avec le texte ; Entrée envoie sur ordinateur, Maj + Entrée va à la ligne
  saisie(t, form) {
    const h = () => { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight + 2, 140) + 'px'; };
    t.addEventListener('input', h); h();
    t.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) { e.preventDefault(); form.requestSubmit(); } });
    return h;
  },
  ENVOI: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M3 20.5 21.5 12 3 3.5v6.6l12 1.9-12 1.9z"/></svg>'
};
