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

  /* =================================================================
     ANGLES — alternes-internes et correspondants (2 droites + 1 sécante)
     Numérotation des figures : 1 à 4 en A (sur d), 5 à 8 en B (sur d') ;
     correspondants 1-5, 2-6, 3-7, 4-8 ; alternes-internes 1-7, 2-8.
     ================================================================= */
  const PA = (o, petit) => G.fig(G.paralleles(Object.assign({ noms: !petit }, o)), petit ? { petit: true } : {});
  S({
    id: "angles-alternes-correspondants",
    chapitre: "Angles",
    titre: "Angles alternes-internes et correspondants",
    mots: "N7 séance 2 alternes internes correspondants sécante parallèles droites",
    questions: [
      {
        q: "Les deux angles colorés sont…",
        fig: PA({ arcs: [{ n: 1, color: 0 }, { n: 5, color: 0 }] }),
        choix: ["correspondants", "alternes-internes", "opposés par le sommet", "adjacents"], bonne: 0,
        sol: "Ils sont <b>du même côté</b> de la sécante (t) et <b>à la même place</b> par rapport à chaque droite (au-dessus) : ils sont <b>correspondants</b>."
      },
      {
        q: "Les deux angles colorés sont…",
        fig: PA({ arcs: [{ n: 1, color: 0 }, { n: 7, color: 1 }] }),
        choix: ["alternes-internes", "correspondants", "opposés par le sommet", "adjacents"], bonne: 0,
        sol: "Ils sont <b>de part et d'autre</b> de la sécante (alternes) et <b>entre</b> les deux droites (internes) : ils sont <b>alternes-internes</b>."
      },
      {
        q: "Les deux angles colorés sont…",
        fig: PA({ secante: 70, arcs: [{ n: 4, color: 0 }, { n: 8, color: 1 }] }),
        choix: ["correspondants", "alternes-internes", "opposés par le sommet", "supplémentaires"], bonne: 0,
        sol: "Même côté de (t), même place (en dessous de chaque droite) : <b>correspondants</b>."
      },
      {
        q: "Les deux angles colorés sont…",
        fig: PA({ secante: 55, arcs: [{ n: 2, color: 0 }, { n: 8, color: 1 }] }),
        choix: ["alternes-internes", "correspondants", "adjacents", "opposés par le sommet"], bonne: 0,
        sol: "De part et d'autre de (t), et tous les deux entre (d) et (d') : <b>alternes-internes</b>."
      },
      {
        q: "Attention au piège ! Les deux angles colorés sont…",
        fig: PA({ arcs: [{ n: 1, color: 0 }, { n: 3, color: 1 }] }),
        choix: ["opposés par le sommet", "alternes-internes", "correspondants", "adjacents"], bonne: 0,
        sol: "Ils ont le <b>même sommet</b> A : ce ne sont pas des angles « entre deux droites ». Ils sont <b>opposés par le sommet</b>."
      },
      {
        q: "Quel angle est <b>correspondant</b> à l'angle 2 ?",
        fig: PA({ secante: 60, numeros: true }),
        choix: ["6", "8", "4", "5"], bonne: 0,
        sol: "L'angle 2 est au-dessus de (d), à gauche de (t). Son correspondant est à la même place autour de B : l'angle <b>6</b>."
      },
      {
        q: "Quel angle est <b>alterne-interne</b> avec l'angle 1 ?",
        fig: PA({ secante: 60, numeros: true }),
        choix: ["7", "5", "3", "8"], bonne: 0,
        sol: "L'angle 1 est entre les droites, à droite de (t). Son alterne-interne est entre les droites, <b>de l'autre côté</b> de (t) : l'angle <b>7</b>."
      },
      {
        q: "Quel angle est <b>correspondant</b> à l'angle 4 ?",
        fig: PA({ secante: 60, numeros: true }),
        choix: ["8", "6", "2", "7"], bonne: 0,
        sol: "L'angle 4 est sous (d), à droite de (t) ; son correspondant est sous (d'), à droite de (t) : l'angle <b>8</b>."
      },
      {
        q: "(d) et (d') sont parallèles. Combien mesure l'angle marqué « ? » ?",
        fig: PA({ secante: 65, parallele: true, arcs: [{ n: 1, label: "65°", color: 0 }, { n: 5, label: "?", color: 1 }] }),
        choix: ["65°", "115°", "25°", "130°"], bonne: 0,
        sol: "Les angles sont <b>correspondants</b> et les droites sont <b>parallèles</b> : ils ont la même mesure, <b>65°</b>."
      },
      {
        q: "(d) et (d') sont parallèles. Combien mesure l'angle marqué « ? » ?",
        fig: PA({ secante: 70, parallele: true, arcs: [{ n: 2, label: "110°", color: 0 }, { n: 8, label: "?", color: 1 }] }),
        choix: ["110°", "70°", "20°", "250°"], bonne: 0,
        sol: "Les angles sont <b>alternes-internes</b> et les droites sont <b>parallèles</b> : ils sont égaux, <b>110°</b>."
      },
      {
        q: "Ici, (d) et (d') <b>ne sont pas</b> parallèles. Les angles colorés sont-ils correspondants ?",
        fig: PA({ secante: 60, pente2: -9, arcs: [{ n: 1, color: 0 }, { n: 5, color: 1 }] }),
        choix: ["Oui", "Non, car les droites ne sont pas parallèles", "Non, ils sont alternes-internes", "Non, ils sont opposés par le sommet"], bonne: 0, ordre: true,
        sol: "<b>Oui</b> : « correspondants » ne dépend que de la <b>position</b> des angles. Les droites n'ont pas besoin d'être parallèles."
      },
      {
        q: "(d) et (d') ne sont pas parallèles. L'angle marqué « ? » mesure-t-il 60° ?",
        fig: PA({ secante: 60, pente2: -9, arcs: [{ n: 1, label: "60°", color: 0 }, { n: 5, label: "?", color: 1 }] }),
        choix: ["Non, rien ne le garantit : les droites ne sont pas parallèles", "Oui, car les angles sont correspondants", "Oui, car les angles sont alternes-internes", "Non, il mesure forcément 120°"], bonne: 0, ordre: true,
        sol: "Des angles correspondants ne sont égaux <b>que si les droites sont parallèles</b>. Ici, il mesure 69° : il n'est pas égal à 60°."
      },
      {
        q: "Les droites (d) et (d') sont-elles parallèles ?",
        fig: PA({ secante: 70, pente2: -5, arcs: [{ n: 1, label: "70°", color: 0 }, { n: 7, label: "75°", color: 1 }] }),
        choix: ["Non : les angles alternes-internes ne sont pas égaux", "Oui : les angles sont alternes-internes", "Oui : les angles sont presque égaux", "On ne peut pas savoir"], bonne: 0, ordre: true,
        sol: "Si les droites étaient parallèles, ces angles alternes-internes seraient égaux. 70° ≠ 75° : les droites <b>ne sont pas parallèles</b>."
      },
      {
        q: "Les droites (d) et (d') sont-elles parallèles ?",
        fig: PA({ secante: 58, arcs: [{ n: 1, label: "58°", color: 0 }, { n: 7, label: "58°", color: 1 }] }),
        choix: ["Oui : les angles alternes-internes sont égaux", "Non : il faudrait des angles correspondants", "On ne peut pas savoir sans règle", "Non : 58° n'est pas un angle droit"], bonne: 0, ordre: true,
        sol: "Propriété du cours : si deux angles alternes-internes sont <b>égaux</b>, alors les droites sont <b>parallèles</b>."
      }
    ]
  });

  /* =================================================================
     ANGLES — tous réunis : adjacents, opposés, complémentaires,
     supplémentaires, alternes-internes, correspondants
     ================================================================= */
  S({
    id: "angles-tous-reunis",
    chapitre: "Angles",
    titre: "Angles : tous réunis (adjacents, opposés, complémentaires, supplémentaires, alternes-internes, correspondants)",
    mots: "révision évaluation angles adjacents opposés complémentaires supplémentaires alternes internes correspondants mélange",
    questions: [
      {
        q: "Les angles 1 et 2 sont…",
        fig: G.fig(G.secantes({ angle: 55, arcs: [{ n: 1, label: "1", color: 0 }, { n: 2, label: "2", color: 1 }] })),
        choix: ["adjacents et supplémentaires", "opposés par le sommet", "alternes-internes", "adjacents et complémentaires"], bonne: 0,
        sol: "Même sommet, un côté commun, de part et d'autre : <b>adjacents</b>. Ensemble, ils forment un angle plat : <b>supplémentaires</b>."
      },
      {
        q: "Les deux angles colorés sont…",
        fig: PA({ secante: 66, arcs: [{ n: 2, color: 0 }, { n: 6, color: 1 }] }),
        choix: ["correspondants", "alternes-internes", "opposés par le sommet", "adjacents"], bonne: 0,
        sol: "Même côté de la sécante, même place par rapport à chaque droite : <b>correspondants</b>."
      },
      {
        q: "Les angles xÔy et yÔz sont…",
        fig: G.fig(G.angles({ sommet: "O", rayons: [{ deg: 0, nom: "x" }, { deg: 35, nom: "y" }, { deg: 90, nom: "z" }], droit: { deg: 0 },
          arcs: [{ de: 0, a: 35, label: "35°", color: 0, r: 52 }, { de: 35, a: 90, label: "55°", color: 1, r: 52 }] })),
        choix: ["adjacents et complémentaires", "adjacents et supplémentaires", "opposés par le sommet", "correspondants"], bonne: 0,
        sol: "Côté commun [Oy), de part et d'autre : <b>adjacents</b>. 35° + 55° = 90° : <b>complémentaires</b>."
      },
      {
        q: "Les deux angles colorés sont…",
        fig: PA({ secante: 58, arcs: [{ n: 1, color: 0 }, { n: 7, color: 1 }] }),
        choix: ["alternes-internes", "correspondants", "adjacents", "opposés par le sommet"], bonne: 0,
        sol: "De part et d'autre de la sécante et entre les deux droites : <b>alternes-internes</b>."
      },
      {
        q: "Sur quelle figure les angles colorés sont-ils <b>alternes-internes</b> ?",
        choix: [
          PA({ arcs: [{ n: 1, color: 0 }, { n: 7, color: 1 }] }, true),
          PA({ arcs: [{ n: 1, color: 0 }, { n: 5, color: 1 }] }, true),
          PA({ arcs: [{ n: 1, color: 0 }, { n: 3, color: 1 }] }, true),
          PA({ arcs: [{ n: 1, color: 0 }, { n: 6, color: 1 }] }, true)
        ], bonne: 0,
        sol: "Alternes-internes : de part et d'autre de la sécante, <b>entre</b> les deux droites. Les autres : correspondants, opposés par le sommet, et deux angles qui ne sont ni l'un ni l'autre."
      },
      {
        q: "Sur quelle figure les angles colorés sont-ils <b>correspondants</b> ?",
        choix: [
          PA({ secante: 70, arcs: [{ n: 4, color: 0 }, { n: 8, color: 1 }] }, true),
          PA({ secante: 70, arcs: [{ n: 2, color: 0 }, { n: 8, color: 1 }] }, true),
          PA({ secante: 70, arcs: [{ n: 2, color: 0 }, { n: 4, color: 1 }] }, true),
          PA({ secante: 70, arcs: [{ n: 4, color: 0 }, { n: 7, color: 1 }] }, true)
        ], bonne: 0,
        sol: "Correspondants : même côté de la sécante, même place par rapport à chaque droite (ici : en dessous, à droite)."
      },
      {
        q: "Deux angles adjacents qui forment ensemble un angle plat sont…",
        choix: ["supplémentaires", "complémentaires", "opposés par le sommet", "alternes-internes"], bonne: 0,
        sol: "Un angle plat mesure 180° : ils sont <b>supplémentaires</b>."
      },
      {
        q: "(d) // (d'). Combien mesure l'angle marqué « ? » ? (deux étapes !)",
        fig: PA({ secante: 48, parallele: true, arcs: [{ n: 1, label: "48°", color: 0 }, { n: 6, label: "?", color: 1 }] }),
        choix: ["132°", "48°", "42°", "228°"], bonne: 0,
        sol: "L'angle correspondant à 48°, en B, mesure aussi 48° (droites parallèles). L'angle « ? » lui est adjacent sur la droite (d') : 180° − 48° = <b>132°</b>."
      },
      {
        q: "Deux droites sécantes. Combien mesure l'angle marqué « ? » ?",
        fig: G.fig(G.secantes({ angle: 75, arcs: [{ n: 1, label: "75°", color: 0 }, { n: 4, label: "?", color: 1 }] })),
        choix: ["105°", "75°", "15°", "285°"], bonne: 0,
        sol: "Les deux angles sont adjacents et forment un angle plat : 180° − 75° = <b>105°</b>."
      },
      {
        q: "(d) // (d'). Combien mesure l'angle marqué « ? » ?",
        fig: PA({ secante: 56, parallele: true, arcs: [{ n: 5, label: "56°", color: 0 }, { n: 2, label: "?", color: 1 }] }),
        choix: ["124°", "56°", "34°", "236°"], bonne: 0,
        sol: "Correspondant de 56° en A : l'angle 1 mesure 56° (parallèles). L'angle « ? » lui est adjacent sur (d) : 180° − 56° = <b>124°</b>."
      },
      {
        q: "Vrai ou faux ? Deux angles alternes-internes sont <b>toujours</b> égaux.",
        choix: ["Vrai", "Faux"], bonne: 1, ordre: true,
        sol: "<b>Faux</b> : ils sont égaux <b>seulement si les droites sont parallèles</b>."
      },
      {
        q: "Deux angles complémentaires : l'un mesure 37°. L'autre mesure…",
        choix: ["53°", "143°", "63°", "323°"], bonne: 0,
        sol: "Complémentaires : la somme fait 90°. 90° − 37° = <b>53°</b>."
      }
    ]
  });

  /* =================================================================
     LA RÉCIPROQUE EST-ELLE VRAIE ? (logique, avec des phrases drôles)
     ================================================================= */
  const VF = ["Vraie", "Fausse"];
  const reci = (dir, rec) => `Phrase vraie : « ${dir} »<br>Sa réciproque : <b>« ${rec} »</b><br>La réciproque est-elle vraie ?`;
  S({
    id: "reciproque",
    chapitre: "Angles",
    titre: "La réciproque est-elle vraie ?",
    mots: "réciproque si alors logique contre-exemple propriété parallèles angles",
    questions: [
      {
        q: "« S'il pleut, alors le sol est mouillé. » Quelle est sa <b>réciproque</b> ?",
        choix: ["Si le sol est mouillé, alors il pleut.", "S'il ne pleut pas, alors le sol n'est pas mouillé.", "Si le sol n'est pas mouillé, alors il ne pleut pas.", "S'il pleut, alors le sol est sec."], bonne: 0,
        sol: "La réciproque de « Si <b>A</b>, alors <b>B</b> » est « Si <b>B</b>, alors <b>A</b> » : on échange les deux parties."
      },
      {
        q: reci("S'il pleut, alors le sol est mouillé.", "Si le sol est mouillé, alors il pleut."),
        choix: VF, bonne: 1, ordre: true,
        sol: "<b>Fausse</b> : le sol peut être mouillé parce qu'on arrose le jardin, ou parce que quelqu'un a renversé un seau d'eau !"
      },
      {
        q: reci("Si un animal est un chat, alors il a quatre pattes.", "Si un animal a quatre pattes, alors c'est un chat."),
        choix: VF, bonne: 1, ordre: true,
        sol: "<b>Fausse</b> : il suffit d'un <b>contre-exemple</b>…"
      },
      {
        q: "Quel <b>contre-exemple</b> prouve que « Si un animal a quatre pattes, alors c'est un chat » est fausse ?",
        choix: ["un chien", "un chat noir", "un chat à trois pattes", "une poule"], bonne: 0,
        sol: "Un chien a quatre pattes et ce n'est pas un chat. (Le chat à trois pattes ne contredit pas la phrase : il n'a pas quatre pattes. La poule non plus !)"
      },
      {
        q: reci("Si quelqu'un est un vampire, alors il déteste l'ail.", "Si quelqu'un déteste l'ail, alors c'est un vampire."),
        choix: VF, bonne: 1, ordre: true,
        sol: "<b>Fausse</b>, heureusement : on peut détester l'ail sans être un vampire !"
      },
      {
        q: reci("Si on est le 25 décembre, alors c'est le jour de Noël.", "Si c'est le jour de Noël, alors on est le 25 décembre."),
        choix: VF, bonne: 0, ordre: true,
        sol: "<b>Vraie</b> : ici, les deux phrases disent la même chose dans les deux sens."
      },
      {
        q: reci("Si quelqu'un est ceinture noire de judo, alors il a fait du judo.", "Si quelqu'un a fait du judo, alors il est ceinture noire."),
        choix: VF, bonne: 1, ordre: true,
        sol: "<b>Fausse</b> : on peut faire du judo et être ceinture blanche, jaune, verte… comme dans MathClash !"
      },
      {
        q: reci("Si une figure est un carré, alors elle a quatre côtés.", "Si une figure a quatre côtés, alors c'est un carré."),
        choix: VF, bonne: 1, ordre: true,
        sol: "<b>Fausse</b> : un rectangle de 2 cm sur 5 cm a quatre côtés, et ce n'est pas un carré."
      },
      {
        q: reci("Si deux droites sont parallèles, alors les angles alternes-internes qu'elles forment avec une sécante sont égaux.", "Si deux angles alternes-internes sont égaux, alors les droites sont parallèles."),
        choix: VF, bonne: 0, ordre: true,
        sol: "<b>Vraie</b> : c'est une propriété du cours (elle sert à prouver que deux droites sont parallèles)."
      },
      {
        q: reci("Si deux angles sont opposés par le sommet, alors ils ont la même mesure.", "Si deux angles ont la même mesure, alors ils sont opposés par le sommet."),
        choix: VF, bonne: 1, ordre: true,
        sol: "<b>Fausse</b> : deux angles de 40° peuvent être n'importe où, sans sommet commun." + G.fig([...G.angles({ rayons: [{ deg: 0, long: 70 }, { deg: 40, long: 70 }], arcs: [{ de: 0, a: 40, label: "40°", color: 0, r: 34 }] }),
          ...G.angles({ O: [150, 10], rayons: [{ deg: 90, long: 70 }, { deg: 130, long: 70 }], arcs: [{ de: 90, a: 130, label: "40°", color: 1, r: 34 }] })])
      },
      {
        q: reci("Si un triangle est équilatéral, alors ses trois angles mesurent 60°.", "Si les trois angles d'un triangle mesurent 60°, alors il est équilatéral."),
        choix: VF, bonne: 0, ordre: true,
        sol: "<b>Vraie</b> : un triangle qui a trois angles égaux a aussi trois côtés égaux."
      },
      {
        q: reci("Si un nombre est divisible par 4, alors il est pair.", "Si un nombre est pair, alors il est divisible par 4."),
        choix: VF, bonne: 1, ordre: true,
        sol: "<b>Fausse</b> : 6 est pair, mais 6 n'est pas divisible par 4."
      },
      {
        q: reci("Si deux angles sont complémentaires, alors ils sont aigus.", "Si deux angles sont aigus, alors ils sont complémentaires."),
        choix: VF, bonne: 1, ordre: true,
        sol: "<b>Fausse</b> : 30° et 40° sont aigus, mais 30° + 40° = 70°, pas 90°."
      },
      {
        q: reci("Si j'habite à Marseille, alors j'habite en France.", "Si j'habite en France, alors j'habite à Marseille."),
        choix: VF, bonne: 1, ordre: true,
        sol: "<b>Fausse</b> : on peut habiter en France à Lille, à Brest, à Lyon…"
      }
    ]
  });

  /* =================================================================
     DIVISIBILITÉ · séance 2 (classeur N9) — multiples et diviseurs
     par la DÉFINITION seulement (a = b × k, reste nul) : pas encore
     de critères de divisibilité (ils viennent en partie 3).
     ================================================================= */
  // rectangle de l × c carreaux (rappel de l'activité « Les rectangles de 24 carreaux »)
  const grille = (l, c, u = 26) => {
    const out = [G.poly([[0, 0], [c * u, 0], [c * u, l * u], [0, l * u]], { fill: 1 })];
    for (let i = 1; i < c; i++) out.push(G.seg([i * u, 0], [i * u, l * u], { w: 2, color: "#9aa6cf" }));
    for (let j = 1; j < l; j++) out.push(G.seg([0, j * u], [c * u, j * u], { w: 2, color: "#9aa6cf" }));
    out.push(G.texte([c * u / 2, -20], c + " carreaux"), G.texte([-24, l * u / 2], String(l)));
    return out;
  };
  S({
    id: "multiples-diviseurs",
    date: "2026-12-10",
    chapitre: "Divisibilité",
    titre: "Multiples et diviseurs (par la définition, reste nul)",
    mots: "N9 séance 2 divisibilité multiple diviseur divisible division euclidienne reste nul",
    questions: [
      {
        q: "Dans la division euclidienne de 47 par 5, quel est le reste ?",
        choix: ["2", "9", "7", "0"], bonne: 0,
        sol: "47 = 5 × 9 + 2, et 2 < 5 : le reste est <b>2</b> (le quotient est 9)."
      },
      {
        q: "La division euclidienne de 56 par 7 a un reste égal à 0. On dit que…",
        choix: ["56 est divisible par 7", "7 est divisible par 56", "56 est un diviseur de 7", "7 est un multiple de 56"], bonne: 0,
        sol: "56 = 7 × 8 + 0 : le reste est nul, donc <b>56 est divisible par 7</b> (56 est un multiple de 7, et 7 est un diviseur de 56)."
      },
      {
        q: "Ce rectangle est formé de 24 carreaux : 4 rangées de 6. Que peut-on dire ?",
        fig: G.fig(grille(4, 6)),
        choix: ["4 et 6 sont des diviseurs de 24", "24 est un diviseur de 4", "4 est un multiple de 24", "24 est divisible par 5"], bonne: 0,
        sol: "24 = 4 × 6 : 4 et 6 sont des <b>diviseurs</b> de 24, et 24 est un multiple de 4 et de 6."
      },
      {
        q: "Quel nombre est un <b>multiple de 7</b> ?",
        choix: ["63", "47", "74", "27"], bonne: 0,
        sol: "63 = 7 × 9 : reste nul. Les autres : 47 = 7 × 6 + 5 ; 74 = 7 × 10 + 4 ; 27 = 7 × 3 + 6."
      },
      {
        q: "Quel nombre est un <b>diviseur de 36</b> ?",
        choix: ["9", "8", "5", "7"], bonne: 0,
        sol: "36 = 9 × 4 : 9 est un diviseur de 36. Avec 8, 5 ou 7, le reste n'est pas nul (36 = 8 × 4 + 4…)."
      },
      {
        q: "On sait que 72 = 8 × 9. Laquelle de ces phrases est <b>fausse</b> ?",
        choix: ["72 est un diviseur de 8", "9 est un diviseur de 72", "72 est un multiple de 8", "72 est divisible par 9"], bonne: 0,
        sol: "C'est l'inverse : <b>8 est un diviseur de 72</b> (le plus petit divise le plus grand)."
      },
      {
        q: "Le reste de la division euclidienne de 100 par 7 est 2. Donc…",
        choix: ["100 n'est pas un multiple de 7", "100 est divisible par 7", "7 est un diviseur de 100", "2 est un diviseur de 100 et de 7"], bonne: 0,
        sol: "100 = 7 × 14 + 2 : le reste n'est <b>pas nul</b>, donc 100 n'est pas un multiple de 7."
      },
      {
        q: "Quels sont les <b>quatre premiers</b> multiples de 6 ?",
        choix: ["0 ; 6 ; 12 ; 18", "6 ; 12 ; 18 ; 24", "1 ; 2 ; 3 ; 6", "0 ; 1 ; 2 ; 3"], bonne: 0,
        sol: "6 × 0 = 0 ; 6 × 1 = 6 ; 6 × 2 = 12 ; 6 × 3 = 18. Attention : <b>0</b> est le premier multiple de tous les nombres."
      },
      {
        q: "Quels sont <b>tous</b> les diviseurs de 18 ?",
        choix: ["1 ; 2 ; 3 ; 6 ; 9 ; 18", "2 ; 3 ; 6 ; 9", "1 ; 2 ; 3 ; 9 ; 18", "1 ; 3 ; 6 ; 18"], bonne: 0,
        sol: "Par couples : 18 = 1 × 18 = 2 × 9 = 3 × 6. Les diviseurs sont <b>1, 2, 3, 6, 9 et 18</b> (sans oublier 1 et 18)."
      },
      {
        q: "Vrai ou faux ? 1 est un diviseur de tous les nombres.",
        choix: ["Vrai", "Faux"], bonne: 0, ordre: true,
        sol: "<b>Vrai</b> : n'importe quel nombre n s'écrit n = 1 × n."
      },
      {
        q: "Vrai ou faux ? 0 est un multiple de 13.",
        choix: ["Vrai", "Faux"], bonne: 0, ordre: true,
        sol: "<b>Vrai</b> : 0 = 13 × 0. Zéro est un multiple de tous les nombres (mais on ne divise jamais par 0)."
      },
      {
        q: "Combien le nombre 7 a-t-il de multiples ?",
        choix: ["une infinité", "7", "2", "10"], bonne: 0,
        sol: "7 × 0, 7 × 1, 7 × 2, 7 × 3… on peut continuer sans fin : <b>une infinité</b>. En revanche, un nombre n'a qu'un nombre limité de diviseurs."
      },
      {
        q: "On range 84 œufs dans des boîtes de 6. Toutes les boîtes seront-elles pleines ?",
        choix: ["Oui : 84 = 6 × 14", "Non : il restera 4 œufs", "Non : il restera 2 œufs", "Oui : 84 = 6 × 13 + 6"], bonne: 0, ordre: true,
        sol: "84 = 6 × 14 + 0 : le reste est nul, 84 est un multiple de 6 : <b>14 boîtes pleines</b>. (« 6 × 13 + 6 » n'est pas une division euclidienne : le reste doit être plus petit que 6.)"
      },
      {
        q: "Quel nombre est divisible <b>à la fois</b> par 4 et par 6 ?",
        choix: ["36", "30", "18", "22"], bonne: 0,
        sol: "36 = 4 × 9 et 36 = 6 × 6. Les autres : 30 = 4 × 7 + 2 ; 18 = 4 × 4 + 2 ; 22 = 6 × 3 + 4."
      },
      {
        q: "105 est-il divisible par 15 ?",
        choix: ["Oui : 15 × 7 = 105", "Non : le reste est 5", "Non : 105 est impair", "On ne peut pas savoir sans calculatrice"], bonne: 0, ordre: true,
        sol: "15 × 7 = 105 : <b>oui</b>, 105 est divisible par 15. (Un nombre impair peut très bien être divisible par un autre nombre impair.)"
      }
    ]
  });

  /* =================================================================
     DIVISIBILITÉ — critères de divisibilité par 2, 3, 4, 5, 9 et 10
     (le cours donne 2, 3, 5, 9, 10 ; par 4 : le nombre formé par les deux derniers chiffres)
     ================================================================= */
  const nb = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " "); // 4 285 (espace insécable)
  S({
    id: "criteres-divisibilite",
    chapitre: "Divisibilité",
    titre: "Critères de divisibilité par 2, 3, 4, 5, 9 et 10",
    mots: "N10 séance 3 critères divisibilité divisible par 2 3 4 5 9 10 somme des chiffres unités",
    questions: [
      {
        q: "Un nombre entier est divisible par 2 si…",
        choix: ["son chiffre des unités est pair", "la somme de ses chiffres est paire", "il se termine par 2", "il a deux chiffres"], bonne: 0,
        sol: "Divisible par 2 : chiffre des unités <b>0, 2, 4, 6 ou 8</b>."
      },
      {
        q: "Quel nombre est divisible par <b>5</b> ?",
        choix: [nb(4285), nb(5552), nb(2503), nb(7551)], bonne: 0,
        sol: "Divisible par 5 : chiffre des unités <b>0 ou 5</b>. Seul " + nb(4285) + " se termine par 5."
      },
      {
        q: "Quel nombre est divisible par <b>10</b> ?",
        choix: [nb(3470), nb(1005), nb(10001), "555"], bonne: 0,
        sol: "Divisible par 10 : chiffre des unités <b>0</b>. " + nb(10001) + " commence par 10, mais se termine par 1 !"
      },
      {
        q: "Quel nombre est divisible par <b>3</b> ?",
        choix: [nb(1245), nb(2341), nb(3103), nb(4444)], bonne: 0,
        sol: "On additionne les chiffres : 1 + 2 + 4 + 5 = 12, divisible par 3. (2 341 → 10 ; 3 103 → 7 ; 4 444 → 16.)"
      },
      {
        q: "Quel nombre est divisible par <b>9</b> ?",
        choix: [nb(4518), nb(3333), nb(7210), nb(1234)], bonne: 0,
        sol: "4 + 5 + 1 + 8 = 18, divisible par 9. Piège : 3 333 → 12, divisible par 3 mais <b>pas par 9</b>."
      },
      {
        q: "Un nombre est divisible par <b>4</b> si…",
        choix: ["le nombre formé par ses deux derniers chiffres est divisible par 4", "son chiffre des unités est 4", "la somme de ses chiffres est divisible par 4", "il est pair"], bonne: 0,
        sol: "On regarde les <b>deux derniers chiffres</b> : 7 316 est divisible par 4 car 16 = 4 × 4."
      },
      {
        q: "Quel nombre est divisible par <b>4</b> ?",
        choix: [nb(7316), nb(5314), nb(9122), nb(6418)], bonne: 0,
        sol: "Deux derniers chiffres : 16 = 4 × 4 ✔. Mais 14, 22 et 18 ne sont pas divisibles par 4, même si ces nombres sont pairs."
      },
      {
        q: "La somme des chiffres de " + nb(2571) + " est 15. Donc " + nb(2571) + " est…",
        choix: ["divisible par 3, mais pas par 9", "divisible par 9", "divisible par 3 et par 9", "ni divisible par 3, ni par 9"], bonne: 0,
        sol: "15 est divisible par 3 (15 = 3 × 5) mais pas par 9 : 2 571 est divisible par 3, <b>pas par 9</b>."
      },
      {
        q: "Parmi 2, 3, 5, 9 et 10, quels sont les diviseurs de 450 ?",
        choix: ["2, 3, 5, 9 et 10", "2, 5 et 10", "3, 5 et 9", "5 et 10"], bonne: 0,
        sol: "450 se termine par 0 : divisible par 2, 5 et 10. 4 + 5 + 0 = 9 : divisible par 3 et par 9. <b>Les cinq !</b>"
      },
      {
        q: "Parmi 2, 3, 4, 5, 9 et 10, quels sont les diviseurs de 456 ?",
        choix: ["2, 3 et 4", "2, 3, 4 et 9", "2 et 4", "2, 3, 4 et 5"], bonne: 0,
        sol: "Unités 6 : divisible par 2, pas par 5 ni 10. 4 + 5 + 6 = 15 : par 3, pas par 9. Deux derniers chiffres 56 = 4 × 14 : par 4. Donc <b>2, 3 et 4</b>."
      },
      {
        q: "Quel chiffre mettre à la place du ■ pour que 4■2 soit divisible par 3 ?",
        choix: ["3", "1", "2", "4"], bonne: 0,
        sol: "4 + ■ + 2 = 6 + ■ doit être divisible par 3 : ■ = 0, 3, 6 ou 9. Ici, <b>3</b> (432 : 4 + 3 + 2 = 9)."
      },
      {
        q: "Vrai ou faux ? Un nombre divisible par 9 est toujours divisible par 3.",
        choix: ["Vrai", "Faux"], bonne: 0, ordre: true,
        sol: "<b>Vrai</b> : si la somme des chiffres est divisible par 9, elle est aussi divisible par 3 (9 = 3 × 3)."
      },
      {
        q: "Vrai ou faux ? Un nombre divisible par 3 est toujours divisible par 9.",
        choix: ["Vrai", "Faux"], bonne: 1, ordre: true,
        sol: "<b>Faux</b> : 15 est divisible par 3, mais pas par 9. (C'est la réciproque de la phrase précédente !)"
      },
      {
        q: "Vrai ou faux ? Un nombre pair est toujours divisible par 4.",
        choix: ["Vrai", "Faux"], bonne: 1, ordre: true,
        sol: "<b>Faux</b> : 6, 10 ou 14 sont pairs, mais pas divisibles par 4."
      },
      {
        q: "On a " + nb(1236) + " bonbons à partager équitablement entre 3 classes, sans en couper. C'est possible ?",
        choix: ["Oui : 1 + 2 + 3 + 6 = 12, divisible par 3", "Non : " + nb(1236) + " est pair", "Non : il ne se termine pas par 3", "On ne peut pas savoir sans poser la division"], bonne: 0, ordre: true,
        sol: "1 + 2 + 3 + 6 = 12, divisible par 3 : " + nb(1236) + " est divisible par 3 (412 bonbons par classe)."
      },
      {
        q: nb(2025) + " est divisible par…",
        choix: ["3, 5 et 9", "3 et 5 seulement", "5 et 10", "2, 3 et 9"], bonne: 0,
        sol: "Unités 5 : divisible par 5, pas par 2 ni par 10. 2 + 0 + 2 + 5 = 9 : divisible par 3 <b>et</b> par 9."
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
