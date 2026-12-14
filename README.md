# Révisions 5e — site, Espace professeur, classeur et documents

Le site garde la même adresse. Les 3 premiers chapitres (calculs, triangles, fractions 1) ne changent pas.
Quatre chapitres s'ajoutent : **4 Proportionnalité · 5 Angles · 6 Fractions (partie 2) · 7 Divisibilité**.
Ils sont **fermés aux élèves par défaut** : c'est toi qui décides quand les ouvrir.

## Ce qu'il faut déposer dans le dépôt GitHub de 5e (tout à la racine, sans dossier)
Le dossier `site 5eme` est relié au dépôt `darthialm/cinquieme` (git, comme le site de 6e) : mettre en ligne = commit + push des fichiers modifiés. `sources/` n'est pas envoyé (`.gitignore`).
- Le site : `index.html`, `script.js`, `style.css`, `chapitres-5e.js`, `chapitres-5e.css`, `espace-prof.js`, `controles-5e.js`, `devoir-5e.js`, `qrcode.js`, `reglages.js`, `ouverture.js`, `classeur.html`, `jeux.js`, `acces.json`
- Les dossiers `jeu-fractions/` (3 fichiers) et `jeux-img/` (4 images) : les jeux repris du site de 6e
- Le dossier `resultats/` est créé tout seul par le bouton « 🌐 Mettre les résultats en ligne »
- Les documents PDF (22 fichiers) :
  - `cours-eleve-<Chapitre>.pdf` : cours à trous, à imprimer pour les élèves
  - `cours-prof-<Chapitre>.pdf` : le même cours complété (réponses en bleu)
  - `exercices-<Chapitre>.pdf` : fiche d'exercices des élèves (exercices numérotés, faits dans le cahier)
  - `exercices-corriges-<Chapitre>.pdf` : les mêmes exercices avec un corrigé détaillé
  - `projection-<Chapitre>.pdf` : les fiches à projeter (questions flash, activités, jeux)
  - `devoirs-impression.pdf` : les 6 fiches de devoirs à coller, deux exemplaires par feuille A4 (à couper)
  - `devoirs-corriges.pdf` : chaque fiche de devoir suivie de son corrigé

Les fichiers du même nom sont remplacés. Ne dépose rien dans le dépôt de 6e ni dans le dépôt « test ».
Avant de déposer, change le code `prof5e` dans `reglages.js`.

**Attention :** si le dépôt est public, les PDF « prof » et « corrigés » le sont aussi. Leur adresse n'est affichée nulle part pour les élèves, mais elle reste devinable.

## Espace professeur
- Adresse : `…/#/prof` (lien « Espace professeur » en bas de chaque page), code dans `reglages.js`.
- C'est la seule porte vers le classeur : sans le code, `classeur.html` renvoie vers l'Espace professeur.
- « Ce que voient les élèves » : coche les pages vues en classe, puis télécharge `ouverture.js` et dépose-le dans GitHub.

## Le classeur
Onglet **Séances** (comme le classeur de 6e) : une carte par cours, dans l'ordre, le prochain encadré. Les cours passés sont cachés (bouton « Voir les séances passées »). Chaque carte donne :
- les étapes en court, minutées (texte complet au survol) ; **« ✗ pas fait »** sur une étape : elle reste barrée à sa place, avec une case pour écrire ce qui a été fait à la place (repris dans le contenu de séance École Directe), et « ↺ Remettre » ;
- **« ✓ Fait », « Pas tout fini », « Annulé »** directement sur la carte (un 2e clic annule) ; sur un cours fait, **« ＋ Fait aussi »** quand l'étape prévue au cours suivant a été faite aussi : la suite se recalcule ;
- les **documents** : cours (élève ou prof) à la bonne page, fiche d'exercices, corrigés, fiche à projeter ; « ✓ déjà donné » à côté de ceux distribués à un cours précédent ;
- **Détail** : déroulé complet, à préparer, activité, 5 questions Plickers, et **« ✏️ Modifier les textes de cette séance »** (titre, cours, activité, à préparer, durée et texte de chaque étape, texte École Directe de chaque étape, devoir). Les textes modifiés sont rangés dans `data.perso` : enregistrés et synchronisés avec les classes, « Revenir au texte d'origine » les efface ;
- **École Directe** : le « Contenu de séance » et le « Travail à faire » déjà rédigés, avec un bouton « Copier », et le devoir à donner (fiche à imprimer et corrigé).

