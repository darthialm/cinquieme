'use strict';
/* =========================================================
   Contrôles sur papier, évalués par compétences (repris du site de 6e)
   - le professeur coche des compétences (= types d'exercices du site) et colle sa liste d'élèves ;
   - le site imprime une feuille par élève (bande prénom à détacher + code anonyme + QR), un corrigé,
     et un fichier texte pour la correction assistée par l'IA ;
   - après correction, il colle les niveaux (TB, MS, MF, MI) et imprime des étiquettes QR ;
   - le QR ouvre la page « Mon contrôle » (#/r/…) : bilan, corrigé de SON sujet, exercices pour s'entraîner.
   Rien n'est stocké sur un serveur : le sujet est recréé à partir d'une « graine ».
   ========================================================= */
const CTL_STORE = 'revisions5e-controles', CTL_AMEN = 'revisions5e-amenages', CTL_CLASSES = 'revisions5e-classes';
/* Classes de 5e proposées d'office dans « Classe » (la première est déjà remplie) */
const CTL_CLASSES_DEF = ['5e Judo'];
const B32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const LEVELS = ['TB', 'MS', 'MF', 'MI'];
const LEVEL_TXT = { TB: 'Très bonne maîtrise', MS: 'Maîtrise satisfaisante', MF: 'Maîtrise fragile', MI: 'Maîtrise insuffisante' };
const LV1 = { TB: 'T', MS: 'S', MF: 'F', MI: 'I' }, LV1R = { T: 'TB', S: 'MS', F: 'MF', I: 'MI' };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const normName = (s) => String(s).trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]/g, '');
const ROSTER_KEY = (c) => 'revisions5e-liste-' + normName(c || 'sans');
const siteURL = () => location.href.split('#')[0].replace(/[^/]*$/, '');

/* ---------- Hasard reproductible ---------- */
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hash32(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function withSeed(seed, fn) { const orig = Math.random; Math.random = mulberry32(seed); try { return fn(); } finally { Math.random = orig; } }

/* ---------- Durée : temps estimé par question (minutes, sur papier ; à ajuster après quelques contrôles) ---------- */
const CTL_T = {
  'p-situation': 1.5, 'p-reconnaitre': 2.5, 'p-coef': 1.5, 'p-completer': 2.5, 'p-probleme': 3, 'p-pct-appliquer': 2, 'p-pct-calculer': 2, 'p-solde': 2, 'p-echelle-app': 2, 'p-echelle-calc': 2.5, 'p-vitesse': 3, 'p-duree': 2,
  'a-180': 2, 'a-rect': 1.5, 'a-iso': 2, 'a-nature': 2, 'a-vocab': 1.5, 'a-par-calc': 2.5, 'a-prouver': 2,
  'f-meme': 1.5, 'f-couple': 2, 'f-comparer': 1.5, 'f-encadrer': 2, 'f-add-meme': 1.5, 'f-add-1': 2, 'f-add-2': 3, 'f-probleme': 3,
  'd-euclid': 3, 'd-egalite': 1.5, 'd-decimal': 2.5, 'd-vocab': 1.5, 'd-multiples': 2, 'd-diviseurs': 3, 'd-criteres': 1.5, 'd-critere-nb': 2, 'd-premier': 2,
};
const ctlT = (k) => GENS[k]?.t ?? CTL_T[k] ?? 2;
/* Cadre quadrillé « calculs / justification » sous la question (tall : grand cadre, pour les problèmes).
   Pas de cadre pour les questions de vocabulaire (QCM sans calcul). */
const CTL_WORK_TALL = new Set(['p-probleme', 'p-vitesse', 'f-probleme', 'f-add-2', 'd-euclid', 'd-decimal', 'd-diviseurs', 'a-prouver']);
const CTL_NO_WORK = new Set(['a-vocab', 'd-vocab', 'd-egalite']);
const workFrame = (k) => (GENS[k]?.papier ? '<div class="work redac"><span>Justification (On sait que… Or… Donc…) :</span></div>' : CTL_NO_WORK.has(k) ? '' : `<div class="work${CTL_WORK_TALL.has(k) ? ' tall' : ''}"><span>Calculs, justification :</span></div>`);

/** Une question « papier » d'un type d'exercice (sans l'étiquette du type, que la feuille affiche déjà) */
function mkQ(k, m = null) { // m (rang de la question) : seulement pour une copie papier, qui peut avoir sa propre version rédigée
  const saved = CONSTRUCT_MODE; CONSTRUCT_MODE = '';
  try { const o = m !== null && GENS[k].papier ? GENS[k].papier(m) : GENS[k].f(); o.q = o.q.replace(/<p class="tag">.*?<\/p>/, '').replace(/\[\[(.+?)\|(.+?)\]\]/g, (m, a, b) => F(a, b)); return o; } finally { CONSTRUCT_MODE = saved; }
}
const isBoard = (k) => { try { return /class="board"/.test(GENS[k].f().q); } catch (e) { return true; } };

/** Plan d'un contrôle : n = nombre de questions par compétence ; a = plan de la version aménagée (sinon : une de moins) */
function ctlPlan(c) {
  if (Array.isArray(c.n)) return { n: c.n.map(Number), a: Array.isArray(c.a) ? c.a.map(Number) : null };
  return { n: c.k.map(() => Number(c.q) || 3), a: null };
}
function ctlVer(plan, keys, ver) { return { n: plan.n.map((x, i) => (ver !== 'a' ? x : plan.a ? plan.a[i] : Math.max(1, x - 1))) }; }
const ctlMinutes = (keys, p) => keys.reduce((s, k, i) => s + ctlT(k) * p.n[i], 0);
const planStr = (p) => p.n.map((x, i) => x + (p.a ? 'a' + p.a[i] : '')).join('-');
const planParse = (str) => {
  const parts = String(str || '').split('-').map((t) => t.match(/^(\d)(?:h(\d))?(?:a(\d))?$/));
  if (!parts.every(Boolean)) return null;
  return { n: parts.map((m) => Number(m[1])), a: parts.every((m) => m[3]) ? parts.map((m) => Number(m[3])) : null };
};
/** Les questions d'une copie : toujours les mêmes pour le même contrôle et le même numéro d'élève. */
function ctlQuestions(id, n, ver, keys, plan, salt = 0) {
  const p = ctlVer(plan, keys, ver);
  return keys.flatMap((k, ci) => (GENS[k] ? Array.from({ length: p.n[ci] }, (_, m) => ({
    k, ci, m, hard: false, o: withSeed(hash32(`${id}#${n}#${ci}#${m}${salt ? '#' + salt : ''}`), () => mkQ(k, m)),
  })) : []));
}
const ctlSalt = (c, n) => Number(c.r?.[n]) || 0;
const ctlCode = (id, n) => `${id}-${String(n).padStart(2, '0')}`;
const newCtlId = () => { let s = ''; for (let i = 0; i < 3; i++) s += B32[Math.floor(Math.random() * 32)]; return s; };
/** Niveau proposé à partir des réponses justes (1) / fausses (0) */
function levelFromBits(bits) {
  const n = bits.length, g = [...bits].filter((b) => b === '1').length;
  if (!n) return '';
  if (g === n) return 'TB';
  const r = g / n;
  return r >= 2 / 3 - 1e-9 ? 'MS' : r >= 1 / 3 - 1e-9 && g > 0 ? 'MF' : 'MI';
}

/* ---------- Mise en forme « papier » d'une question ---------- */
function paperHTML(html) {
  const d = document.createElement('div'); d.innerHTML = html;
  d.querySelectorAll('span.blank').forEach((b) => { if (b.textContent.trim() === '?') b.className = 'qmark'; }); // chiffre caché de l'énoncé
  d.querySelectorAll('input.ans').forEach((i) => { const sp = document.createElement('span'); sp.className = 'blank'; sp.textContent = ' '; i.replaceWith(sp); });
  d.querySelectorAll('input[type=radio], input[type=checkbox]').forEach((i) => { const sp = document.createElement('span'); sp.className = 'box'; sp.textContent = '☐'; i.replaceWith(sp); });
  d.querySelectorAll('button').forEach((b) => { const sp = document.createElement('span'); sp.className = b.className + ' as-text'; sp.textContent = b.textContent; b.replaceWith(sp); });
  d.querySelectorAll('a').forEach((a) => a.replaceWith(document.createTextNode(a.textContent)));
  d.querySelectorAll('.choices').forEach((ch) => {
    const t = [...ch.querySelectorAll('.choice')].map((c) => c.textContent.trim());
    if (t.some((x) => x.length > 24)) ch.classList.add('long');
    else if (!ch.querySelector('svg') && t.every((x) => x.length <= 8)) ch.classList.add('short');
  });
  // une ligne qui ne contient qu'une case remonte à la fin de la consigne : gain de place
  d.querySelectorAll('p').forEach((pp) => {
    const prev = pp.previousElementSibling;
    if (!prev || prev.tagName !== 'P' || pp.classList.contains('nombre') || !pp.querySelector('.blank') || pp.querySelector('svg, img, table, .frac') || pp.textContent.trim().length > 16) return;
    prev.append(' ', ...pp.childNodes); pp.remove();
  });
  // sur papier, on ne « saisit » rien et on ne « clique » pas
  return d.innerHTML.replace(/Écris ta réponse sous la forme 3\/8\./g, 'Écris ta réponse sous la forme d\'une fraction.')
    .replace(/ ?\(exemple( de saisie)? : [^)]*\)/g, '')
    .replace(/clique sur la bonne graduation/g, 'marque la bonne graduation d\'une croix')
    .replace(/Clique sur l'opération/g, 'Entoure l\'opération');
}
/** Enlève les figures d'une correction (corrigé imprimé compact) : le texte suffit */
function noFigs(html) {
  const d = document.createElement('div'); d.innerHTML = String(html || '');
  d.querySelectorAll('table, .pfig').forEach((e) => e.remove());
  return d.innerHTML;
}
/** Texte brut d'un morceau de HTML (fichier pour la correction assistée) */
function plain(html, strip = false) {
  const d = document.createElement('div'); d.innerHTML = String(html || '');
  d.querySelectorAll('.frac').forEach((f) => { const [a, b] = f.children; if (a && b) f.textContent = ` ${a.textContent}/${b.textContent} `; });
  d.querySelectorAll(strip ? 'svg, table, .pfig' : 'svg').forEach((e) => e.remove());
  d.querySelectorAll('td, th').forEach((e) => e.append(' | '));
  d.querySelectorAll('p, div, li, label, tr, br, h3, h4').forEach((e) => e.after(' '));
  return d.textContent.replace(/\s+/g, ' ').replace(/ ([.,;)])(?=\s|$)/g, '$1').trim();
}
function ctlWork() {
  let w = document.getElementById('ctl-work');
  if (!w) { w = document.createElement('div'); w.id = 'ctl-work'; w.setAttribute('aria-hidden', 'true'); document.body.appendChild(w); }
  return w;
}
/** Remplit la bonne réponse (si on sait) et renvoie la correction du site */
function revealAnswer(cur, q) {
  if (typeof cur.__solve === 'function') { try { cur.__solve(q); } catch (e) { /* rien */ } }
  else if (cur._correct !== undefined) q.querySelector(`.rb[data-o="${cur._correct}"]`).checked = true;
  else q.querySelectorAll('.ans').forEach((i) => { if (!i.value) i.value = '0'; });
  const res = cur.check(q) || { msg: '' };
  q.querySelectorAll('.ans').forEach((i) => { i.value = ''; i.classList.remove('wrong', 'right'); });
  return res;
}
function questionAnswer(o) {
  const body = ctlWork(); body.innerHTML = o.q;
  let msg = '', good = '';
  try { const r = revealAnswer(o, body); msg = typeof r?.msg === 'string' ? r.msg : ''; } catch (e) { msg = ''; }
  if (o._correct !== undefined) {
    const order = [...o.q.matchAll(/data-o="(\d+)"/g)].map((m) => Number(m[1]));
    good = `choix n° ${order.indexOf(o._correct) + 1} (dans l'ordre de la copie) : ${plain(o._opts[o._correct])}`;
  }
  body.innerHTML = '';
  return { msg, good };
}

