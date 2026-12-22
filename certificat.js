// Certificat de fin de formation et d'encouragement : dessin A4 paysage et fichier PDF, sans bibliothèque.
window.CERTIFICAT = (() => {
  const W = 2970, H = 2100, INK = '#141414', OR = '#e8641b', MU = '#5d5752', LI = '#d6d0c9';
  const FONT = 'Archivo, "Noto Kufi Arabic", Arial, sans-serif';
  const image = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });

  // d : { nom, cours, detail, programme[], note, numero, date }
  async function dessiner(d) {
    await Promise.all([400, 600, 800].map(w => document.fonts.load(`${w} 60px Archivo`, 'Aé'))).catch(() => {});
    await document.fonts.load('800 60px "Noto Kufi Arabic"', d.nom).catch(() => {});
    const logo = await image('icons/icon-512.png').catch(() => null);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    // Réduit la taille du texte s'il dépasse la largeur disponible.
    const txt = (s, x, y, size, weight, color, max = 1830) => {
      do { g.font = `${weight} ${size}px ${FONT}`; } while (g.measureText(s).width > max && (size -= 2) > 20);
      g.fillStyle = color; g.fillText(s, x, y);
    };
    rect(0, 0, W, H, '#fff'); rect(0, 0, 740, H, INK); rect(740, 0, 30, H, OR);
    rect(150, 200, 440, 440, '#fff'); if (logo) g.drawImage(logo, 170, 220, 400, 400);
    txt('Logipro Académie', 150, 760, 56, 800, '#fff', 520);
    txt('Formations en logistique', 150, 825, 35, 400, LI, 520); txt('et supply chain', 150, 872, 35, 400, LI, 520);
    txt('Note obtenue au QCM', 150, 1420, 35, 400, LI, 520); txt(`${d.note} / 100`, 150, 1512, 88, 800, '#fff', 520);
    txt('Certificat n°', 150, 1640, 35, 400, LI, 520); txt(d.numero, 150, 1690, 42, 600, '#fff', 520);
    txt('Délivré le', 150, 1790, 35, 400, LI, 520); txt(d.date, 150, 1840, 42, 600, '#fff', 520);
    const X = 940;
    txt('Certificat', X, 335, 168, 800, INK);
    txt('de fin de formation et d’encouragement', X, 440, 78, 800, OR);
    txt('Décerné à', X, 640, 44, 400, MU);
    txt(d.nom, X, 775, 122, 800, INK); rect(X, 830, 1830, 5, INK);
    txt('qui a suivi et réussi la formation en ligne', X, 930, 44, 400, MU);
    txt(d.cours, X, 1015, 68, 800, INK); txt(d.detail, X, 1080, 40, 400, MU);
    txt('Programme étudié', X, 1210, 42, 800, INK);
    d.programme.slice(0, 7).forEach((p, i) => txt(p, X, 1272 + i * 58, 40, 400, INK));
    txt('Avec les félicitations et les encouragements de Logipro Académie.', X, 1790, 46, 600, INK);
    txt('Ce certificat atteste le suivi de la formation et la réussite au QCM. Il ne constitue ni un diplôme ni un titre reconnu par l’État.', X, 1900, 32, 400, MU);
    return cv;
  }

  // PDF d'une page contenant l'image du certificat.
  async function pdf(cv) {
    const jpg = new Uint8Array(await (await new Promise(r => cv.toBlob(r, 'image/jpeg', .93))).arrayBuffer());
    const enc = new TextEncoder(), parts = [], off = []; let n = 0;
    const add = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); n += b.length; };
    const obj = (i, ...x) => { off[i] = n; add(`${i} 0 obj\n`); x.forEach(add); add('\nendobj\n'); };
    const page = 'q 841.89 0 0 595.28 0 0 cm /I Do Q';
    add('%PDF-1.4\n');
    obj(1, '<</Type/Catalog/Pages 2 0 R>>');
    obj(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>');
    obj(3, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 841.89 595.28]/Resources<</XObject<</I 5 0 R>>>>/Contents 4 0 R>>');
    obj(4, `<</Length ${page.length}>>stream\n${page}\nendstream`);
    obj(5, `<</Type/XObject/Subtype/Image/Width ${cv.width}/Height ${cv.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>stream\n`, jpg, '\nendstream');
    const x = n;
    add(`xref\n0 6\n0000000000 65535 f \n${off.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
    return new Blob(parts, { type: 'application/pdf' });
  }
  return { dessiner, pdf };
})();
