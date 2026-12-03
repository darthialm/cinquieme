/* =====================================================================
   MATHCLASH — FIGURES GÉOMÉTRIQUES (SVG calculé, jamais d'image)
   ---------------------------------------------------------------------
   Toutes les figures sont CALCULÉES : un angle de 38° est tracé à 38°,
   les triangles sont construits à partir de leurs angles. On peut donc
   les montrer en classe sans qu'elles mentent.

   Repère : x vers la droite, y vers le HAUT (comme en maths), angles en
   degrés, sens inverse des aiguilles d'une montre, 0° = vers la droite.
   L'échelle est libre (≈ 200 à 300 unités de large) : le cadre est
   calculé tout seul. Les couleurs : 0 jaune, 1 bleu, 2 rouge, 3 vert, 4 violet.

   UTILISATION (dans seances.js) :
     fig: G.fig([ ...éléments... ])                → figure à droite de la question
     choix: [ G.fig([...], {petit:true}), ... ]     → une figure par réponse

   ÉLÉMENTS DE BASE
     G.seg(A, B, {color, pointille, w})            segment [AB]
     G.demi(O, deg, long, {nom, color})            demi-droite d'origine O (nom au bout : "x", "y"…)
     G.droite(A, B, {ext})                         droite (AB), prolongée de chaque côté
     G.arc(O, de, a, r, {label, color, double})    angle de O, de la direction « de » à « a »
                                                   (sens direct), secteur coloré + étiquette ("38°", "?", "1")
     G.droit(O, deg, {taille, color})              symbole d'angle droit entre deg et deg+90
     G.point(P, "A", {dir})                        point nommé (dir = direction de l'étiquette, en degrés)
     G.texte(P, "texte", {color, size})
     G.poly([A, B, C], {fill, color})              polygone
     G.code(A, B, n)                               codage de longueurs égales (n traits)
     G.P(O, deg, r)                                le point à la distance r de O dans la direction deg

   FIGURES TOUTES FAITES (renvoient une liste d'éléments, à mettre dans G.fig)
     G.secantes({angle, d1, arcs, noms})
        deux droites sécantes en O ; « angle » = mesure de l'angle n°1.
        Les 4 angles sont numérotés 1, 2, 3, 4 dans le sens direct à partir de la 1re droite :
        1 et 3 sont opposés par le sommet, 2 et 4 aussi ; 1 et 2 sont adjacents (et supplémentaires).
        arcs: [{n:1, label:"38°", color:0}, {n:3, label:"?", color:1}]
        noms: ["x","y","x'","y'"] (bouts des demi-droites, dans l'ordre 1re, 2e, 1re opposée, 2e opposée)
     G.angles({rayons, arcs, droit, sommet})
        un sommet O et des demi-droites : rayons: [{deg:0, nom:"x"}, {deg:40, nom:"y"}],
        arcs: [{de:0, a:40, label:"40°", color:0}], droit: {deg:0} (angle droit de 0° à 90°), sommet: "O"
     G.triangle({A, B, noms, arcs, codes, base})
        triangle ABC construit avec ses angles en A et en B (C est calculé) ;
        arcs: {A:"45°", B:"45°", C:"?"} (valeur affichée ; un angle de 90° sans étiquette reçoit le symbole droit),
        codes: [["A","C",1], ["B","C",1]] (côtés de même longueur)
     G.paralleles({secante, pente2, arcs, numeros, parallele, noms})
        deux droites (d) (en bas, horizontale) et (d') (en haut) coupées par la sécante (t) en A (sur d) et B (sur d').
        secante : angle de (t) avec (d) (défaut 62°) ; pente2 : inclinaison de (d') (0 = parallèles ; ex. -6 = pas parallèles).
        Angles numérotés en A : 1 (au-dessus de d, à droite de t), 2 (au-dessus, à gauche), 3 (en dessous, à gauche),
        4 (en dessous, à droite) ; en B : 5, 6, 7, 8 dans le même ordre (5 au-dessus de d', à droite de t…).
          → correspondants : 1-5, 2-6, 3-7, 4-8 ; alternes-internes : 1-7, 2-8 ; opposés par le sommet : 1-3, 2-4, 5-7, 6-8.
        Mesures : angle 1 = secante, angle 5 = secante − pente2 ; 2 = 180 − 1, etc.
        arcs: [{n:1, label:"65°", color:0}, {n:5, label:"?", color:1}] ; numeros: true (affiche 1 à 8) ;
        parallele: true (code « // » sur les deux droites) ; noms: false pour cacher (d), (d'), (t)
   ===================================================================== */
