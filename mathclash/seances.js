/* =====================================================================
   MATHCLASH — SÉANCES DE QUESTIONS
   ---------------------------------------------------------------------
   Une séance = une liste de questions préparées pour un cours précis.
   Dans le jeu : bouton « 📚 » en haut de l'écran → recherche (« demain »,
   « angles », « N7 »…) → clic. Les questions passent dans l'ordre, puis le
   jeu repasse aux questions tirées au hasard (thèmes des Réglages).
   Aperçu de toutes les questions avec leurs réponses :
     mathclash/index.html?apercu=<id>        (ou ?apercu=tout)
   Lien direct vers une séance :  mathclash/index.html?mode=screen&seance=<id>

   AJOUTER UNE SÉANCE (pour le professeur ou une IA) — copier ce modèle :

   S({
     id: "angles-relations",              // unique, en minuscules, sans espace
     date: "2026-12-02",                  // jour du cours (AAAA-MM-JJ) : la séance de « demain » est proposée en premier
     chapitre: "Angles",
     titre: "Angles : adjacents, opposés par le sommet…",
     mots: "N7 séance 2 adjacents opposés",   // mots-clés pour la recherche (n° du classeur, notions…)
     questions: [
       {
         q: "Texte de la question (HTML permis : <b>, <br>, fr(3,4) pour une fraction)",
         fig: G.fig([ ... ]),             // facultatif : figure calculée (voir figures.js), jamais d'image
         choix: ["bonne réponse", "piège 1", "piège 2", "piège 3"],   // 2 à 4 réponses (texte ou G.fig([...], {petit:true}))
         bonne: 0,                        // indice de la bonne réponse dans « choix » (0 = la 1re)
         ordre: true,                     // facultatif : garder l'ordre (Vrai/Faux, Oui/Non…) ; sinon mélangé
         sol: "Correction courte, affichée à la révélation (HTML permis, figure permise)"
       },
     ]
   });

   RÈGLES POUR DE BONNES QUESTIONS
   - Une seule bonne réponse, sans ambiguïté ; les pièges viennent des erreurs fréquentes des élèves.
   - Figures : TOUJOURS avec MC_FIG (figures.js), aux vraies mesures. Réfléchir à ce que la figure doit montrer
     (et à ce qu'elle ne doit PAS donner : pas de symbole d'angle droit si la question demande de trouver l'angle droit).
   - Pas de prénom d'élève (le site est public).
   - Après un ajout : ouvrir ?apercu=<id> pour vérifier chaque figure et chaque réponse ;
     la console signale les erreurs de format (MC_verifierSeances()).
   ===================================================================== */