/* ---------- Stockage (sur cet appareil) ---------- */
const ctlAll = () => { try { return JSON.parse(localStorage.getItem(CTL_STORE) || '[]'); } catch (e) { return []; } };
function ctlSave(c) {
  const all = ctlAll(), i = all.findIndex((x) => x.id === c.id);
  if (i >= 0) all[i] = c; else all.unshift(c); // un contrôle déjà enregistré garde sa place
  try { localStorage.setItem(CTL_STORE, JSON.stringify(all.slice(0, 40))); } catch (e) { /* rien */ }
}
const ctlFind = (id) => ctlAll().find((c) => c.id === id);
const amenGet = (classe) => { try { return (JSON.parse(localStorage.getItem(CTL_AMEN) || '{}'))[normName(classe || 'sans')] || []; } catch (e) { return []; } };
function amenSet(classe, list) {
  try { const all = JSON.parse(localStorage.getItem(CTL_AMEN) || '{}'); all[normName(classe || 'sans')] = list; localStorage.setItem(CTL_AMEN, JSON.stringify(all)); } catch (e) { /* rien */ }
}

/* ---------- Fenêtre d'impression ---------- */
function printWindow(title, bodyHTML, extraCSS = '', after) {
  const w = window.open('', '_blank');
  if (!w) { alert('Ton navigateur a bloqué la fenêtre d\'impression. Autorise les fenêtres pop-up pour ce site, puis recommence.'); return null; }
  const links = [...document.querySelectorAll('link[rel="stylesheet"]')].filter((l) => /style\.css|chapitres-5e\.css/.test(l.getAttribute('href'))).map((l) => `<link rel="stylesheet" href="${l.href}">`).join('');
  w.document.open();
  w.document.write(`<!doctype html><html lang="fr" data-theme="light"><head><meta charset="utf-8"><title>${esc(title)}</title>${links}<style>${extraCSS}</style>${backJS()}</head><body class="print-doc">${bodyHTML}</body></html>`);
  w.document.close();
  return w;
}
/** Retour au site depuis la fenêtre d'impression : on referme la fenêtre, ou on rouvre l'Espace professeur si le site n'est plus ouvert */
const BACK_BTN = '<button type="button" class="btn" onclick="ctlBack()">← Retour au site</button>';
const backJS = () => `<script>function ctlBack(){try{if(window.opener&&!window.opener.closed&&window.opener!==window){window.opener.focus();window.close();}}catch(e){}setTimeout(function(){location.href=${JSON.stringify(siteURL() + '#/prof')};},200);}<\/script>`;

/* ---------- Sujets ---------- */
function sheetHTML(c, i) {
  const [name, ver] = c.s[i], n = i + 1, code = ctlCode(c.id, n);
  const qs = ctlQuestions(c.id, n, ver, c.k, ctlPlan(c), ctlSalt(c, n));
  const date = new Date(c.d).toLocaleDateString('fr-FR');
  const nL = qs.findIndex((x) => !x.o.large); // premières questions sur toute la largeur, les autres en deux colonnes
  return `<div class="ctl-page"><div class="ctl-sheet${ver === 'a' ? ' ver-a' : ''}" data-code="${code}">
    <div class="ctl-band"><span>Prénom : <b>${esc(name)}</b></span><span>${[c.c, date].filter(Boolean).map(esc).join(' · ')}</span></div>
    <div class="ctl-head">
      <div class="ctl-code">${window.qrSVG ? qrSVG(siteURL() + '#/m/' + code, 'L') : ''}<b>${code}</b></div>
      <div class="ctl-title"><b>${esc(c.t)}</b><br><span class="small">Écris tes calculs dans les cadres et tes réponses dans les cases.</span></div>
      <table class="ctl-grid"><tr><th>Compétence</th><th>TB</th><th>MS</th><th>MF</th><th>MI</th></tr>
        ${c.k.map((k, ci) => `<tr><td>C${ci + 1} · ${esc(GENS[k]?.label || k)}</td><td></td><td></td><td></td><td></td></tr>`).join('')}</table>
    </div>
    ${((H) => `${nL ? `<div class="ctl-qs ctl-wide">${H.slice(0, nL).join('')}</div>` : ''}<div class="ctl-qs ctl-cols"><div class="ctl-col">${H.slice(nL).join('')}</div><div class="ctl-col"></div></div>`)(qs.map((x, j) => {
      const first = j === 0 || qs[j - 1].ci !== x.ci;
      return `<section class="pq ctl-q">${first ? `<h3 class="ctl-ch">C${x.ci + 1} · ${esc(GENS[x.k].label)}</h3>` : ''}<div class="ctl-qb"><span class="ctl-num"><span class="qn">${j + 1}</span></span><div class="ctl-qt">${paperHTML(x.o.q)}${x.o.noWork ? '' : workFrame(x.k)}</div></div></section>`;
    }))}
  </div></div>`;
}
/** Codes des copies qui dépassent une page A4 (mesure hors écran, largeur imprimable 190 mm) */
/* Une copie = une boîte de 184 × 270 mm : elle tient dans une page A4 quel que soit le navigateur
   (même avec ses marges par défaut, jusqu'à 13 mm). Si le contenu est trop long, il est réduit pour tenir
   dans la boîte, en gardant toute la largeur ; en dessous de 90 %, la copie est signalée comme très chargée. */
/** Deux colonnes construites à la main (les colonnes CSS coupaient la colonne de droite à l'impression) :
    toutes les questions vont d'abord à gauche, puis on coupe la liste là où les deux colonnes sont le plus égales. */
const BAL_JS = "function balanceSheet(sh){sh.querySelectorAll('.ctl-cols').forEach(function(cols){var cs=cols.querySelectorAll(':scope > .ctl-col'),L=cs[0],R=cs[1];if(!L||!R)return;while(R.firstChild)L.appendChild(R.firstChild);var qs=Array.prototype.slice.call(L.children),h=qs.map(function(q){return q.getBoundingClientRect().height;}),tot=h.reduce(function(a,b){return a+b;},0),best=qs.length,bm=tot,acc=0;for(var k=1;k<qs.length;k++){acc+=h[k-1];var m=Math.max(acc,tot-acc);if(m<bm-.5){bm=m;best=k;}}qs.slice(best).forEach(function(q){R.appendChild(q);});});}";
(0, eval)(BAL_JS);
const PAGE_W = 184, PAGE_H = 270, MIN_SCALE = 0.9, FLOOR_SCALE = 0.6;
function ctlOverflow(c, only) {
  const box = document.createElement('div'); box.style.cssText = 'position:absolute;left:-10000px;top:0;visibility:hidden';
  box.innerHTML = '<div style="height:100mm;width:1px"></div>'; document.body.appendChild(box);
  const mm = box.firstElementChild.getBoundingClientRect().height / 100, over = [];
  (only || c.s.map((_, i) => i)).forEach((i) => { box.innerHTML = sheetHTML(c, i); const sh = box.querySelector('.ctl-sheet'); sh.style.cssText = `width:${PAGE_W}mm;margin:0;outline:0`; balanceSheet(sh); if (sh.getBoundingClientRect().height > (PAGE_H / MIN_SCALE) * mm) over.push(ctlCode(c.id, i + 1)); });
  box.remove(); return over;
}
/** Plan automatique : on ajoute des questions (compétences les moins fournies d'abord) tant que la durée visée
    n'est pas atteinte et que la page tient. Une copie qui déborde reçoit un autre tirage (salt). */
function ctlAutoPlan(c, target = 30) {
  const K = c.k, am = [], st = [];
  c.s.forEach(([, v], i) => (v === 'a' ? am : st).push(i));
  const idx = st.length ? st.slice(0, 3) : am.slice(0, 1);
  const p = { n: K.map(() => 1), a: null };
  const T = () => ctlMinutes(K, p);
  let salts = {};
  const cfg = () => ({ ...c, n: p.n, a: p.a, r: salts });
  const overIdx = (list) => ctlOverflow(cfg(), list).map((code) => parseInt(code.split('-')[1], 10) - 1);
  const fixCopies = (list, tries = 8) => {
    const bad = [];
    for (const i of overIdx(list)) {
      let ok = false;
      for (let sl = 1; sl <= tries && !ok; sl++) { salts[i + 1] = sl; ok = !overIdx([i]).length; }
      if (!ok) { delete salts[i + 1]; bad.push(i); }
    }
    return bad;
  };
  const fits = (list) => !fixCopies(list, 3).length;
  const full = new Set();
  const startOk = fits(idx);
  for (let g = 0; g < 60 && startOk && T() < target - 1; g++) {
    const cand = K.map((_, i) => i).filter((i) => !full.has(i) && p.n[i] < 6);
    if (!cand.length) break;
    const i = cand.reduce((a, b) => (p.n[b] < p.n[a] || (p.n[b] === p.n[a] && ctlT(K[b]) < ctlT(K[a])) ? b : a));
    if (T() + ctlT(K[i]) > target + 2 && T() >= target - 3) break;
    p.n[i]++;
    if (!fits(idx)) { p.n[i]--; full.add(i); }
  }
  for (let g = 0; g < 12 && st.length && fixCopies(st).length; g++) {
    const cand = K.map((_, i) => i).filter((i) => p.n[i] > 1);
    if (!cand.length) break;
    p.n[cand.reduce((a, b) => (p.n[b] > p.n[a] ? b : a))]--; salts = {};
  }
  let amOver = false;
  if (am.length) {
    p.a = K.map((k, i) => Math.max(1, p.n[i] - 1));
    for (let g = 0; g < 20 && fixCopies(am).length; g++) {
      const cand = K.map((_, i) => i).filter((i) => p.a[i] > 1);
      if (!cand.length) { amOver = true; break; }
      p.a[cand.reduce((a, b) => (p.a[b] > p.a[a] ? b : a))]--;
      am.forEach((i) => delete salts[i + 1]);
    }
    if (p.a.every((x, i) => x === Math.max(1, p.n[i] - 1))) p.a = null;
  }
  Object.keys(salts).forEach((nn) => { const keep = salts[nn]; delete salts[nn]; if (overIdx([Number(nn) - 1]).length) salts[nn] = keep; });
  p.r = salts;
  if (st.length && overIdx(st).length) return { p, tooMany: true };
  const t = T();
  return { p, short: t < target - 3, long: t > target + 5, amOver };
}
const PRINT_CSS = `@page { size: A4 portrait; margin: 12mm 13mm; }
html, body.print-doc { margin: 0; padding: 0; background: #fff; }
.ctl-page { width: ${PAGE_W}mm; height: ${PAGE_H}mm; overflow: hidden; position: relative; margin: 0 auto; break-after: page; page-break-after: always; break-inside: avoid; page-break-inside: avoid; }
.ctl-page:last-child { break-after: auto; page-break-after: auto; }
.ctl-page > .ctl-sheet { width: ${PAGE_W}mm !important; margin: 0 !important; outline: 0 !important; transform-origin: 0 0; }
@media screen { body.print-doc { background: #e9e9e9; } .ctl-page { background: #fff; margin: 26mm auto; box-shadow: 0 0 0 1px #bbb, 0 0 0 12mm #fff, 0 0 0 calc(12mm + 1px) #bbb; } .ctl-pages { padding: 14mm 0; } }
@media print { .ctl-pages { padding: 0; } }`;
/** script de la fenêtre d'impression, pour chaque copie (avant d'afficher, et juste avant d'imprimer) :
    1. un élément trop large pour sa colonne est réduit seul ; 2. si la copie est trop haute, elle est réduite
    en gardant toute la largeur de la page (on cherche la plus grande échelle qui tient). On utilise zoom et non
    transform : à l'impression, une copie qui resterait plus haute que la page perdrait des questions. */