Chaque classe a sa couleur (bleu, rouge, vert, orange, violet, dans l'ordre des classes).

## Les cours
Pas de nom ni de prénom sur les cours. Une petite mention « Séance n » indique où commence chaque séance. Chaque « S'entraîner » donne les numéros de la fiche d'exercices du chapitre.

Depuis le 25/11/2026, les cours d'**Angles**, de **Fractions (partie 2)** et de **Divisibilité** sont des cours complets (plus de texte à trous) : définitions, propriétés et remarques sont écrites en entier ; seules les corrections des méthodes sont à compléter en classe. **Divisibilité (14/12/2026)** est revenu à la présentation claire des cours précédents : l'activité d'entrée est de nouveau dans le PDF, les corrections de méthodes sont guidées (potence pré-tracée, étapes et calculs avec des pointillés), et la version prof donne les réponses en bleu. Les cours d'Angles et de Fractions (partie 2) gardent pour l'instant de grandes lignes vides pour les corrections. Le cours d'Angles commence par une page de **rappels** (angles du triangle, triangles particuliers), puis : relations entre deux angles (même présentation que le cours de 6e), alternes-internes et correspondants, angles et parallèles (« On sait que… Or… Donc… »). L'activité du triangle déchiré reste sur le site. Sources : `sources/cours-Angles.html`, `sources/cours-Fractions.html`, `sources/cours-Divisibilite.html` (même principe que Proportionnalité ci-dessous : version élève telle quelle, version prof avec `?prof`).

Les autres documents (exercices, projection, devoirs) viennent toujours de LaTeX (`sources/latex`). Ils ont été corrigés le 25/11/2026 (« On sait que » au lieu de « Je sais que ») mais les PDF n'ont pas été recompilés : `exercices-Angles.pdf`, `exercices-corriges-Angles.pdf`, `projection-Angles.pdf`, `devoirs-impression.pdf` et `devoirs-corriges.pdf` disent encore « Je sais que ».

Fiche **« Reconnaître des angles »** (adjacents, complémentaires, supplémentaires, alternes-internes, correspondants, avec des pièges) : `fiche-angles-relations.pdf` (deux exemplaires A5 par feuille A4, à couper) et `fiche-angles-relations-corrige.pdf`, sources dans `sources/`. Elle est dans les documents de la séance Angles · séance 2 du classeur.

Exception : le cours de Proportionnalité (5 pages, une page par séance à partir de la séance 3) ne vient plus de LaTeX. Sa source est `sources/cours-Proportionnalite.html` (inutile de déposer ce dossier sur GitHub) : ouverte telle quelle, c'est la version élève ; avec `?prof` à la fin de l'adresse, la version complétée. Pour refaire les PDF : ouvrir chaque version dans Edge ou Chrome, Imprimer, « Enregistrer au format PDF », sans en-têtes ni pieds de page. Si la pagination change, mettre à jour les numéros de page dans `classeur.html` (`PDFP`).

La diapo « Les courses en soldes » (pages 12 et 13 de `projection-Proportionnalite.pdf`) vient aussi d'une page HTML : `sources/diapo-soldes.html` (images dans `sources/img/`). Ouverte telle quelle, ce sont les questions ; avec `?rep`, les réponses. Pour la refaire : imprimer chaque version en PDF, puis remplacer les pages 12 et 13 du PDF de projection.

## Les contrôles sur papier, avec QR code
Espace professeur → « Contrôle sur papier » (même principe qu'en 6e) :
1. Coche les compétences, indique la classe, colle la liste des élèves, coche la version aménagée si besoin.
2. « Préparer le contrôle » : durée automatique (≈ 20, 30 ou 45 min), ajustable avec − et +, et vérification que chaque copie tient sur une page A4.
3. « Imprimer les sujets » : une page par élève, avec en haut son nom et prénom, juste en dessous un code et un QR code. Tu disposes aussi d'un « Corrigé » et d'un « Fichier pour la correction assistée ».
4. Colle les résultats (`CODE C1=TB C2=MF…`), vérifie le tableau, puis clique sur **🌐 Mettre les résultats en ligne** (ou imprime les étiquettes QR, planche L7160). Le QR imprimé sur la copie ouvre « Mon contrôle » : le bilan de l'élève, le corrigé de son sujet et les exercices à refaire. L'élève peut aussi taper son code sur `…/#/m`.

Chaque copie est mise dans une boîte de 184 × 270 mm, un peu plus petite qu'une feuille A4 : elle tient sur une page même si le navigateur ajoute ses propres marges (Chrome, Edge, Firefox, Safari). Si le contenu est trop long, il est écrit plus petit, sur toute la largeur de la page. Une copie qui ne tiendrait pas même très réduite (par exemple 36 questions) bloque le bouton « Imprimer » et le signale, plutôt que de perdre des questions. Un bouton « ← Retour au site » est en haut de chaque aperçu. Imprime à l'échelle 100 %, sans « ajuster à la page ».

Rien n'est stocké sur un serveur : les contrôles restent sur l'appareil du professeur, et chaque sujet est recalculé à partir de son code.

## L'entraînement des élèves
- Chaque exercice du site se fait par **séries de 8 questions** : 3 de niveau 1, 3 de niveau 2, 2 de niveau 3. Les nombres et les situations deviennent plus difficiles, et une question ne revient pas deux fois dans la même série. À la fin, l'élève a son bilan (par exemple 7 / 8, détaillé par niveau) ; le site retient sa meilleure série.
- Le **contrôle blanc** ressemble au contrôle sur papier : 5 compétences du chapitre, 2 questions chacune (une facile, une plus difficile), toutes sur la page, sans indice, avec une durée conseillée et un chronomètre. Quand l'élève rend sa copie, il obtient son niveau dans chaque compétence (TB, MS, MF, MI), le corrigé de chaque question et un lien vers les exercices à refaire.

## Repris du site de 6e (17/11/2026)

### 🎮 Jeux
Le bouton **🎮 Jeux**, en haut de chaque page, ouvre la salle de jeux (`#/jeux`) : Estimangle, Droite parfaite, Le Pont des Fractions et Aura Rush. Ce sont les jeux du site de 6e, hors chapitre (pages `data-ch="_"` avec `data-game="1"`, adresse `#/jeux/<nom>`), toujours ouverts aux élèves. Fichiers : `jeux.js`, `jeu-fractions/`, `jeux-img/`. Pour mettre à jour le Pont des Fractions, recopier le dossier `jeu-fractions/` du site de 6e (sa source reste dans le dossier de 6e).

### Code d'accès et sauvegarde en ligne
- À l'entrée de l'Espace professeur, le **code d'accès** du site de 6e marche aussi : il ouvre l'espace et règle la sauvegarde en ligne sur l'appareil (`acces.json`, le même fichier que sur le site de 6e ; s'il change en 6e, recopier `acces.json` ici). Le code `prof5e` de `reglages.js` ouvre toujours l'espace, sans rien régler.
- L'Espace professeur est enregistré, chiffré, dans le **même dépôt GitHub privé** que le classeur de 6e, fichier `prof-5e.json` : contrôles (avec les résultats collés), listes d'élèves, classes, élèves en version aménagée, les classes de MathClash (prénoms ↔ cartes Plickers, ceintures, parties en cours), et le fichier pour la correction assistée de chaque contrôle. À l'ouverture, toutes les 30 s et après chaque modification.
- Le **classeur** de 5e se synchronise de la même façon dans `classeur-5e.json` (encadré en bas du classeur). Si deux appareils ont modifié le classeur, il demande quelle version garder.
- Rien à régler si le site de 6e est déjà synchronisé dans le navigateur : les deux sites sont à la même adresse (darthialm.github.io), ils partagent les réglages.
- **📁 Mes contrôles** (carte Contrôle sur papier) : réimprimer les sujets, corrigé, fichier IA, supprimer. Les contrôles faits sur un autre appareil y apparaissent.

### Résultats en ligne et page « Mon contrôle »
- « 🌐 Mettre les résultats en ligne » écrit `resultats/ID.json` dans le dépôt public du site (`darthialm/cinquieme`) : codes anonymes, niveaux et détail ✓/✗, **aucun nom**. Il faut que le jeton GitHub de la sauvegarde ait le droit d'écrire dans ce dépôt (Contents : Read and write) ; sinon le fichier est téléchargé et il faut le déposer dans un dossier `resultats` du site.
- Le QR imprimé sur la copie mène à `…/#/m/ABC-07`. L'élève peut aussi taper son code sur `…/#/m`. Les copies imprimées avant le 17/11/2026 ont un QR qui ne contient que le code : les élèves tapent leur code, ou tu imprimes les étiquettes.
- Attention : ces résultats sont publics ; quelqu'un qui devine un code voit les niveaux, sans savoir de quel élève il s'agit.

### Correction avec l'IA
Le fichier pour la correction assistée reprend les consignes de 6e : question en partie juste = ½ pour le niveau, réponse en 4 parties (à vérifier, lignes à coller, une fiche par élève avec ✓ ½ ✗ et une remarque, bilan pour la classe). Les mêmes règles sont dans `CLAUDE.md`.

## Jeu « Code Rouge » (18/11/2026)
Chapitre 1 (Règles de calcul), page **🎮 Jeux** (`#/calculs/jeux`), aussi en tête de la salle de jeux. Dossier `jeu-calculs/` (HTML, CSS et JS simples, sans dépendance), vignette `jeux-img/code-rouge.svg`.
- On désamorce des bombes : chaque opération est un fil à couper dans l'ordre des règles du cours, puis on choisit le résultat de l'étape. Erreur = −4 s avec la règle rappelée ; explosion = un cœur en moins et la correction étape par étape.
- 7 missions (règles 1-2, règles 3-4, pièges, parenthèses, parenthèses imbriquées, vocabulaire, Méga-bombe) puis le mode Survie. Une étoile ouvre la mission suivante ; `jeu-calculs/index.html?tout` ouvre tout (pour projeter).
- Quand plusieurs opérations peuvent se faire en premier (deux parenthèses, deux produits séparés par un +), le jeu accepte chacune.
- Une page de chapitre avec `data-game="1"` passe en premier dans le menu du chapitre et apparaît dans la salle de jeux tant que le chapitre est ouvert.

## Jeu « Z ou F ? » (18/11/2026)
Chapitre Angles, page **🎮 Jeux** (`#/angles/jeux`), dossier `jeu-angles/`, vignette `jeux-img/z-ou-f.svg`. Reconnaître les angles alternes-internes (le Z) et correspondants (le F) sur des figures tirées au hasard, de plus en plus difficiles (figures tournées, droites non parallèles, droites en plus), puis les propriétés 1 et 2 (« Le Juge »). Les critères affichés sont ceux du cours (`sources/latex/src/angles.tex`). `jeu-angles/index.html?tout` ouvre toutes les missions. La page n'est visible des élèves que si le chapitre Angles est ouvert (`ouverture.js`).

## Devoirs en ligne (17/11/2026)
- Même fonctionnement que le mode devoir du site de 6e : un lien `…/#/devoir/<exercices>/<nombre>/c=<classe>/g=1` (fichier `devoir-5e.js`, exercices de 5e uniquement : clés de `GENS`). Indices et deuxième essai permis, version papier possible, carte de résultat.
- `/g=1` envoie le résultat au **même formulaire Grist que la 6e** (`GRIST_SITE`, table `Table1`). La colonne Classe commence par « 5e » (« 5e Judo ») pour distinguer les niveaux. Le code de 14 caractères a le même format qu'en 6e : le widget « Mes devoirs » de Grist le reconnaît.
- Le classeur donne **un seul lien par travail à faire** (« Exercices en ligne : faire les N questions »), avec toutes les notions des pages d'exercices de la séance (`DEV[…].site` → `PAGE_KEYS`), 10 questions pour une page, 15 pour deux, 20 au plus. Un nouvel exercice de 5e doit être ajouté à `PAGE_KEYS` dans `classeur.html` pour entrer dans les devoirs.
- L'API ÉcoleDirecte lit ces résultats : `GET /v1/devoirs-en-ligne?classe=5e`.

## MathClash — jeu Plickers en classe (18/11/2026)
Espace professeur → carte **🥋 MathClash** → « Ouvrir l'écran à projeter » (`mathclash/index.html?mode=screen`, protégé comme le classeur).
- Sur le téléphone : scanner le QR code affiché en haut de l'écran (ou ouvrir `…/mathclash/index.html?mode=phone` et taper le code à 4 chiffres). La caméra lit les cartes Plickers (version 1, n° 1 à 40) ; les boutons Lancer / Révéler / Suivante pilotent l'écran. Bouton « Webcam locale » en secours sur le PC.
- Montante-Descendante : 5 ceintures (blanche, jaune, verte, bleue, noire) de 2 barrettes chacune. Bonne réponse = +1 barrette, erreur = −1 barrette. Pas de mode rapidité.
- Pour que ça reste fun : 3 bonnes réponses de suite donnent un 🛡️ bouclier (annule une chute) ; en ceinture noire, chaque bonne réponse rapporte une ⭐ ; toutes les 5 questions, ⚡ question bonus (+2 barrettes, pas de chute) ; si 2 élèves sur 3 ont juste, 🏆 défi classe réussi (confettis). À la révélation, les prénoms glissent d'une ceinture à l'autre.
- L'écran : barre du haut sur une ligne (le QR code s'ouvre en grand au démarrage, et en cliquant sur « Relier le téléphone »), question qui s'ajuste à la place libre, prénoms le plus gros possible.
- **4 modes de jeu** (⚙️ Réglages → Mode de jeu, ou clic sur le mode en haut de l'écran) ; chaque mode garde sa partie en cours pour chaque classe, « ↺ Recommencer la partie » remet à zéro le mode choisi :
  - 🥋 **Ceintures** (montante-descendante, décrit ci-dessus).
  - 👹 **Boss de classe** : toute la classe contre un boss ; chaque bonne réponse = 1 dégât. Si moins de la moitié de la classe a juste, le boss attaque (−1 ❤️ sur 3). Boss vaincu = un boss plus fort arrive ; 3 ❤️ perdus = revanche.
  - 🪢 **Tir à la corde** : 2 équipes (Rouges / Bleus, « 🔀 Nouvelles équipes » dans les réglages). L'équipe au meilleur pourcentage de bonnes réponses tire la corde ; au bout, manche gagnée.
  - ❤️ **Survie** : 3 ❤️ chacun, −1 par erreur ; à 0, l'élève devient 👻 fantôme et revient avec 1 ❤️ après 2 bonnes réponses de suite.
  - ⚡ La question bonus (toutes les 5 questions) existe dans tous les modes.
- **Écran de lancement** : à l'ouverture (et avec le bouton 👥), avant la 1re question : choix du mode et de la séance, et liste des élèves où l'on touche un prénom pour le marquer **absent**. Un absent ne gagne ni ne perd rien et ne compte pas dans les pourcentages (défi classe, boss, tir à la corde) ; si sa carte est scannée, il redevient présent. Les absents sont gardés pour la journée. « Commencer la partie » (ou Entrée, ou « Lancer » sur le téléphone) affiche la 1re question.
- **Synchronisation entre appareils** (depuis le 02/12/2026) : les modifications faites sur plusieurs appareils sont **fusionnées** (classe par classe, contrôle par contrôle), plus jamais écrasées, et plus aucune question « garder cet appareil ? ». Le voyant ☁️ en haut de MathClash montre l'état (vert : à jour, rouge : sauvegarde non réglée ou impossible). MathClash se synchronise toutes les 45 s hors question. Si une classe a disparu : ⚙️ Réglages → « 🔎 Retrouver des classes dans les anciennes sauvegardes » (l'historique GitHub garde toutes les versions) ; c'est proposé tout seul quand l'appareil n'a aucune classe.
- **📚 Séances préparées** : bouton 📚 en haut de l'écran (ou touche S), recherche « demain », « angles », « N7 »… Les questions de la séance passent dans l'ordre (avec figures calculées aux vraies mesures), puis le jeu revient aux questions au hasard. Les séances sont dans `mathclash/seances.js` (format expliqué en haut du fichier, figures avec `mathclash/figures.js`) ; aperçu avec les réponses : `mathclash/index.html?apercu=<id>`. Pour en faire ajouter une par l'IA, voir `CLAUDE.md`.
- ⚙️ Réglages : classe et liste « Prénom numéro de carte », durée, niveau, thèmes (proportionnalité et pourcentages cochés au départ).
- **Listes de classe** : ⚙️ Réglages → « 📄 Importer des listes Plickers (PDF) » avec le PDF « Roster » de chaque classe téléchargé depuis Plickers (plusieurs PDF d'un coup, ou glissés sur la fenêtre). Le nom de la classe et les couples prénom ↔ n° de carte sont lus dans le PDF.
- Les classes, ceintures et parties (clé `revisions5e-plickers`) ne sont jamais publiées sur le site : elles sont dans la **sauvegarde en ligne chiffrée** de l'Espace professeur (`prof-5e.json`, dépôt privé), synchronisées à l'ouverture de MathClash, environ toutes les minutes s'il y a du nouveau, et quand on quitte la page. Il faut que la sauvegarde soit réglée sur l'appareil (Espace professeur ouvert une fois avec le code d'accès).
- Il faut internet (serveur public PeerJS pour relier le téléphone) et une adresse en HTTPS pour la caméra (GitHub Pages).

## Juniper Green (chapitre Divisibilité) (22/11/2026)

Chapitre Divisibilité, page **🎮 Juniper Green** (`#/divisibilite/jeux`), dossier `jeu-juniper/`, vignette `jeux-img/juniper.svg`. Le jeu classique de Rob Harris : une grille de 1 à N ; chacun son tour, on touche un nombre libre qui est un **multiple ou un diviseur** du dernier nombre joué ; chaque nombre ne sert qu'une fois, le premier doit être pair ; celui qui ne peut plus jouer a perdu. Chaque coup juste s'affiche avec sa justification (24 = 8 × 3) ; un nombre interdit coûte un cœur, avec la division et son reste.

- **Solo contre le robot** (grille 1–20, 1–40 ou 1–60) : Pousse (au hasard), Chêne (voit un coup d'avance), Séquoia (calcule loin). 3 cœurs.
- **Solo « La plus longue chaîne »** (1–20, 1–30, 1–40) : départ libre ; le robot cherche sa meilleure chaîne, 3 étoiles si on l'égale.
- **Duel** (moteur commun, tour par tour) : Jardin 1–20, Forêt 1–40, Jungle 1–60 ; Apprenti = 3 cœurs, Expert = une erreur et c'est perdu (règle officielle). Résultat envoyé dans Grist comme les autres duels.

La page ne se voit que lorsque le chapitre Divisibilité est ouvert aux élèves (`ouverture.js`). **À déposer** : `index.html`, le dossier `jeu-juniper/`, `jeux-img/juniper.svg`.

## Jeux pour la classe : solo à la maison, duel sur tablette (21/11/2026)

Deux nouveaux jeux, chacun avec un **mode solo** (à la maison, missions et étoiles) et un **mode Duel** pour 2 élèves sur la même tablette.
Dans ces jeux, ce sont les maths qui font jouer : on compose une recette de fractions, on choisit ses questions, on assemble des triangles.

- **Alchimix** (chapitre Fractions partie 2, page « 🎮 Alchimix ») : le **chaudron exact**. Il faut remplir le chaudron exactement jusqu'à la marque avec des fioles (½, ⅓, ¼…) : on compose sa recette puis on verse ; si ça dépasse, ça explose. 3 étoiles = la recette la plus courte. La **loupe** réécrit toutes les fioles avec le dénominateur que l'élève propose… seulement s'il est un multiple commun. Recettes : même dénominateur, dénominateurs multiples, quelconques, le siphon (soustraire), « tout sauf… » (1 − …), entre deux entiers (encadrer). Duel **Fraction Jack** : une réserve commune de fioles ; chacun son tour, on en prend une ou on s'arrête ; le plus proche de sa marque sans déborder gagne la manche (2 manches gagnantes).
- **Trigone · cinquième** (chapitre Triangles, page « 🎮 Trigone ») : l'atelier des triangles, sur papier bleu d'architecte. Le **triangle mystère** (« Qui est-ce ? » de 12 plans avec codages, longueurs, angles, orthocentre et cercle circonscrit ; barrer à tort un plan est refusé tout de suite avec la raison), **le pont** (bâtons assemblés au compas : les deux arcs se croisent, se touchent sur la base ou ne se rejoignent pas — inégalité triangulaire, entiers puis décimaux) et **la charpente** (3 angles bout à bout forment un angle plat). Duels : triangle mystère à deux, ou course aux triangles.

**Le duel** : la tablette est coupée en moitié gauche / moitié droite. Chaque élève tape son prénom (et choisit son niveau si le jeu le propose) ; on joue chacun son tour (la moitié du joueur actif est éclairée). Le bouton ⟳ de la barre du milieu tourne chaque moitié vers son joueur s'ils sont assis face à face. Pour un duel, ouvre le jeu dans un nouvel onglet : il passe en plein écran. **Résultats dans Grist** : après son prénom, chaque élève touche sa classe. À la fin du duel, une ligne par élève part dans ta table Grist (le même formulaire que les devoirs) : Prénom, Code `JEU-…`, Classe, Devoir « 🎮 Jeu — partie (duel) », Score (par exemple « 3/7 » tirs réussis, « 2 manches gagnées », « 4 questions »), Détail (gagné/perdu, adversaire, niveau, statistiques). Le widget « Mes devoirs » et le bilan de l'Espace prof ignorent ces lignes. Sans réseau, les lignes attendent sur la tablette et partent toutes seules plus tard. Un élève qui joue « sans prénom » n'envoie rien. Les classes proposées sont dans `jeux-classes.js` : pour l'instant « 5e Judo » (la classe de 5e de l'appli « ma classe » ; la colonne Classe commence par « 5e » sur ce site). Ajoute les autres classes de 5e au même format ; « Autre classe… » permet aussi de la taper.

**À déposer sur GitHub** : `index.html`, `jeux-classes.js`, les dossiers `jeux-commun/` (le moteur commun), `jeu-alchimix/`, `jeu-trigone/`, et `jeux-img/alchimix.svg`, `jeux-img/trigone.svg`.
Alchimix ne se voit que lorsque le chapitre Fractions (partie 2) est ouvert aux élèves. `jeux-commun/` et `jeu-trigone/` sont les mêmes fichiers que dans le site de 6e. Ajouter `?tout` à l'adresse d'un jeu ouvre toutes ses missions (pour le professeur).