(function () {
  "use strict";
  const G = window.MC_FIG;
  const fr = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
  window.MC_SEANCES = window.MC_SEANCES || [];
  const S = s => window.MC_SEANCES.push(s);

  /* =================================================================
     ANGLES · séance 2 (classeur N7) — relations entre deux angles,
     puis retour sur la nature des triangles
     ================================================================= */
  S({
    id: "angles-relations",
    date: "2026-12-02",
    chapitre: "Angles",
    titre: "Angles : adjacents, opposés par le sommet, complémentaires, supplémentaires · nature des triangles",
    mots: "N7 séance 2 angles adjacents opposés sommet complémentaires supplémentaires triangle nature isocèle équilatéral rectangle",
    questions: [
      {
        q: "Les deux angles colorés sont…",
        fig: G.fig(G.secantes({ angle: 50, arcs: [{ n: 1, color: 0 }, { n: 3, color: 0 }] })),
        choix: ["opposés par le sommet", "adjacents", "complémentaires", "supplémentaires"], bonne: 0,
        sol: "Ils ont le même sommet et leurs côtés sont dans le prolongement l'un de l'autre (deux droites sécantes) : ils sont <b>opposés par le sommet</b>."
      },
      {
        q: "Les angles xÔy et yÔz sont…",
        fig: G.fig(G.angles({ sommet: "O", rayons: [{ deg: -10, nom: "x" }, { deg: 30, nom: "y" }, { deg: 100, nom: "z" }],
          arcs: [{ de: -10, a: 30, label: "40°", color: 0 }, { de: 30, a: 100, label: "70°", color: 1, r: 46 }] })),
        choix: ["adjacents", "opposés par le sommet", "complémentaires", "supplémentaires"], bonne: 0,
        sol: "Même sommet O, un côté commun [Oy), et ils sont de part et d'autre de [Oy) : ils sont <b>adjacents</b>. (40° + 70° = 110° : ni 90°, ni 180°.)"
      },
      {
        q: "Les angles xÔy et xÔz sont-ils adjacents ?",
        fig: G.fig(G.angles({ sommet: "O", rayons: [{ deg: 0, nom: "x" }, { deg: 35, nom: "y" }, { deg: 80, nom: "z" }],
          arcs: [{ de: 0, a: 80, color: 1, r: 58, label: "" }, { de: 0, a: 35, color: 0, r: 34, label: "" }] })),
        choix: ["Oui", "Non : ils ne sont pas de part et d'autre de leur côté commun", "Non : ils n'ont pas le même sommet", "Non : ils n'ont aucun côté commun"],
        bonne: 1, ordre: true,
        sol: "Ils ont le même sommet O et le côté commun [Ox), mais ils sont du <b>même côté</b> de [Ox) : l'un est à l'intérieur de l'autre. Ils ne sont <b>pas adjacents</b>."
      },
      {
        q: "Deux droites sont sécantes. Combien mesure l'angle marqué « ? » ?",
        fig: G.fig(G.secantes({ angle: 38, arcs: [{ n: 1, label: "38°", color: 0 }, { n: 3, label: "?", color: 1 }] })),
        choix: ["38°", "142°", "52°", "180°"], bonne: 0,
        sol: "Les deux angles sont <b>opposés par le sommet</b> : ils ont la même mesure, <b>38°</b>."
      },
      {
        q: "Deux droites sont sécantes. Combien mesure l'angle marqué « ? » ?",
        fig: G.fig(G.secantes({ angle: 125, d1: -20, arcs: [{ n: 1, label: "125°", color: 0, r: 34 }, { n: 2, label: "?", color: 1, r: 44 }] })),
        choix: ["55°", "125°", "65°", "235°"], bonne: 0,
        sol: "Les deux angles sont adjacents et forment un angle plat : ils sont <b>supplémentaires</b>. 180° − 125° = <b>55°</b>."
      },
      {
        q: "L'angle xÔz est droit. Combien mesure l'angle yÔz ?",
        fig: G.fig(G.angles({ sommet: "O", rayons: [{ deg: 0, nom: "x" }, { deg: 34, nom: "y" }, { deg: 90, nom: "z" }], droit: { deg: 0 },
          arcs: [{ de: 0, a: 34, label: "34°", color: 0, r: 50 }, { de: 34, a: 90, label: "?", color: 1, r: 50 }] })),
        choix: ["56°", "146°", "66°", "34°"], bonne: 0,
        sol: "xÔy et yÔz forment l'angle droit xÔz : ils sont <b>complémentaires</b>. 90° − 34° = <b>56°</b>."
      },
      {
        q: "Deux angles sont <b>complémentaires</b> quand la somme de leurs mesures est égale à…",
        choix: ["90°", "180°", "360°", "100°"], bonne: 0,
        sol: "Complémentaires : la somme fait <b>90°</b> (un angle droit). Supplémentaires : 180° (un angle plat)."
      },
      {
        q: "Un angle mesure 117°. Combien mesure un angle qui lui est <b>supplémentaire</b> ?",
        choix: ["63°", "73°", "243°", "117°"], bonne: 0,
        sol: "Supplémentaires : la somme fait 180°. 180° − 117° = <b>63°</b>. (Deux angles supplémentaires ne sont pas forcément côte à côte.)"
      },
      {
        q: "Vrai ou faux ? Deux angles opposés par le sommet ont toujours la même mesure.",
        choix: ["Vrai", "Faux"], bonne: 0, ordre: true,
        sol: "<b>Vrai</b> : c'est une propriété du cours. Deux angles opposés par le sommet sont égaux."
      },
      {
        q: "Sur quelle figure les deux angles colorés sont-ils <b>adjacents</b> ?",
        choix: [
          G.fig(G.angles({ rayons: [{ deg: 0 }, { deg: 45 }, { deg: 110 }], arcs: [{ de: 0, a: 45, color: 0 }, { de: 45, a: 110, color: 1 }] }), { petit: true }),
          G.fig(G.angles({ rayons: [{ deg: 0 }, { deg: 40 }, { deg: 95 }], arcs: [{ de: 0, a: 95, color: 1, r: 52 }, { de: 0, a: 40, color: 0, r: 30 }] }), { petit: true }),
          G.fig(G.secantes({ angle: 55, long: 100, arcs: [{ n: 1, color: 0 }, { n: 3, color: 1 }] }), { petit: true }),
          G.fig(G.angles({ rayons: [{ deg: 0 }, { deg: 40 }, { deg: 80 }, { deg: 125 }], arcs: [{ de: 0, a: 40, color: 0 }, { de: 80, a: 125, color: 1 }] }), { petit: true })
        ],
        bonne: 0,
        sol: "Adjacents : <b>même sommet</b>, un <b>côté commun</b>, et <b>de part et d'autre</b> de ce côté. Sur les autres figures : un angle est à l'intérieur de l'autre ; les angles sont opposés par le sommet ; les angles n'ont pas de côté commun."
      },
      {
        q: "Quelle est la nature du triangle ABC ?",
        fig: G.fig(G.triangle({ A: 45, B: 45, arcs: { A: "45°", B: "45°", C: "?" } })),
        choix: ["rectangle et isocèle", "équilatéral", "rectangle, mais pas isocèle", "isocèle, mais pas rectangle"], bonne: 0,
        sol: "Ĉ = 180° − 45° − 45° = 90° : le triangle est <b>rectangle</b> en C. Il a deux angles égaux : il est aussi <b>isocèle</b> (en C)."
      },
      {
        q: "Quelle est la nature du triangle ABC ?",
        fig: G.fig(G.triangle({ A: 70, B: 40, arcs: { A: "70°", B: "40°" } })),
        choix: ["isocèle", "équilatéral", "rectangle", "quelconque"], bonne: 0,
        sol: "Ĉ = 180° − 70° − 40° = 70° : Â = Ĉ, le triangle a deux angles égaux, il est <b>isocèle</b> (en B)."
      },
      {
        q: "Quelle est la nature du triangle ABC ?",
        fig: G.fig(G.triangle({ A: 60, B: 60, arcs: { A: "60°", B: "60°" } })),
        choix: ["équilatéral", "rectangle", "isocèle, mais pas équilatéral", "quelconque"], bonne: 0,
        sol: "Ĉ = 180° − 60° − 60° = 60° : les trois angles sont égaux, le triangle est <b>équilatéral</b>."
      },
      {
        q: "Quelle est la nature du triangle ABC ?",
        fig: G.fig(G.triangle({ A: 30, B: 60, base: 240, arcs: { A: "30°", B: "60°", C: "?" } })),
        choix: ["rectangle", "isocèle", "équilatéral", "quelconque"], bonne: 0,
        sol: "Ĉ = 180° − 30° − 60° = 90° : le triangle est <b>rectangle</b> en C (et pas isocèle : ses trois angles sont différents)."
      }
    ]
  });

  /* ---------- Vérification du format (résultat dans la console et dans le sélecteur) ---------- */
  window.MC_verifierSeances = function () {
    const err = [], ids = new Set();
    for (const s of window.MC_SEANCES) {
      const where = `séance « ${s.id || "?"} »`;
      if (!s.id || !/^[a-z0-9-]+$/.test(s.id)) err.push(`${where} : id manquant ou invalide`);
      if (ids.has(s.id)) err.push(`${where} : id en double`); ids.add(s.id);
      if (s.date && !/^\d{4}-\d{2}-\d{2}$/.test(s.date)) err.push(`${where} : date au format AAAA-MM-JJ`);
      if (!s.titre) err.push(`${where} : titre manquant`);
      if (!Array.isArray(s.questions) || !s.questions.length) { err.push(`${where} : aucune question`); continue; }
      s.questions.forEach((q, i) => {
        const w = `${where}, question ${i + 1}`;
        if (!q.q) err.push(`${w} : texte manquant`);
        if (!Array.isArray(q.choix) || q.choix.length < 2 || q.choix.length > 4) err.push(`${w} : il faut 2 à 4 choix`);
        else if (new Set(q.choix).size !== q.choix.length) err.push(`${w} : deux choix identiques`);
        if (!Number.isInteger(q.bonne) || !q.choix || q.bonne < 0 || q.bonne >= q.choix.length) err.push(`${w} : « bonne » doit être l'indice d'un choix`);
      });
    }
    if (err.length) console.warn("MathClash — séances à corriger :\n" + err.join("\n"));
    return err;
  };
})();