const FIT_JS = `<script>
${BAL_JS}
function fitWide(sh){sh.querySelectorAll('.ctl-qt').forEach(function(q){var R=q.getBoundingClientRect().right;Array.prototype.forEach.call(q.children,function(e){e.style.zoom='';var w=e.scrollWidth,r=e.getBoundingClientRect();var big=Math.max(r.right,r.left+w)-R;if(big>.5&&w>0)e.style.zoom=Math.max(.5,(w-big)/w);});});}
function fitSheet(pg){var sh=pg.firstElementChild,W=pg.clientWidth,H=pg.clientHeight-2;function tall(s){sh.style.zoom=s;sh.style.setProperty('width',(W/s)+'px','important');balanceSheet(sh);return sh.getBoundingClientRect().height>H;}
tall(1);fitWide(sh);if(!tall(1))return 1;var lo=${FLOOR_SCALE},hi=1;
for(var i=0;i<8;i++){var m=(lo+hi)/2;if(tall(m))hi=m;else lo=m;}tall(lo);return lo;}
function fitAll(){var small=[],cut=[],n=0;document.querySelectorAll('.ctl-page').forEach(function(pg){var s=fitSheet(pg),sh=pg.firstElementChild;n++;if(s<${MIN_SCALE})small.push(sh.dataset.code);
var P=pg.getBoundingClientRect(),bad=sh.getBoundingClientRect().bottom>P.bottom+1;sh.querySelectorAll('.ctl-qt *').forEach(function(e){var r=e.getBoundingClientRect();if(r.width&&r.right>P.right+1)bad=true;});if(bad)cut.push(sh.dataset.code);});
var el=document.getElementById('ctl-fit');if(el){el.style.color=cut.length?'#b3261e':small.length?'#9a5b00':'#237a3b';el.textContent=cut.length?'⚠ '+cut.length+' copie(s) trop longues même très réduites ('+cut.slice(0,8).join(', ')+') : reviens au site et enlève des questions.':small.length?'⚠ '+small.length+' copie(s) très chargées, écrites plus petit pour tenir sur une page ('+small.slice(0,8).join(', ')+') : tu peux enlever une question.':'✔ '+n+' copies, une page A4 chacune.';}
var b=document.getElementById('ctl-go');if(b)b.disabled=cut.length>0;}
window.addEventListener('load',function(){setTimeout(fitAll,300);});window.addEventListener('beforeprint',fitAll);
<\/script>`;
function printSheets(c) {
  const bar = `<div class="no-print ctl-bar"><p id="ctl-fit" class="small">Mise en page en cours…</p><p>${BACK_BTN} <button type="button" class="btn primary" id="ctl-go" onclick="fitAll();print()" disabled>🖨️ Imprimer</button> <span class="small muted">A4, recto, échelle 100 % (ne pas choisir « ajuster à la page »). Chaque copie tient dans une page, quelles que soient les marges du navigateur.</span></p></div>`;
  printWindow(`Sujets ${c.id} — ${c.t}`, bar + `<div class="ctl-pages">${c.s.map((_, i) => sheetHTML(c, i)).join('')}</div>` + FIT_JS, PRINT_CSS);
}

/* ---------- Corrigé du professeur, et fichier pour la correction assistée ---------- */
function printCorrige(c) {
  const parts = c.s.map(([name, ver], i) => {
    const n = i + 1, qs = ctlQuestions(c.id, n, ver, c.k, ctlPlan(c), ctlSalt(c, n));
    return `<section class="ctl-corr"><h3>${ctlCode(c.id, n)} — ${esc(name)}${ver === 'a' ? ' <span class="small muted">(aménagé)</span>' : ''}</h3><ol>${qs.map((x) => {
      const a = questionAnswer(x.o);
      return `<li><span class="small muted">C${x.ci + 1}</span> ${a.good ? `<b>${esc(a.good)}</b> — ` : ''}${noFigs(a.msg)}</li>`;
    }).join('')}</ol></section>`;
  }).join('');
  printWindow(`Corrigé ${c.id}`, `<div class="no-print ctl-bar"><p>${BACK_BTN} <button type="button" class="btn primary" onclick="print()">🖨️ Imprimer le corrigé</button></p></div><h1>Corrigé — ${esc(c.t)}${c.c ? ` (${esc(c.c)})` : ''}</h1>${parts}`, '@page { size: A4; margin: 10mm; } .ctl-corr { break-inside: avoid; } body.print-doc { padding: 0 8mm; }');
}
function aiText(c) {
  const L = [];
  L.push(`CONTRÔLE ${c.id} — ${c.t} — ${c.c || ''} — ${new Date(c.d).toLocaleDateString('fr-FR')}`);
  L.push('Compétences : ' + c.k.map((k, i) => `C${i + 1} = ${GENS[k]?.label || k}`).join(' ; '));
  L.push('');
  L.push('CONSIGNES POUR LA CORRECTION');
  L.push('- Chaque copie porte un code (ex. ' + ctlCode(c.id, 1) + '), sous le QR code. Les réponses sont écrites dans des cases ; les cases à cocher sont des ☐.');
  L.push('- Pour chaque question : 1 si la réponse est entièrement juste, 0 sinon. Ces chiffres alimentent le corrigé en ligne de l\'élève (QR de sa copie). Les tracés se jugent sur la copie (instrument, précision à 1 mm et 1° près, codage). Deux cases cochées = 0.');
  L.push('- On ne compte pas tout faux quand une partie du raisonnement est juste : une question EN PARTIE juste (erreur d\'inattention : retenue, virgule, nombre mal recopié ; une étape fausse puis la suite cohérente ; 2 calculs justes sur 3 ; problème juste mais pas terminé) garde 0 dans les chiffres mais compte 1/2 pour le niveau.');
  L.push('- Niveau par compétence = (questions justes + 1/2 par question en partie juste) / nombre de questions : tout juste = TB ; au moins 2/3 = MS ; au moins 1/3 = MF ; sinon MI.');
  L.push('  (1 seule question, ex. un problème, jugée d\'abord sur le choix des opérations : tout juste = TB ; bonnes opérations à chaque étape, même avec des erreurs de calcul, ou problème presque fini (dernière étape manquante) = MS ; au moins une étape juste (bonne opération ou calcul juste), ou juste avec les nombres de l\'élève = MF ; aucune = MI.) Le niveau écrit dans la ligne l\'emporte sur les chiffres.');
  if (c.k.some((k) => GENS[k]?.papier)) L.push('- Questions d\'angles à justifier : bonne réponse sans justification, ou avec une justification incomplète = EN PARTIE juste (0, compte 1/2). Accepter toute rédaction qui nomme les angles (alternes-internes ou correspondants) et utilise la bonne propriété. Un angle a plusieurs noms justes : BAC = CAB, et tout point de la même demi-droite convient. Chapeau oublié : ne pas compter faux.');
  L.push('- TRACÉS (hauteur, médiane, médiatrice, triangle, cercle…) : ne pas trop sanctionner une erreur de vocabulaire. EN PARTIE juste (0, compte 1/2) : une AUTRE droite bien tracée (médiane au lieu de médiatrice) ; bon tracé mais au mauvais sommet ; angle droit ou milieu oublié, ou un peu décalé ; une longueur ou un angle juste sur deux. Faux : toutes les données fausses, tracé sans rapport, vide. La remarque dit toujours AVEC QUOI l\'élève a confondu (« médiane au lieu de hauteur ») ou CE QU\'IL A OUBLIÉ (« angle droit oublié »).');
  L.push('');
  L.push('- DOUTE DE LECTURE (chiffre ou virgule peu lisible, rature, deux cases marquées, réponse surlignée mais pas cochée, case presque vide…) : NE JAMAIS CHOISIR SEUL. Relis d\'abord la zone en plus grande résolution. Si le doute reste, POSE LA QUESTION au professeur (copie, prénom, question, ce que tu lis, les deux lectures possibles, avec l\'image de la zone si tu peux) et ATTENDS sa réponse avant de donner la ligne de cette copie.');
  L.push('');
  L.push('RÉPONDRE EN 4 PARTIES, dans cet ordre :');
  L.push('1. À VÉRIFIER : les copies absentes du scan, et le rappel des doutes de lecture que le professeur a tranchés (copie, question, sa réponse). Aucun doute ne doit rester non posé.');
  L.push('2. LIGNES À COLLER : une ligne par copie, dans l\'ordre des codes, sans aucune remarque, exactement sous cette forme :');
  const ps = ctlVer(ctlPlan(c), c.k, 's');
  L.push(`   ${ctlCode(c.id, 1)} ${c.k.map((k, i) => `C${i + 1}=TB(${'1'.repeat(ps.n[i])})`).join(' ')}`);
  L.push('   (un chiffre par question, dans l\'ordre des questions de la compétence ; la version aménagée a une question de moins par compétence : vérifier le nombre de questions de chaque copie plus bas)');
  L.push('   Compétence entièrement vide (dos de la feuille oublié, pas eu le temps…) : demander au professeur s\'il la note. S\'il ne la note pas, écrire NN à la place du niveau (ex. C4=NN), jamais MI.');
  L.push('3. À ÉCRIRE SUR LES COPIES : UNE FICHE PAR ÉLÈVE, dans l\'ordre des pages du scan (pas des codes). Si tu peux afficher une page interactive, montre une fiche à la fois avec des flèches ← → (boutons et clavier) pour passer à l\'élève suivant ; sinon, écris-les en texte, une ligne par question. Chaque fiche : nom (s\'il est lisible en haut de la copie, sinon le code), n° de page, code, niveaux C1 C2…, chaque question (Q1, Q2…) avec ✓ (juste), ½ (en partie juste) ou ✗ (faux ou vide), puis la Remarque.');
  L.push('   PRÉSENTATION (le professeur recopie vite) : un élève par écran, niveaux en haut, puis UNE LIGNE PAR QUESTION, même juste : numéro, signe bien visible (✓ vert, ½ jaune, ✗ rouge), quelques mots si ½ ou ✗ ; la Remarque encadrée en bas. Jamais les questions collées dans un paragraphe ou une case de tableau. Si tu peux créer un fichier, donne aussi les fiches en page HTML autonome (flèches ← → et liste déroulante des élèves), hors du dossier du site car elle contient des prénoms.');
  L.push('   Question à plusieurs calculs : marquer CHAQUE calcul dans l\'ordre de la copie (ex. « a✓ b✗ c✓ »), pour que le professeur valide ou barre chacun. Un problème : marquer CHAQUE étape (ex. « Prix unitaire✗ Total✓* », ✓* = calcul juste avec les nombres de l\'élève), puis le niveau. Question à cases : préciser la case fausse (ex. « ½ 3e case »). AU MOINS une remarque par copie (si tout est juste : un mot sur le travail).');
  L.push('   Remarque : 1 ou 2 phrases courtes, didactiques, qui réengagent l\'élève : dire ce qui est réussi, donner une piste pour qu\'il trouve son erreur lui-même (question à se poser, ordre de grandeur, vérification), ou le renvoyer au corrigé en ligne (QR de sa copie). Pas de correction toute faite, pas de longs textes.');
  L.push('4. BILAN POUR LA CLASSE (à dire en rendant les copies, sans nommer personne) : ce qui est réussi par la plupart ; 2 ou 3 erreurs fréquentes, chacune avec la question concernée, combien de copies, et une piste à reprendre ensemble (exemple au tableau, question à se poser) ; un mot d\'encouragement.');
  L.push('');
  c.s.forEach(([, ver], i) => {
    const n = i + 1, qs = ctlQuestions(c.id, n, ver, c.k, ctlPlan(c), ctlSalt(c, n));
    L.push(`=== ${ctlCode(c.id, n)} (version ${ver === 'a' ? 'aménagée' : 'standard'}) ===`);
    qs.forEach((x, j) => {
      const a = questionAnswer(x.o);
      L.push(`${j + 1}. [C${x.ci + 1}] Énoncé : ${plain(paperHTML(x.o.q))}`);
      L.push(`   Attendu : ${a.good ? a.good + ' — ' : ''}${plain(a.msg, true)}`);
    });
    L.push('');
  });
  return L.join('\n');
}
function download(name, text, type = 'text/plain') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' })); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/* ---------- Résultats collés et étiquettes ---------- */
/** Ce que « 📊 Envoyer au suivi » envoie pour un contrôle, à partir des résultats enregistrés avec lui (c.res) :
    les copies dont toutes les compétences ont un niveau. Sert au bouton d'un contrôle et à « Envoyer tous les contrôles ». */