(function () {
  "use strict";
  const C = { trait: "#e8ecff", doux: "#9aa6cf", fond: "#0f1630", c: ["#ffc93c", "#3fa7ff", "#ff5d73", "#2fd18b", "#c084fc"] };
  const rad = d => d * Math.PI / 180, f = n => (+n).toFixed(2);
  const P = (O, deg, r) => [O[0] + r * Math.cos(rad(deg)), O[1] + r * Math.sin(rad(deg))];
  const dirDeg = (A, B) => Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI;
  const Y = p => [p[0], -p[1]]; // repère mathématique → SVG
  const el = (pts, draw) => ({ pts, draw });
  const col = c => typeof c === "number" ? C.c[c % C.c.length] : (c || C.trait);
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  function txt(p, s, u, o = {}) {
    const q = Y(p);
    return `<text x="${f(q[0])}" y="${f(q[1])}" font-size="${f((o.size || 25) * u)}" fill="${o.color ? col(o.color) : "#fff"}" stroke="${C.fond}" stroke-width="${f(6 * u)}" paint-order="stroke" stroke-linejoin="round" font-weight="700" text-anchor="middle" dominant-baseline="central"${o.italic ? ' font-style="italic"' : ""}>${esc(s)}</text>`;
  }

  const G = {
    C, P,
    seg(A, B, o = {}) {
      return el([A, B], u => { const a = Y(A), b = Y(B);
        return `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${col(o.color)}" stroke-width="${f((o.w || 3.2) * u)}" stroke-linecap="round"${o.pointille ? ` stroke-dasharray="${f(7 * u)} ${f(6 * u)}"` : ""}/>`; });
    },
    demi(O, deg, long, o = {}) {
      const B = P(O, deg, long), out = [G.seg(O, B, o)];
      if (o.nom) out.push(G.texte(P(O, deg, long + 20), o.nom, { italic: true }));
      return out;
    },
    droite(A, B, o = {}) {
      const L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, e = o.ext != null ? o.ext : 0.25 * L, d = dirDeg(A, B);
      return G.seg(P(A, d + 180, e), P(B, d, e), o);
    },
    texte(p, s, o = {}) { return el([p], u => txt(p, s, u, o)); },
    point(p, nom, o = {}) {
      const d = o.dir != null ? o.dir : 45, lp = P(p, d, 22);
      return el([p, lp], u => { const q = Y(p); return `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(4 * u)}" fill="${C.trait}"/>` + (nom ? txt(lp, nom, u, o) : ""); });
    },
    poly(pts, o = {}) {
      return el(pts, u => `<path d="M${pts.map(p => Y(p).map(f).join(" ")).join(" L")} Z" fill="${o.fill ? col(o.fill) : "none"}" fill-opacity="${o.fill ? 0.18 : 0}" stroke="${col(o.color)}" stroke-width="${f((o.w || 3.2) * u)}" stroke-linejoin="round"/>`);
    },
    arc(O, de, a, r, o = {}) {
      let span = ((a - de) % 360 + 360) % 360; if (span === 0) span = 360;
      const mid = de + span / 2, lr = o.labR != null ? o.labR : r + 24;
      const pts = [O, P(O, de, r + 6), P(O, mid, lr + 12), P(O, de + span, r + 6)];
      return el(pts, u => {
        const c = col(o.color != null ? o.color : 0), o2 = Y(O), large = span > 180 ? 1 : 0;
        const arcPath = rr => { const s = Y(P(O, de, rr)), e = Y(P(O, de + span, rr)); return `M${f(s[0])} ${f(s[1])} A${f(rr)} ${f(rr)} 0 ${large} 0 ${f(e[0])} ${f(e[1])}`; };
        let out = `<path d="M${f(o2[0])} ${f(o2[1])} L${arcPath(r).slice(1)} Z" fill="${c}" fill-opacity="0.28" stroke="none"/>`;
        out += `<path d="${arcPath(r)}" fill="none" stroke="${c}" stroke-width="${f(3.2 * u)}"/>`;
        if (o.double) out += `<path d="${arcPath(r + 5 * u)}" fill="none" stroke="${c}" stroke-width="${f(2.2 * u)}"/>`;
        if (o.label != null && o.label !== "") out += txt(P(O, mid, lr), o.label, u, { color: o.color != null ? o.color : 0, size: o.size });
        return out;
      });
    },
    droit(O, deg, o = {}) {
      const s = o.taille || 14, a = P(O, deg, s), b = P(a, deg + 90, s), c = P(O, deg + 90, s);
      return el([O, a, b, c], u => `<path d="M${[a, b, c].map(p => Y(p).map(f).join(" ")).join(" L")}" fill="none" stroke="${col(o.color)}" stroke-width="${f(3 * u)}"/>`);
    },
    code(A, B, n = 1, o = {}) {
      const M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], d = dirDeg(A, B), out = [];
      for (let i = 0; i < n; i++) { const c = P(M, d, (i - (n - 1) / 2) * 6); out.push(G.seg(P(c, d + 70, 7), P(c, d - 110, 7), { w: 2, color: o.color })); }
      return out;
    },

    /* ---------- figures toutes faites ---------- */
    secantes(o = {}) {
      const O = o.O || [0, 0], a = o.angle, d1 = o.d1 != null ? o.d1 : -12, L = o.long || 125, r = o.r || 48;
      const dirs = [d1, d1 + a, d1 + 180, d1 + 180 + a];
      const out = [G.seg(P(O, dirs[0], L), P(O, dirs[2], L)), G.seg(P(O, dirs[1], L), P(O, dirs[3], L))];
      const sect = n => [dirs[n - 1], n === 4 ? d1 + 360 : dirs[n]];
      for (const ar of (o.arcs || [])) { const [de, to] = sect(ar.n); out.unshift(G.arc(O, de, to, ar.r || r, ar)); }
      (o.noms || []).forEach((nm, i) => { if (nm) out.push(G.texte(P(O, dirs[i], L + 20), nm, { italic: true })); });
      if (o.sommet) out.push(G.point(O, o.sommet, { dir: o.dirSommet != null ? o.dirSommet : d1 + 180 + a + (180 - a) / 2 }));
      return out;
    },
    angles(o = {}) {
      const O = o.O || [0, 0], L = o.long || 130, out = [];
      for (const ar of (o.arcs || [])) out.push(G.arc(O, ar.de, ar.a, ar.r || 46, ar));
      for (const ry of (o.rayons || [])) out.push(...G.demi(O, ry.deg, ry.long || L, ry));
      if (o.droit) out.push(G.droit(O, o.droit.deg, Object.assign({ taille: 18 }, o.droit)));
      if (o.sommet) out.push(G.point(O, o.sommet, { dir: o.dirSommet != null ? o.dirSommet : 225 }));
      return out;
    },
    triangle(o = {}) {
      const a = o.A, b = o.B, base = o.base || 220, noms = o.noms || ["A", "B", "C"];
      const A = [0, 0], B = [base, 0], t = base * Math.sin(rad(b)) / Math.sin(rad(a + b)), Cp = P(A, a, t);
      const V = { [noms[0]]: A, [noms[1]]: B, [noms[2]]: Cp }, ang = { [noms[0]]: a, [noms[1]]: b, [noms[2]]: 180 - a - b };
      const G0 = [(A[0] + B[0] + Cp[0]) / 3, (A[1] + B[1] + Cp[1]) / 3];
      const order = [A, B, Cp], out = [G.poly(order, { fill: o.fill })];
      const r = o.r || Math.min(40, base * 0.17);
      noms.forEach((nm, i) => {
        const v = order[i], nx = order[(i + 1) % 3], pv = order[(i + 2) % 3];
        const lab = o.arcs && o.arcs[nm];
        const m = Math.min(Math.hypot(nx[0] - v[0], nx[1] - v[1]), Math.hypot(pv[0] - v[0], pv[1] - v[1])), rv = Math.min(r, m * 0.3), lr = Math.min(rv + 26, m * 0.45);
        if (Math.abs(ang[nm] - 90) < 1e-6 && (lab == null || lab === "droit")) out.push(G.droit(v, dirDeg(v, nx), { taille: 14 }));
        else if (lab != null) out.push(G.arc(v, dirDeg(v, nx), dirDeg(v, pv), rv, { label: lab, color: (o.couleurs && o.couleurs[nm] != null) ? o.couleurs[nm] : i, labR: lr }));
        if (nm) out.push(G.point(v, nm, { dir: dirDeg(G0, v) }));
      });
      for (const [p, q, n] of (o.codes || [])) out.push(...G.code(V[p], V[q], n || 1));
      return out;
    },

    paralleles(o = {}) {
      const s = o.secante != null ? o.secante : 62, t = o.pente2 || 0, e = o.ecart || 120, L = o.long || 175, r = o.r || 30;
      const A = [0, 0], k = Math.cos(rad(t)) * e / Math.sin(rad(s - t)), B = P(A, s, k);
      const cx = B[0] / 2, ct = Math.cos(rad(t));
      const out = [
        G.seg([cx - L, 0], [cx + L, 0]),
        G.seg(P(B, t, (cx - L - B[0]) / ct), P(B, t, (cx + L - B[0]) / ct)),
        G.seg(P(A, s + 180, 70), P(B, s, 70))
      ];
      const dirs = { A: [0, s, 180, 180 + s, 360], B: [t, s, t + 180, s + 180, t + 360] };
      const sect = n => { const p = n <= 4 ? "A" : "B", i = (n - 1) % 4; return [p === "A" ? A : B, dirs[p][i], dirs[p][i + 1]]; };
      for (const ar of (o.arcs || [])) { const [V, de, a] = sect(ar.n); out.unshift(G.arc(V, de, a, ar.r || r + 8, ar)); }
      if (o.numeros) for (let n = 1; n <= 8; n++) { const [V, de, a] = sect(n); out.push(G.texte(P(V, (de + a) / 2, r + 4), String(n), { size: 22, color: 4 })); }
      if (o.parallele && !t) for (const y of [0, e]) { const x = cx + L * 0.62; out.push(G.seg([x, y], [x - 10, y + 7], { w: 2.6 }), G.seg([x, y], [x - 10, y - 7], { w: 2.6 }), G.seg([x - 9, y], [x - 19, y + 7], { w: 2.6 }), G.seg([x - 9, y], [x - 19, y - 7], { w: 2.6 })); }
      if (o.noms !== false) {
        out.push(G.texte([cx + L + 20, 0], "(d)"), G.texte(P(B, t, (cx + L - B[0]) / ct + 24), "(d')"), G.texte(P(B, s, 92), "(t)"));
      }
      return out;
    },

    /** Assemble la figure : cadre calculé, traits et textes à la même taille apparente */
    fig(parts, o = {}) {
      const flat = [].concat(...[parts].flat(Infinity)).filter(Boolean);
      const xs = [], ys = [];
      for (const e of flat) for (const p of e.pts) { xs.push(p[0]); ys.push(p[1]); }
      let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const pad = Math.max(x1 - x0, y1 - y0) * 0.06 + 4; x0 -= pad; x1 += pad; y0 -= pad; y1 += pad;
      const w = x1 - x0, h = y1 - y0, u = Math.max(w, h) / 300;
      return `<svg class="mcfig${o.petit ? " petit" : ""}" xmlns="http://www.w3.org/2000/svg" viewBox="${f(x0)} ${f(-y1)} ${f(w)} ${f(h)}" role="img" aria-label="${esc(o.titre || "figure")}">${flat.map(e => e.draw(u)).join("")}</svg>`;
    }
  };
  window.MC_FIG = G;
})();