function ctlSuiviPayload(c) {
  const res = parseCtlResults(c.res?.txt || '', c), ed = c.res?.ed || {};
  const rows = (c.s || []).map(([name], i) => {
    const n = i + 1, r = res[n] || { lv: [], bits: [] }, e = ed[n] || {};
    return { n, name, lv: c.k.map((_, ci) => e[ci] || r.lv[ci] || ''), bits: r.bits };
  });
  return {
    niveau: '5', id: c.id, titre: c.t || '', date: c.d || Date.now(), classe: c.c || '', keys: c.k, chs: c.k.map((k) => (GENS[k] && GENS[k].ch) || null),
    labels: c.k.map((k) => (GENS[k] && GENS[k].label) || null),
    copies: ctlDone(rows).map((r) => ({ n: r.n, name: r.name, lv: r.lv, bits: r.bits, lien: retourURL(c, r.n, r.lv, r.bits) })),
  };
}
/** Copies prêtes à envoyer : chaque compétence a un niveau ou est « non notée » (NN : page oubliée, pas eu le temps…).
    Une compétence NN part vide : ni niveau, ni réponses fausses. */
const ctlDone = (rows) => rows.filter((r) => r.lv.every((l) => l !== '') && r.lv.some((l) => l && l !== 'NN'))
  .map((r) => ({ ...r, lv: r.lv.map((l) => (l === 'NN' ? null : l)), bits: r.lv.map((l, i) => (l === 'NN' ? '' : r.bits[i])) }));
function parseCtlResults(text, c) {
  const res = {};
  for (const line of String(text).split(/\r?\n/)) {
    const m = line.toUpperCase().match(/\b([0-9A-Z]{3})\s*-\s*(\d{1,2})\b/);
    if (!m || m[1] !== c.id) continue;
    const n = Number(m[2]); if (n < 1 || n > c.s.length) continue;
    const r = res[n] = res[n] || { lv: [], bits: [], doubt: [], note: '' };
    const body = line.slice(line.toUpperCase().indexOf(m[0]) + m[0].length);
    const [main, note] = body.split('//');
    for (const x of main.toUpperCase().matchAll(/C\s*(\d+)\s*=\s*(TB|MS|MF|MI|NN)?\s*(\?)?\s*(?:\(\s*([01\s]+)\s*\))?/g)) {
      const ci = Number(x[1]) - 1; if (ci < 0 || ci >= c.k.length) continue;
      const bits = (x[4] || '').replace(/\s/g, '');
      r.bits[ci] = bits; r.lv[ci] = x[2] || levelFromBits(bits); r.doubt[ci] = !!x[3];
    }
    if (note) r.note = note.trim();
  }
  return res;
}
function retourURL(c, n, levels, bits) {
  const ver = c.s[n - 1][1];
  const plan = ctlPlan(c), pv = ctlVer(plan, c.k, ver);
  const allBits = c.k.map((k, i) => { const b = bits[i] || ''; const want = pv.n[i]; return b.length === want ? b : '-'.repeat(want); }).join('');
  const cl = encodeURIComponent(c.c || '').replace(/\./g, '%2E');
  return siteURL() + `#/r/2.${c.id}.${n}.${ver}${ctlSalt(c, n) || ''}.${planStr(plan)}.${c.k.join('+')}.${levels.map((l) => LV1[l] || '-').join('')}.${/[01]/.test(allBits) ? allBits : '-'}.${cl}`;
}
/* ---------- Résultats en ligne sous le code anonyme ----------
   resultats/ID.json (dépôt PUBLIC du site, sans aucun prénom) : { v: 1, r: { n: « lien Mon contrôle sans #/r/ » } }.
   Le QR de la copie (#/m/ABC-07) et la page « Mon contrôle » où l'élève tape son code le lisent :
   plus besoin d'étiquettes. Même fonctionnement que sur le site de 6e. */
const SITE_REPO = 'darthialm/cinquieme', RES_DIR = 'resultats';
function resFile(c, rows) {
  const r = {};
  rows.forEach((x) => { r[x.n] = retourURL(c, x.n, x.lv, x.bits).split('#/r/')[1]; });
  return { v: 1, id: c.id, at: new Date().toISOString(), r };
}
/** Publie le fichier avec le jeton de la sauvegarde en ligne ; sinon le télécharge (à déposer dans resultats/).
    Renvoie 'ok', ou la cause de l'échec : 'nocfg', 'expired', 'denied', 'net' ou 'GitHub <code>'. */
async function publishResults(c, rows) {
  const file = resFile(c, rows), txt = JSON.stringify(file), path = `${RES_DIR}/${c.id}.json`, cfg = typeof psCfg === 'function' ? psCfg() : null;
  let why = 'nocfg';
  if (cfg) {
    try {
      const api = (opt = {}) => fetch(`https://api.github.com/repos/${SITE_REPO}/contents/${path}`, { cache: 'no-store', ...opt,
        headers: { Authorization: 'Bearer ' + cfg.token, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' } });
      const cur = await api();
      const sha = cur.ok ? (await cur.json()).sha : null;
      const r = await api({ method: 'PUT', body: JSON.stringify({ message: `Résultats du contrôle ${c.id} (codes anonymes)`, content: btoa(unescape(encodeURIComponent(txt))), ...(sha ? { sha } : {}) }) });
      if (r.ok) return 'ok';
      why = r.status === 401 ? 'expired' : (r.status === 403 || r.status === 404) ? 'denied' : 'GitHub ' + r.status;
    } catch (e) { why = 'net'; }
  }
  download(`${c.id}.json`, txt, 'application/json');
  return why;
}
/** Message affiché quand la publication automatique n'a pas marché : la cause, puis quoi faire. */
function pubFailHTML(c, why) {
  const repo = `<b>${SITE_REPO}</b>`, file = `<b>${c.id}.json</b>`;
  const cause = {
    nocfg: `la sauvegarde en ligne n'est pas réglée sur cet appareil.`,
    expired: `ton jeton GitHub a expiré ou a été supprimé (la sauvegarde en ligne ne marche plus non plus).`,
    denied: `ton jeton GitHub n'a pas le droit d'écrire dans le dépôt du site ${repo}. Il n'a accès qu'au dépôt de données privé.`,
    net: `le site n'a pas pu joindre GitHub (pas de connexion ?).`,
  }[why] || `GitHub a refusé la publication (${esc(String(why))}).`;
  const fix = {
    nocfg: `<p>Pour que ça marche tout seul : entre ton <b>code d'accès</b> à l'entrée de l'Espace professeur sur cet appareil, puis reclique sur « Mettre les résultats en ligne ».</p>`,
    expired: `<p>Pour que ça marche tout seul : sur <a href="https://github.com/settings/personal-access-tokens" target="_blank" rel="noopener">github.com → Settings → Developer settings → Fine-grained tokens</a>, ouvre le jeton du site et clique sur <b>Regenerate token</b>, puis règle de nouveau la sauvegarde en ligne avec le nouveau jeton.</p>`,
    denied: `<p><b>Pour que ça marche tout seul (une seule fois)</b> :</p><ol>
      <li>Ouvre <a href="https://github.com/settings/personal-access-tokens" target="_blank" rel="noopener">github.com → photo de profil → Settings → Developer settings → Personal access tokens → Fine-grained tokens</a>.</li>
      <li>Clique sur le jeton du site (celui qui a accès au dépôt de données), puis sur <b>Edit</b>.</li>
      <li><b>Repository access</b> : garde le dépôt de données et ajoute <b>sixieme</b> et <b>cinquieme</b>.</li>
      <li><b>Permissions → Repository permissions → Contents</b> : choisis <b>Read and write</b>.</li>
      <li>Clique sur <b>Update</b>, puis reclique ici sur « Mettre les résultats en ligne ».</li></ol>
      <p class="small">Le jeton garde la même valeur : rien à changer sur le site. Si ton jeton est dans « Tokens (classic) », coche la case <b>repo</b>.</p>`,
    net: `<p>Vérifie la connexion, puis reclique sur « Mettre les résultats en ligne ».</p>`,
  }[why] || '';
  return `<p>⚠ <b>Pas de publication automatique</b> : ${cause}</p>${fix}
    <p class="small">En attendant, le fichier ${file} a été téléchargé : tu peux le déposer toi-même dans le dossier <b>${RES_DIR}</b> du dépôt ${repo} sur GitHub (Add file → Upload files, en tapant « ${RES_DIR}/ » devant le nom). Les élèves verront ensuite leur contrôle avec le QR de la copie, ou en tapant leur code sur <b>${esc(siteURL())}#/m</b>.</p>`;
}
/* ---------- « Mon contrôle » par code : #/m (l'élève tape son code) ou #/m/ABC-07 (QR imprimé sur la copie) ---------- */
function routeMonCtl(code) {
  const host = document.querySelector('.page[data-p="retour"] .retour');
  retourSpec = null;
  const form = (msg, cls) => {
    host.innerHTML = `<div class="hero"><p class="kicker">Mon contrôle</p><h1>Ton corrigé et tes exercices</h1>
      <p class="lead">Tape le code écrit en haut de ta copie, sous le QR code (par exemple <b>ABC-07</b>).</p></div>
      <div class="card"><form id="mc-form" class="prof-opts"><label for="mc-code"><b>Mon code :</b></label>
      <input type="text" id="mc-code" class="ans" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABC-07" value="${esc(code || '')}">
      <button type="submit" class="btn primary">Voir mon contrôle</button></form>${msg ? `<p class="small ${cls}">${msg}</p>` : ''}</div>`;
    host.querySelector('#mc-form').addEventListener('submit', (e) => { e.preventDefault(); location.hash = '#/m/' + host.querySelector('#mc-code').value.trim(); });
  };
  // les codes n'ont ni O, ni I, ni L : un élève qui les tape veut dire 0 ou 1
  const m = String(code || '').toUpperCase().replace(/[\s.]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1').match(/^([0-9A-Z]{3})-?(\d{1,3})$/);
  if (!code) { form(); return; }
  if (!m) { form('Je ne reconnais pas ce code : il ressemble à ABC-07 (3 caractères, un tiret, un nombre).', 'ko-t'); return; }
  host.innerHTML = '<p class="lead">⏳ Je cherche ton contrôle…</p>';
  fetch(`${RES_DIR}/${m[1]}.json`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null).then((j) => {
    const spec = j && j.r && j.r[parseInt(m[2], 10)];
    if (spec) { location.replace('#/r/' + spec); return; }
    form(j ? 'Il n\'y a pas encore de résultat pour cette copie. Demande à ton professeur.' : 'Les résultats de ce contrôle ne sont pas encore en ligne. Reviens un peu plus tard.', 'warn-t');
  });
}
function printLabels(c, rows, skip) {
  const W = 63.5, H = 38.1, TOP = 15.15, LEFT = 7.21, GAP = 2.54, PER = 21;
  const cells = [...Array(skip).fill(null), ...rows];
  const pages = [];
  for (let p = 0; p * PER < cells.length; p++) pages.push(cells.slice(p * PER, (p + 1) * PER));
  const body = `<div class="no-print ctl-bar"><p>${BACK_BTN} <button type="button" class="btn primary" onclick="print()">🖨️ Imprimer les étiquettes</button></p>
    <p class="small">Planche A4 de 21 étiquettes (3 × 7, 63,5 × 38,1 mm, type L7160). Dans la fenêtre d'impression : <b>marges : aucune</b>, <b>échelle : 100 %</b>. Fais d'abord un essai sur une feuille blanche, posée sur la planche, à contre-jour.</p></div>`
    + pages.map((pg) => `<div class="lbl-page">${pg.map((r, i) => {
      const x = LEFT + (i % 3) * (W + GAP), y = TOP + Math.floor(i / 3) * H;
      if (!r) return '';
      const url = retourURL(c, r.n, r.lv, r.bits);
      return `<div class="lbl" style="left:${x}mm;top:${y}mm;width:${W}mm;height:${H}mm">${qrSVG(url, 'L')}<div class="lbl-txt"><b>${esc(r.name)}</b><span>${ctlCode(c.id, r.n)}</span><span class="lbl-lv">${r.lv.map((l, ci) => (l ? `C${ci + 1} ${l}` : '')).filter(Boolean).join(' · ')}</span><span class="lbl-hint">📱 Scanne-moi : ton corrigé et tes exercices</span></div></div>`;
    }).join('')}</div>`).join('');
  printWindow(`Étiquettes ${c.id}`, body, `@page { size: A4; margin: 0; } body.print-doc { margin: 0; background: #fff; }`);
}

/* ---------- Espace professeur : la carte « Contrôle sur papier » ---------- */
function setupControles() {
  const host = document.getElementById('p5-controles');
  if (!host || host.dataset.ready) return;
  host.dataset.ready = '1';
  const comps = CHAPTERS.map((ch) => {
    const ks = Object.keys(GENS).filter((k) => GENS[k].ch === ch.id && !isBoard(k));
    return ks.length ? `<details class="ctl-ch-d"${ch.num >= 4 ? ' open' : ''}><summary><b>Chapitre ${ch.num} · ${esc(ch.title)}</b></summary><div class="ctl-checks">${ks.map((k) => `<label><input type="checkbox" class="ctl-comp" value="${k}"> ${esc(GENS[k].label)}</label>`).join('')}</div></details>` : '';
  }).join('');
  host.innerHTML = `<div class="card" id="ctl-card">
    <h2>📝 Contrôle sur papier, par compétences</h2>
    <p class="small">Chaque compétence = un type d'exercice du site. Chaque élève reçoit <b>son propre sujet</b> (mêmes exercices que sur le site, nombres différents), avec son nom en haut, puis juste en dessous un <b>code</b> et un QR code. Après correction, tu mets les résultats en ligne : en scannant le QR de sa copie (ou en tapant son code sur <b>…/#/m</b>), l'élève retrouve son bilan, son corrigé et des exercices.</p>
    <h3>1. Compétences évaluées</h3>
    <div id="ctl-comps">${comps}</div>
    <p id="ctl-sel" class="small"></p>
    <h3>2. Classe et élèves</h3>
    <div class="prof-opts">
      <span><label for="ctl-title"><b>Titre :</b></label> <input type="text" id="ctl-title" maxlength="60" placeholder="Évaluation — Proportionnalité"></span>
      <span><label for="ctl-classe"><b>Classe :</b></label> <input type="text" id="ctl-classe" list="ctl-classes" maxlength="30" placeholder="5e B"><datalist id="ctl-classes"></datalist></span>
      <span><label for="ctl-q"><b>Durée :</b></label> <select id="ctl-q"><option value="a30" selected>≈ 30 min (automatique)</option><option value="a20">≈ 20 min (automatique)</option><option value="a45">≈ 45 min (automatique)</option><option value="1">1 question par compétence</option><option value="2">2 questions par compétence</option><option value="3">3 questions par compétence</option></select></span>
    </div>
    <label for="ctl-names"><b>Élèves</b> (un prénom par ligne) :</label>
    <textarea id="ctl-names" rows="5" placeholder="Léa M.&#10;Tom B.&#10;…"></textarea>
    <div id="ctl-students"></div>
    <div class="prof-row">
      <button type="button" class="btn primary" id="ctl-make">🧮 Préparer le contrôle</button>
      <button type="button" class="btn" id="ctl-corr" disabled>📄 Corrigé</button>
      <button type="button" class="btn" id="ctl-ai" disabled>🤖 Fichier pour la correction assistée</button>
    </div>
    <p id="ctl-status" class="small"></p>
    <div id="ctl-plan"></div>
    <p class="small muted">Adresse inscrite dans les QR codes : <code id="ctl-url"></code> (vérifie que c'est bien l'adresse de ton site, sinon ouvre cette page depuis la bonne adresse avant d'imprimer les sujets).</p>
    <div id="ctl-list"></div>
    <details class="howto small"><summary>Comment corriger avec l'IA</summary><ol class="steps-form">
      <li>Avant de scanner, replie (ou cache) le haut des copies, là où est écrit le nom : la copie n'est plus identifiée que par son code et son QR.</li>
      <li>Scanne la pile avec ton téléphone (un seul PDF) et envoie-le à Claude avec le <b>fichier pour la correction assistée</b>.</li>
      <li>Claude répond en 4 parties : ce qu'il faut vérifier, les <b>lignes à coller</b> (<code>ABC-07 C1=TB(111) C2=MS(110)…</code>), une fiche par élève à recopier sur les copies (✓, ½, ✗ et une remarque) et un bilan pour la classe.</li>
      <li>Colle les lignes plus bas, vérifie le tableau, puis clique sur « 🌐 Mettre les résultats en ligne ».</li>
      <li>Avec Claude Code ouvert sur le dossier du site : donne-lui seulement le PDF scanné (consignes dans <code>CLAUDE.md</code>).</li>
    </ol><p>Les copies scannées sont anonymes. Fais valider cet usage par ton établissement.</p></details>
    <h3>3. Après la correction : résultats en ligne (ou étiquettes)</h3>
    <div class="prof-opts">
      <span><label for="ctl-pick"><b>Contrôle :</b></label> <select id="ctl-pick"></select></span>
      <span><label for="ctl-skip"><b>Commencer à l'étiquette n°</b></label> <select id="ctl-skip">${Array.from({ length: 21 }, (_, i) => `<option value="${i}">${i + 1}</option>`).join('')}</select></span>
    </div>
    <label for="ctl-res"><b>Résultats</b> (colle la réponse de Claude, ou tape : <code>CODE C1=TB C2=MF…</code>) :</label>
    <textarea id="ctl-res" rows="4"></textarea>
    <div id="ctl-table"></div>
    ${window.Suivi ? `<div class="ctl-suivi-all"><p><button type="button" class="btn" id="ctl-suivi-all-go" title="Range sur le compte de chaque élève tous les contrôles corrigés de cet appareil, même ceux jamais envoyés (renvoyer un contrôle remplace ses lignes)">📊 Envoyer tous les contrôles au suivi</button></p><div id="ctl-suivi-all-st"></div></div>` : ''}
  </div>`;
  const $ = (id) => document.getElementById(id);
  $('ctl-url').textContent = siteURL();
  const sel = () => [...host.querySelectorAll('.ctl-comp:checked')].map((i) => i.value);
  const fillClasses = () => { let cl = []; try { cl = JSON.parse(localStorage.getItem(CTL_CLASSES) || '[]'); } catch (e) { cl = []; } cl = [...new Set([...CTL_CLASSES_DEF, ...cl])]; $('ctl-classes').innerHTML = cl.map((c) => `<option value="${esc(c)}">`).join(''); };
  const rememberClass = (c) => { if (!c) return; let cl = []; try { cl = JSON.parse(localStorage.getItem(CTL_CLASSES) || '[]'); } catch (e) { cl = []; } if (!cl.includes(c)) { cl.push(c); try { localStorage.setItem(CTL_CLASSES, JSON.stringify(cl)); } catch (e) { /* rien */ } fillClasses(); } };
  fillClasses();
  if (!$('ctl-classe').value) $('ctl-classe').value = CTL_CLASSES_DEF[0] || '';
  const loadNames = () => { let r = ''; try { r = localStorage.getItem(ROSTER_KEY($('ctl-classe').value)) || ''; } catch (e) { /* rien */ } if (r && !$('ctl-names').value.trim()) $('ctl-names').value = r; drawStudents(); };
  $('ctl-classe').addEventListener('change', () => { $('ctl-names').value = ''; loadNames(); });
  const names = () => [...new Set($('ctl-names').value.split(/\n+/).map((x) => x.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'));
  function drawStudents() {
    const ns = names(), am = new Set(amenGet($('ctl-classe').value));
    $('ctl-students').innerHTML = ns.length ? `<p class="small"><b>${ns.length} élève${ns.length > 1 ? 's' : ''}</b> — coche la version aménagée (une question de moins par compétence) pour ceux qui en ont besoin :</p><div class="ctl-studs">${ns.map((n) => `<label><input type="checkbox" data-n="${esc(n)}"${am.has(normName(n)) ? ' checked' : ''}> ${esc(n)}</label>`).join('')}</div>` : '';
  }
  $('ctl-names').addEventListener('change', () => { try { localStorage.setItem(ROSTER_KEY($('ctl-classe').value), $('ctl-names').value); } catch (e) { /* rien */ } drawStudents(); });
  $('ctl-students').addEventListener('change', () => amenSet($('ctl-classe').value, [...$('ctl-students').querySelectorAll('input:checked')].map((i) => normName(i.dataset.n))));
  const showSel = () => { const ks = sel(); $('ctl-sel').innerHTML = ks.length ? `Compétences : ${ks.map((k, i) => `<b>C${i + 1}</b> ${esc(GENS[k].label)}`).join(' · ')}` : '<span class="warn-t">Coche au moins une compétence.</span>'; };
  $('ctl-comps').addEventListener('change', showSel); showSel();
  loadNames();
  let last = null;
  const status = (cls, html) => { $('ctl-status').className = 'small ' + cls; $('ctl-status').innerHTML = html; };
  function create(c) {
    c.qr = 'm'; // QR de la copie = lien vers la page « Mon contrôle » (#/m/CODE)
    ctlSave(c); last = c; rememberClass(c.c);
    printSheets(c);
    $('ctl-corr').disabled = false; $('ctl-ai').disabled = false;
    status('ok-t', `✔ Contrôle <b>${c.id}</b> créé (${c.s.length} copies, codes ${ctlCode(c.id, 1)} à ${ctlCode(c.id, c.s.length)}). Il est enregistré sur cet appareil${typeof psCfg === 'function' && psCfg() ? ' et sauvegardé en ligne' : ''}.`);
    fillPick(c.id);
    if (typeof profSyncSoon === 'function') profSyncSoon();
  }
  let prep = null;
  const planBox = $('ctl-plan');
  const invalidate = () => { if (prep) { prep = null; planBox.innerHTML = ''; status('', 'Liste ou compétences modifiées : clique à nouveau sur « Préparer le contrôle ».'); } };
  ['ctl-names', 'ctl-students', 'ctl-classe', 'ctl-q', 'ctl-title'].forEach((id) => $(id).addEventListener('change', invalidate));
  $('ctl-comps').addEventListener('change', invalidate);
  function drawPlan(msg = '') {
    const { c, p } = prep, K = c.k;
    const T = ctlMinutes(K, p), pa = ctlVer(p, K, 'a'), hasA = c.s.some(([, v]) => v === 'a');
    const nq = (pp) => pp.n.reduce((a, b) => a + b, 0);
    planBox.innerHTML = `<div class="ctl-plan"><table class="voc"><thead><tr><th>Compétence</th><th>Questions</th><th>≈ min</th>${hasA ? '<th>Version aménagée</th>' : ''}</tr></thead><tbody>${K.map((k, i) => `<tr><td><b>C${i + 1}</b> ${esc(GENS[k]?.label || k)}</td>
        <td><button type="button" class="mini" data-d="-1" data-i="${i}" aria-label="Une question de moins">−</button> <b>${p.n[i]}</b> <button type="button" class="mini" data-d="1" data-i="${i}" aria-label="Une question de plus">+</button></td>
        <td>${fmt(Math.round(ctlT(k) * p.n[i] * 2) / 2)}</td>${hasA ? `<td>${pa.n[i]}</td>` : ''}</tr>`).join('')}</tbody></table>
      <p><b>Durée estimée : ≈ ${Math.round(T)} min</b> (${nq(p)} questions)${hasA ? ` · version aménagée : ${nq(pa)} questions` : ''}. <span class="small muted">Temps estimés : à ajuster après un premier contrôle.</span></p>
      ${msg ? `<p class="small">${msg}</p>` : ''}
      <p><button type="button" class="btn primary" id="ctl-print">🖨️ Imprimer les sujets</button> <span class="small muted">${c.s.length} copies · contrôle ${c.id}</span></p></div>`;
    planBox.querySelectorAll('button[data-i]').forEach((bt) => bt.addEventListener('click', () => {
      const i = Number(bt.dataset.i), d = Number(bt.dataset.d);
      p.n[i] = Math.min(6, Math.max(1, p.n[i] + d)); p.a = null; p.r = {};
      drawPlan();
    }));
    $('ctl-print').addEventListener('click', () => {
      const cc = { ...c, n: [...p.n], a: p.a ? [...p.a] : null, r: { ...(p.r || {}) } };
      // une copie trop longue à cause du tirage reçoit d'autres nombres avant de déranger le professeur
      const over = ctlOverflow(cc).filter((code) => {
        const i = parseInt(code.split('-')[1], 10) - 1;
        for (let sl = 1; sl <= 8; sl++) { cc.r[i + 1] = sl; if (!ctlOverflow(cc, [i]).length) return false; }
        delete cc.r[i + 1]; return true;
      });
      if (!over.length) { create(cc); return; }
      drawPlan(`<span class="warn-t">⚠ ${over.length} copie${over.length > 1 ? 's' : ''} sur ${cc.s.length} ser${over.length > 1 ? 'ont' : 'a'} écrite${over.length > 1 ? 's' : ''} plus petit pour tenir sur une page (${over.slice(0, 6).join(', ')}${over.length > 6 ? '…' : ''}) : enlève une question (−), ou</span> <button type="button" class="mini" id="ctl-force">imprime quand même</button>`);
      $('ctl-force').addEventListener('click', () => create(cc));
    });
  }
  $('ctl-make').addEventListener('click', () => {
    const ks = sel(), ns = names();
    if (!ks.length) { status('ko-t', 'Coche au moins une compétence.'); return; }
    if (!ns.length) { status('ko-t', 'Colle la liste des élèves.'); $('ctl-names').focus(); return; }
    try { localStorage.setItem(ROSTER_KEY($('ctl-classe').value), $('ctl-names').value); } catch (e) { /* rien */ }
    const am = new Set(amenGet($('ctl-classe').value));
    const c = { id: newCtlId(), t: $('ctl-title').value.trim() || 'Évaluation', c: $('ctl-classe').value.trim(), d: Date.now(), k: ks, s: ns.map((n) => [n, am.has(normName(n)) ? 'a' : 's']) };
    const mode = $('ctl-q').value;
    status('', '🧮 Calcul du contrôle (mise en page de chaque copie)…'); planBox.innerHTML = '';
    setTimeout(() => {
      let p, msg = '';
      if (mode.startsWith('a')) {
        const r = ctlAutoPlan(c, Number(mode.slice(1)));
        p = r.p;
        if (r.tooMany) msg = '<span class="warn-t">⚠ Même avec une seule question par compétence, la page déborde : enlève une compétence.</span>';
        else if (r.short) msg = `<span class="warn-t">La page est pleine à ≈ ${Math.round(ctlMinutes(c.k, p))} min.</span> Pour aller jusqu'à ${mode.slice(1)} min : ajoute une compétence.`;
        else if (r.long) msg = '<span class="warn-t">Ces compétences demandent déjà plus de temps que prévu, même avec une seule question chacune.</span>';
        if (r.amOver) msg += ' <span class="warn-t">La version aménagée dépasse une page même avec une question par compétence : enlève une compétence.</span>';
      } else p = { n: ks.map(() => Number(mode)), a: null };
      prep = { c, p };
      status('ok-t', `Contrôle ${c.id} préparé. Vérifie la durée, ajuste si besoin avec − et +, puis imprime.`);
      drawPlan(msg);
    }, 30);
  });
  $('ctl-corr').addEventListener('click', () => { if (last) printCorrige(last); });
  $('ctl-ai').addEventListener('click', () => { if (last) download(`controle-${last.id}-correction.txt`, aiText(last)); });
  function fillPick(id) {
    const all = ctlAll();
    $('ctl-pick').innerHTML = all.length ? all.map((c) => `<option value="${c.id}"${c.id === id ? ' selected' : ''}>${c.id} · ${esc(c.t)} · ${esc(c.c || '')} · ${new Date(c.d).toLocaleDateString('fr-FR')}</option>`).join('') : '<option value="">(aucun contrôle sur cet appareil)</option>';
    drawList();
    loadRes(ctlFind($('ctl-pick').value));
    drawTable();
  }
  /** 📁 Mes contrôles : réimprimer, corrigé, fichier IA, supprimer (contrôles de cet appareil, et des autres si la sauvegarde en ligne est active) */
  function drawList() {
    const all = ctlAll();
    $('ctl-list').innerHTML = all.length ? `<details class="howto"><summary><b>📁 Mes contrôles</b> (${all.length})</summary><ul class="ctl-mine">${all.map((c) => `<li><b>${c.id}</b> · ${esc(c.t)}${c.c ? ' · ' + esc(c.c) : ''} · ${new Date(c.d).toLocaleDateString('fr-FR')} · ${c.s.length} copies${c.res && c.res.pub ? ' · <span class="ok-t">🌐 résultats en ligne</span>' : ''}
      <span class="ctl-mine-b"><button type="button" class="mini" data-act="sujets" data-id="${c.id}">🖨️ Sujets</button> <button type="button" class="mini" data-act="corr" data-id="${c.id}">📄 Corrigé</button> <button type="button" class="mini" data-act="ai" data-id="${c.id}">🤖 Fichier IA</button> <button type="button" class="mini" data-act="del" data-id="${c.id}" title="Supprimer ce contrôle">🗑</button></span></li>`).join('')}</ul></details>` : '';
  }
  $('ctl-list').addEventListener('click', (ev) => {
    const b = ev.target.closest('button[data-act]'); if (!b) return;
    const c = ctlFind(b.dataset.id); if (!c) return;
    if (b.dataset.act === 'sujets') { if (!c.qr) { c.qr = 'm'; ctlSave(c); } printSheets(c); }
    else if (b.dataset.act === 'corr') printCorrige(c);
    else if (b.dataset.act === 'ai') download(`controle-${c.id}-correction.txt`, aiText(c));
    else if (b.dataset.act === 'del' && confirm(`Supprimer le contrôle ${c.id} (${c.t}) ? Les copies imprimées ne pourront plus être corrigées avec ce site.`)) {
      try { localStorage.setItem(CTL_STORE, JSON.stringify(ctlAll().filter((x) => x.id !== c.id))); } catch (e) { /* rien */ }
      fillPick(ctlAll()[0]?.id);
      if (typeof profSyncSoon === 'function') profSyncSoon();
    }
  });
  let edits = {};
  /** Remet les résultats déjà collés et corrigés pour ce contrôle (enregistrés avec lui, donc synchronisés) */
  function loadRes(c) {
    $('ctl-res').value = c?.res?.txt || '';
    edits = {};
    if (c?.res?.ed) for (const [n, v] of Object.entries(c.res.ed)) edits[c.id + n] = { ...v };
  }
  function drawTable() {
    const c = ctlFind($('ctl-pick').value); const tb = $('ctl-table');
    if (!c) { tb.innerHTML = ''; return; }
    const res = parseCtlResults($('ctl-res').value, c);
    const rows = c.s.map(([name, ver], i) => {
      const n = i + 1, r = res[n] || { lv: [], bits: [], doubt: [] }, e = edits[c.id + n] || {};
      return { n, name, ver, lv: c.k.map((_, ci) => e[ci] || r.lv[ci] || ''), bits: r.bits, doubt: r.doubt, note: r.note };
    });
    const done = ctlDone(rows);
    // résultats enregistrés avec le contrôle (dans c.res : c.r garde les tirages des copies)
    const ed = {}; Object.keys(edits).filter((k) => k.startsWith(c.id)).forEach((k) => { ed[k.slice(c.id.length)] = edits[k]; });
    const txt = $('ctl-res').value;
    if (JSON.stringify([txt, ed]) !== JSON.stringify([c.res?.txt || '', c.res?.ed || {}])) {
      c.res = { ...(c.res || {}), txt, ed, lv: rows.map((r) => r.lv), at: Date.now() };
      ctlSave(c);
      if (typeof profSyncSoon === 'function') profSyncSoon();
    }
    tb.innerHTML = `<div class="table-wrap"><table class="voc res-tab ctl-res"><thead><tr><th>Élève</th><th>Code</th>${c.k.map((k, i) => `<th title="${esc(GENS[k]?.label || k)}">C${i + 1}</th>`).join('')}<th>Remarque</th></tr></thead><tbody>${rows.map((r) => `<tr><td><b>${esc(r.name)}</b>${r.ver === 'a' ? ' <span class="small muted">(am.)</span>' : ''}</td><td>${ctlCode(c.id, r.n)}</td>${r.lv.map((l, ci) => `<td${r.doubt[ci] ? ' class="doubt"' : ''}><select data-n="${r.n}" data-ci="${ci}" class="lv-${l}" aria-label="Niveau de ${esc(r.name)}, compétence ${ci + 1}"><option value="">—</option>${LEVELS.map((x) => `<option${x === l ? ' selected' : ''}>${x}</option>`).join('')}<option value="NN"${l === 'NN' ? ' selected' : ''}>non noté</option></select></td>`).join('')}<td class="small">${esc(r.note || '')}</td></tr>`).join('')}</tbody></table></div>
      <p class="small muted">Cases orangées : doute, vérifie la copie. Tu peux changer chaque niveau.</p>
      <p><button type="button" class="btn primary" id="ctl-publish"${done.length ? '' : ' disabled'}>🌐 Mettre ${done.length} résultat${done.length > 1 ? 's' : ''} en ligne</button> <button type="button" class="btn" id="ctl-print-lbl"${done.length ? '' : ' disabled'}>🏷️ Imprimer ${done.length} étiquette${done.length > 1 ? 's' : ''}</button> <button type="button" class="btn" id="ctl-copy">Copier le tableau</button>${window.Suivi ? ` <button type="button" class="btn" id="ctl-suivi"${done.length ? '' : ' disabled'} title="Range les résultats question par question sur le compte de chaque élève (suivi des élèves)">📊 Envoyer au suivi</button>` : ''}</p>
      <p id="ctl-suivi-st"></p>
      <p class="small muted" id="ctl-publish-st">En ligne : l'élève scanne le QR de sa copie, ou tape son code sur <b>${esc(siteURL())}#/m</b> (sans nom : seulement le code, les niveaux et le détail ✓/✗). Plus besoin d'étiquettes. Seuls les élèves dont toutes les compétences ont un niveau sont publiés.${!c.qr ? ' <b>Copies imprimées avant le 17/11/2026</b> : leur QR ne contient que le code, les élèves tapent donc leur code sur …/#/m (ou utilise les étiquettes).' : ''}</p>`;
    $('ctl-publish')?.addEventListener('click', async (ev) => {
      const b = ev.currentTarget, st = $('ctl-publish-st'); b.disabled = true; st.className = 'small'; st.textContent = '⏳ Publication…';
      const how = await publishResults(c, done);
      b.disabled = false;
      c.res = { ...(c.res || {}), pub: Date.now() }; ctlSave(c); drawList();
      if (typeof profSyncSoon === 'function') profSyncSoon();
      st.className = how === 'ok' ? 'small ok-t' : 'small warn';
      st.innerHTML = how === 'ok' ? `✔ En ligne (dans 1 à 2 minutes) : QR des copies, ou code tapé sur <b>${esc(siteURL())}#/m</b>. Recommence si tu changes un niveau.`
        : pubFailHTML(c, how);
    });
    tb.querySelectorAll('select').forEach((s) => s.addEventListener('change', () => { const k = c.id + s.dataset.n; edits[k] = edits[k] || {}; edits[k][s.dataset.ci] = s.value; drawTable(); }));
    $('ctl-print-lbl')?.addEventListener('click', () => printLabels(c, done, Number($('ctl-skip').value)));
    // suivi des élèves : chaque question, juste ou fausse, sur le compte de l'élève (les noms restent sur le serveur du suivi)
    $('ctl-suivi')?.addEventListener('click', () => Suivi.envoyerControle($('ctl-suivi-st'), ctlSuiviPayload(c)));
    $('ctl-copy').addEventListener('click', async (ev) => {
      const tsv = [['Élève', 'Code', ...c.k.map((k, i) => `C${i + 1} ${GENS[k]?.label || k}`)].join('\t'), ...rows.map((r) => [r.name, ctlCode(c.id, r.n), ...r.lv.map((l) => (l === 'NN' ? 'non noté' : l))].join('\t'))].join('\n');
      try { await navigator.clipboard.writeText(tsv); ev.target.textContent = '✔ Copié'; } catch (_) { ev.target.textContent = 'Copie impossible'; }
    });
  }
  $('ctl-pick').addEventListener('change', () => { loadRes(ctlFind($('ctl-pick').value)); drawTable(); });
  // Tous les contrôles corrigés de cet appareil, du plus ancien au plus récent, l'un après l'autre
  $('ctl-suivi-all-go')?.addEventListener('click', async (ev) => {
    const b = ev.currentTarget, box = $('ctl-suivi-all-st');
    const list = ctlAll().map((c) => ({ c, p: ctlSuiviPayload(c) })).filter((x) => x.p.copies.length).sort((a, z) => (a.c.d || 0) - (z.c.d || 0));
    if (!list.length) { box.innerHTML = '<p class="small warn">Aucun contrôle corrigé sur cet appareil (il faut des résultats collés dans « Résultats »).</p>'; return; }
    b.disabled = true;
    try {
      box.innerHTML = '<p class="small">⏳ Connexion au suivi…</p>';
      await Suivi.prof(box, 'prof_trimestres', {});            // demande le code prof du suivi une seule fois
      box.innerHTML = list.map((x, i) => `<p class="small"><b>${esc(x.c.id)} · ${esc(x.c.t || '')}</b> <span class="muted">${esc(x.c.c || '')}</span> — <span id="ctl-sa-${i}">en attente</span></p>`).join('');
      let ok = 0;
      for (let i = 0; i < list.length; i++) { const j = await Suivi.envoyerControle($('ctl-sa-' + i), list[i].p); if (j) ok++; }
      box.insertAdjacentHTML('beforeend', `<p class="small ok-t">✔ ${ok} contrôle${ok > 1 ? 's' : ''} sur ${list.length} envoyé${ok > 1 ? 's' : ''}. S'il reste des copies à rattacher, choisis l'élève juste au-dessus.</p>`);
    } catch (e) { box.insertAdjacentHTML('beforeend', `<p class="small warn">⚠ ${esc(e.message)}</p>`); }
    b.disabled = false;
  });
  $('ctl-res').addEventListener('input', drawTable);
  fillPick(ctlAll()[0]?.id);
}
document.addEventListener('DOMContentLoaded', () => { try { if (profOpen()) setupControles(); } catch (e) { /* rien */ } });

/* ---------- Page « Mon contrôle » : #/r/2.ID.n.ver.plan.clés.niveaux.réponses.classe ---------- */
let retourSpec = null, retourCh = '';
const pageOfGen = (k) => { const pg = document.querySelector(`.page [data-gen="${k}"]`)?.closest('.page'); return pg ? `#/${pg.dataset.ch}/${pg.dataset.p}` : ''; };
/** Écrit la bonne réponse en vert dans les cases (la correction met chaque résultat en gras, dans l'ordre des cases),
    seulement si l'exercice l'accepte. Renvoie la réponse courte à afficher en grand ('' si on ne sait pas). */
function retFill(o, q, msg) {
  try {
    if (o._correct !== undefined) { const t = document.createElement('div'); t.innerHTML = o._opts[o._correct]; return t.querySelector('svg') ? '' : t.innerHTML; }
    const ins = [...q.querySelectorAll('.ans')];
    if (!ins.length) return '';
    let vals = [...String(msg).matchAll(/<b>([^<]*)<\/b>/g)].map((m) => (m[1].replace(/[\s\u202f\u00a0]/g, '').match(/^-?\d+(,\d+)?(\/\d+)?$/) || [])[0]).filter(Boolean);
    if (ins.length === 1 && vals.length > 1) vals = [vals[vals.length - 1]];
    if (vals.length !== ins.length) return '';
    const box = document.createElement('div'); box.style.cssText = 'position:absolute;left:-9999px;top:0;width:800px';
    document.body.appendChild(box); box.innerHTML = o.q;
    [...box.querySelectorAll('.ans')].forEach((i, j) => { i.value = vals[j]; });
    const chk = o.check(box); box.remove();
    if (!chk || !chk.ok) return '';
    ins.forEach((i, j) => { i.value = vals[j]; i.classList.add('right'); });
    return ins.length === 1 ? vals[0] : '';
  } catch (e) { return ''; }
}
function routeRetour(spec) {
  const page = document.querySelector('.page[data-p="retour"]'), host = page.querySelector('.retour');
  if (spec === retourSpec) return retourCh;
  retourSpec = spec; retourCh = '';
  const [main] = spec.split('/');
  const [v, id, nS, verS, qS, ksS, lvS, bitsS] = main.split('.');
  const ver = (verS || 's')[0], salt = parseInt((verS || '').slice(1), 10) || 0;
  const keys = (ksS || '').split('+'), n = parseInt(nS, 10);
  const plan = v === '1' ? ctlPlan({ k: keys, q: parseInt(qS, 10) }) : v === '2' ? planParse(qS) : null;
  if (!plan || plan.n.length !== keys.length || !/^[0-9A-Z]{3}$/.test(id || '') || !n || !keys.length) {
    host.innerHTML = '<h1>Lien illisible</h1><p class="lead">Ce QR code n\'a pas pu être lu en entier. Réessaie de le scanner, bien à plat et bien éclairé.</p><p><a class="btn" href="#/">Accueil du site</a></p>';
    return '';
  }
  const levels = keys.map((_, i) => LV1R[(lvS || '')[i]] || '');
  const qs = ctlQuestions(id, n, ver === 'a' ? 'a' : 's', keys, plan, salt);
  const counts = ctlVer(plan, keys, ver === 'a' ? 'a' : 's').n, starts = counts.map((_, i) => counts.slice(0, i).reduce((a, b) => a + b, 0));
  const bitOf = (x) => ((bitsS || '').length === qs.length ? bitsS[starts[x.ci] + x.m] || '-' : '-');
  const tone = { TB: 'ok', MS: 'ok2', MF: 'mid', MI: 'ko' };
  host.innerHTML = `<div class="hero"><p class="kicker">Mon contrôle · ${ctlCode(id, n)}</p><h1>Ton corrigé et tes exercices</h1>
    <p class="lead">Regarde d'abord ton bilan, puis refais les exercices proposés : c'est comme ça qu'une compétence fragile devient acquise.</p></div>
    <div class="card"><h2>Ton bilan</h2><ul class="ctl-bilan">${keys.map((k, i) => {
      const l = levels[i], lab = GENS[k]?.label || 'Notion inconnue';
      const link = GENS[k] ? pageOfGen(k) : '';
      const act = !GENS[k] ? '' : !l ? (link ? `<a class="btn" href="${link}">💪 Je m\'entraîne</a>` : '') : l === 'TB' ? '<span class="ok-t">✔ Bravo !</span>' : link ? `<a class="btn${l === 'MS' ? '' : ' primary'}" href="${link}">${l === 'MS' ? '💪 Je m\'entraîne encore' : '🔁 Je refais ces exercices'}</a>` : '<span class="small muted">Les exercices arrivent bientôt.</span>';
      return `<li><span class="lv lv-${tone[l] || 'none'}">${l || '–'}</span> <b>${esc(lab)}</b> <span class="small muted">${l ? LEVEL_TXT[l] : 'Pas noté cette fois'}</span> ${act}</li>`;
    }).join('')}</ul>
    <p class="small muted">Les exercices sont sur ce site : fais-les jusqu'à réussir sans indice, ton bilan s'améliorera.</p></div>
    <div class="card"><h2>Le corrigé de ton sujet</h2><div class="rq-sum"></div><div class="ctl-ret"></div></div>`;
  const list = host.querySelector('.ctl-ret');
  qs.forEach((x, j) => {
    const sec = document.createElement('section'); sec.className = 'ctl-rq';
    const b = bitOf(x);
    // juste / faux visible d'un coup d'œil : carte bordée de vert ou de rouge
    if (b === '1' || b === '0') sec.classList.add(b === '1' ? 'rq-ok' : 'rq-ko');
    sec.id = 'rq-' + (j + 1);
    // énoncé à gauche (bonnes réponses écrites en vert dans les cases), correction à droite ; l'une sous l'autre sur téléphone
    sec.innerHTML = `<h3><span class="qn">${j + 1}</span> <span class="small muted">${esc(GENS[x.k].label)}</span> ${b === '1' ? '<span class="rq-badge rq-badge-ok">✔ Juste</span>' : b === '0' ? '<span class="rq-badge rq-badge-ko">✘ Faux : regarde la correction</span>' : ''}</h3>
      <div class="rq-grid"><div class="rq-q"><p class="rq-tag">L'énoncé et la bonne réponse</p><div class="ex-q"></div></div>
      <div class="rq-a"><p class="rq-tag">✔ La correction</p><p class="rq-good" hidden></p><div class="rq-why"></div></div></div>`;
    list.appendChild(sec);
    const qd = sec.querySelector('.ex-q'), fb = sec.querySelector('.rq-why'), good = sec.querySelector('.rq-good');
    qd.innerHTML = x.o.q;
    let res = { msg: '' };
    try { res = revealAnswer(x.o, qd) || res; } catch (e) { /* rien */ }
    const short = retFill(x.o, qd, res.msg);
    if (short) { good.innerHTML = 'Réponse : <b>' + short + '</b>'; good.hidden = false; }
    qd.querySelectorAll('input, button').forEach((i) => { i.disabled = true; });
    fb.innerHTML = res.msg || '';
  });
  // en haut du corrigé : une pastille par question (verte juste, rouge faux), qui mène à la question
  const sumBox = host.querySelector('.rq-sum'), marks = qs.map((x) => bitOf(x));
  if (marks.some((m) => m === '0' || m === '1')) {
    const nOk = marks.filter((m) => m === '1').length;
    sumBox.innerHTML = `<p class="small muted">${nOk} question${nOk > 1 ? 's' : ''} juste${nOk > 1 ? 's' : ''} sur ${marks.length}. Touche une pastille pour aller à la question.</p><div class="rq-pills">${marks.map((m, j) => `<a href="#" data-q="${j + 1}" class="rq-pill ${m === '1' ? 'rq-pill-ok' : m === '0' ? 'rq-pill-ko' : ''}">${j + 1} ${m === '1' ? '✔' : m === '0' ? '✘' : ''}</a>`).join('')}</div>`;
    sumBox.querySelectorAll('a').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); document.getElementById('rq-' + a.dataset.q)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
  } else sumBox.remove();
  retourCh = GENS[keys.find((k) => GENS[k])]?.ch || '';
  return retourCh;
}

/* =========================================================
   Contrôle blanc (élèves) : un sujet comme le contrôle sur papier
   - 5 compétences du chapitre (dans l'ordre du cours), 2 questions chacune (une facile, une plus difficile) ;
   - toutes les questions sur la page, sans indice ; l'élève rend sa copie ;
   - bilan par compétence (TB, MS, MF, MI) comme sur la copie papier, corrigé, exercices à refaire.
   ========================================================= */
function makeBlank(root, ch) {
  const keys = Object.keys(GENS).filter((k) => GENS[k].ch === ch && !GENS[k].locked && !isBoard(k));
  let qs = [], comp = [], t0 = 0, timer = null, warned = false;
  const nbC = Math.min(5, keys.length), per = keys.length >= 5 ? 2 : Math.min(3, Math.ceil(10 / Math.max(1, keys.length)));
  function newSubject() {
    comp = shuffle(keys.slice()).slice(0, nbC).sort((a, b) => keys.indexOf(a) - keys.indexOf(b));
    const seen = new Set();
    qs = comp.flatMap((k, ci) => Array.from({ length: per }, (_, m) => ({ k, ci, m, o: levelPick(() => mkQ(k), m === 0 ? 1 : m === per - 1 ? 3 : 2, seen) })));
  }
  const minutes = () => Math.max(10, Math.round(comp.reduce((s, k) => s + ctlT(k) * per, 0) / 5) * 5);
  function tick() {
    const el = root.querySelector('.bl-time'); if (!el) { clearInterval(timer); return; }
    const s = Math.floor((Date.now() - t0) / 1000);
    el.textContent = `⏱ ${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`;
  }
  function render() {
    newSubject(); warned = false;
    root.classList.remove('done');
    root.innerHTML = `<div class="bl-head">
        <div><b>Contrôle blanc</b> · ${comp.length} compétences · ${qs.length} questions · durée conseillée <b>≈ ${minutes()} min</b></div>
        <span class="bl-time" aria-live="off"></span></div>
      <table class="voc bl-grid"><tr><th>Compétence</th><th>Niveau</th></tr>${comp.map((k, ci) => `<tr><td><b>C${ci + 1}</b> · ${GENS[k].label}</td><td class="bl-lv" data-ci="${ci}">—</td></tr>`).join('')}</table>
      <p class="small muted">Comme le jour du contrôle : pas d'indice, une seule réponse par question. Écris tes calculs au brouillon, puis réponds dans les cases.</p>
      <div class="bl-qs">${qs.map((x, j) => `${j === 0 || qs[j - 1].ci !== x.ci ? `<h3 class="bl-ch">C${x.ci + 1} · ${GENS[x.k].label}</h3>` : ''}<section class="bl-q" data-j="${j}"><div class="bl-qh"><span class="qn">${j + 1}</span></div><div class="ex-q"></div><div class="ex-fb"></div></section>`).join('')}</div>
      <p class="bl-warn ex-fb warn" hidden></p>
      <div class="ex-actions"><button type="button" class="btn primary bl-send">📝 Rendre ma copie</button></div>
      <div class="bl-res"></div>`;
    qs.forEach((x, j) => { const q = root.querySelector(`.bl-q[data-j="${j}"] .ex-q`); q.innerHTML = x.o.q; if (x.o.mount) x.o.mount(q); });
    root.querySelector('.bl-send').addEventListener('click', send);
    t0 = Date.now(); clearInterval(timer); timer = setInterval(tick, 1000); tick();
  }
  const answeredQ = (q) => [...q.querySelectorAll('input.ans')].some((i) => i.value.trim()) || !!q.querySelector('.rb:checked') || !!q.dataset.sel;
  function send() {
    const empty = qs.filter((x, j) => !answeredQ(root.querySelector(`.bl-q[data-j="${j}"] .ex-q`))).length;
    const w = root.querySelector('.bl-warn');
    if (empty && !warned) { warned = true; w.hidden = false; w.textContent = `Il reste ${empty} question${empty > 1 ? 's' : ''} sans réponse. Clique encore sur « Rendre ma copie » pour rendre quand même.`; return; }
    w.hidden = true; clearInterval(timer);
    const bits = comp.map(() => '');
    qs.forEach((x, j) => {
      const sec = root.querySelector(`.bl-q[data-j="${j}"]`), q = sec.querySelector('.ex-q'), fb = sec.querySelector('.ex-fb');
      let res = null;
      try { res = answeredQ(q) ? x.o.check(q) : null; } catch (e) { res = null; }
      let ok = !!(res && res.ok), msg = res && typeof res.msg === 'string' ? res.msg : '';
      if (!res || res.retry) { ok = false; msg = questionAnswer(x.o).msg; }
      q.querySelectorAll('input, button').forEach((i) => { i.disabled = true; });
      fb.className = 'ex-fb ' + (ok ? 'ok' : 'ko');
      fb.innerHTML = (ok ? '<strong>✔ Juste.</strong> ' : res ? '<strong>✘ Faux.</strong> ' : '<strong>✘ Pas de réponse.</strong> ') + msg;
      bits[x.ci] += ok ? '1' : '0';
      if (window.Suivi && Suivi.connecte()) try {
        Suivi.log({ src: 'blanc', ch, comp: x.k, ok, essai: 1, aide: 0, ms: null, rep: res ? Suivi.reponse(q) : '(sans réponse)',
          att: ok ? null : Suivi.texte(msg), extra: { q: (Suivi.texte(x.o.q) || '').slice(0, 300), duree: Math.floor((Date.now() - t0) / 1000) } });
      } catch (e) { /* le suivi ne doit jamais gêner le contrôle */ }
      const wk = updateWeak(x.k, ok, false);
      if (wk) refreshWeakBadge(ch);
    });
    const good = bits.join('').split('').filter((b) => b === '1').length, note = Math.round((good / qs.length) * 40) / 2;
    const k = ch + ':controle', prev = stats[k] || {};
    stats[k] = { last: note, best: Math.max(note, prev.best ?? 0), n: (prev.n ?? 0) + 1 }; persist();
    const lv = bits.map((b) => levelFromBits(b));
    const tone = { TB: 'ok', MS: 'ok2', MF: 'mid', MI: 'ko' };
    root.querySelectorAll('.bl-lv').forEach((td) => { const l = lv[+td.dataset.ci]; td.innerHTML = `<span class="lv lv-${tone[l]}">${l}</span>`; });
    const s = Math.floor((Date.now() - t0) / 1000);
    root.querySelector('.bl-res').innerHTML = `<div class="result"><p class="note">${good} / ${qs.length}</p>
      <p>Temps : ${Math.floor(s / 60)} min (conseillé : ${minutes()} min).</p>
      <ul class="ctl-bilan">${comp.map((kk, ci) => { const l = lv[ci], link = pageOfGen(kk);
        return `<li><span class="lv lv-${tone[l]}">${l}</span> <b>${GENS[kk].label}</b> <span class="small muted">${LEVEL_TXT[l]}</span> ${l === 'TB' ? '<span class="ok-t">✔ Bravo !</span>' : link ? `<a class="btn${l === 'MS' ? '' : ' primary'}" href="${link}">${l === 'MS' ? '💪 M\'entraîner encore' : '🔁 Refaire une série'}</a>` : ''}</li>`; }).join('')}</ul>
      <p class="small muted">Le corrigé de chaque question est affiché sous ta réponse.</p></div>`;
    const bt = root.querySelector('.bl-send'); bt.textContent = '🔁 Nouveau sujet'; bt.removeEventListener('click', send); bt.addEventListener('click', () => { render(); root.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    root.classList.add('done');
    root.querySelector('.bl-grid').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  if (!keys.length) { root.innerHTML = '<p>Pas encore de contrôle blanc pour ce chapitre.</p>'; return; }
  render();
}
