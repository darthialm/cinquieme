# Site « cinquième » — consignes pour Claude

Ce site a le même fonctionnement que le site de 6e (dossier voisin `site 6eme`), avec ses propres contenus :
ne jamais mélanger les exercices, chapitres ou documents des deux niveaux.

## Corriger un contrôle papier (PDF de copies scannées)

Le professeur donne un PDF de copies « Contrôle » (code de copie sous le QR, ex. `BMG-03`) et le **fichier pour la
correction assistée** (`controle-ID-correction.txt`, bouton 🤖 dans l'Espace professeur → 📁 Mes contrôles). Ce fichier
est aussi joint, chiffré, à `prof-5e.json` dans le dépôt privé (le script `controle-correction.ts` de l'API ne lit que
`prof.json`, celui de 6e) : s'il manque, le demander au professeur.

1. **Lire les copies** : chaque page une seule fois, 3 ou 4 par message. Calculer soi-même les réponses à partir des
   énoncés imprimés ; ne lire l'« Attendu » du fichier que pour une question douteuse. Le haut de la copie porte le nom :
   ne jamais le recopier ailleurs que dans les fiches « à écrire sur les copies ».
   **Doute de lecture** (chiffre ou virgule peu lisible, rature, deux cases marquées, réponse surlignée mais pas
   cochée, case presque vide…) : **ne jamais choisir seul**. Relire d'abord la zone en haute résolution ; si le doute
   reste, **poser la question au professeur** avec l'outil de question (copie, prénom, question, ce qui est lu, les
   deux lectures possibles, image de la zone si possible) et **attendre sa réponse** avant de donner la ligne de cette
   copie. Regrouper les doutes en une ou deux séries de questions plutôt que de les poser un par un.
2. **Noter** :
   - Par question : `1` si entièrement juste, `0` sinon (ces chiffres alimentent le corrigé en ligne de l'élève).
     Deux cases cochées = 0.
   - Une question **en partie juste** (inattention : retenue, virgule, recopie ; une étape fausse puis la suite
     cohérente ; 2 calculs justes sur 3 ; problème pas terminé) garde `0` mais compte **½ pour le niveau**.
   - Niveau = (justes + ½ × en partie justes) / nombre de questions : tout = TB, ≥ 2/3 MS, ≥ 1/3 MF, sinon MI.
     Une seule question (un problème), jugée d'abord sur le choix des opérations : tout juste TB ; bonnes opérations
     à chaque étape, même avec des erreurs de calcul, ou problème presque fini (dernière étape manquante) MS ; au
     moins une étape juste (bonne opération ou calcul juste), ou juste avec les nombres de l'élève, MF ; aucune MI.
   - Angles à justifier (chapitre 5) : bonne réponse sans justification, ou justification incomplète = en partie juste (½).
     Un angle a plusieurs noms justes (BAC = CAB, autre point de la même demi-droite) ; chapeau oublié : pas compté faux.
   - **Tracés (hauteur, médiane, médiatrice, triangle, cercle…)** : ne pas trop sanctionner une erreur de vocabulaire.
     En partie juste (½) : une **autre droite bien tracée** (médiane au lieu de médiatrice) ; bon tracé mais
     au mauvais sommet ; angle droit ou milieu oublié, ou un peu décalé ; une longueur ou un angle juste sur deux.
     Faux : toutes les données fausses, tracé sans rapport, vide. La remarque dit toujours **avec quoi l'élève a
     confondu** (« médiane au lieu de hauteur ») ou **ce qu'il a oublié** (« angle droit oublié »).
   - Compétence entièrement vide (dos oublié, pas eu le temps) : demander au professeur s'il la note ; sinon `C4=NN`
     (non noté), jamais MI.
   - Le niveau écrit dans la ligne l'emporte sur les chiffres.
3. **Répondre en 4 parties** :
   1. **À vérifier** : les copies absentes du scan, et le rappel des doutes de lecture tranchés par le professeur.
   2. **Lignes à coller**, dans l'ordre des codes, sans aucune remarque : `BMG-03 C1=MF(100) C2=MF(00001) C3=MS(0)`
   3. **À écrire sur les copies** : une fiche par élève, affichée avec l'outil de visuel interactif (`show_widget`), avec
      des flèches ← → (boutons et clavier), dans l'ordre des pages du scan (sinon en texte, une ligne par question).
      Chaque fiche : nom, n° de page, code, niveaux, Q1, Q2… avec ✓, ½ ou ✗ (détail par calcul ou par étape si besoin,
      ✓* = juste avec les nombres de l'élève), puis une remarque didactique de 1 ou 2 phrases (ce qui est réussi, une
      piste pour trouver l'erreur soi-même, ou un renvoi au corrigé en ligne). Pas de correction toute faite.
      **Présentation** (le professeur recopie vite) : un élève par écran, niveaux C1, C2… en haut, puis **une ligne par
      question**, même juste : numéro, signe bien visible (✓ vert, ½ jaune, ✗ rouge), quelques mots si ½ ou ✗ ; la
      Remarque encadrée en bas. Jamais les questions collées dans un paragraphe ou une case de tableau. Donner aussi
      les fiches en page HTML autonome dans Téléchargements (`fiches-…-classe.html`, liste déroulante des élèves),
      ouverte dans le navigateur ; jamais dans le dossier du site (prénoms).
   4. **Bilan pour la classe** (sans nommer personne) : réussites, 2 ou 3 erreurs fréquentes avec une piste, un mot
      d'encouragement.

Les mêmes règles sont écrites dans le fichier de correction produit par le site (`aiText` dans `controles-5e.js`) : si
on les change, changer les deux (et `CLAUDE.md` du site de 6e). Ne jamais copier les pages scannées dans le projet.

Après la correction, le professeur colle les lignes dans « Résultats » (Espace professeur) puis clique sur
« 🌐 Mettre les résultats en ligne » : `resultats/ID.json` dans le dépôt public `darthialm/cinquieme` (codes anonymes,
aucun nom). L'élève scanne le QR de sa copie (`#/m/ABC-07`) ou tape son code sur `#/m`.

## Mettre en ligne

Les deux dossiers `site 6eme` et `site 5eme` sont reliés à leur dépôt GitHub (`darthialm/sixieme`, `darthialm/cinquieme`,
publiés par GitHub Pages). Mettre en ligne = `git pull` (le bouton « Mettre les résultats en ligne » écrit directement
dans le dépôt), puis `git add` des seuls fichiers du travail fait, `git commit`, `git push`. Regarder `git status` avant :
ne pas envoyer les fichiers d'un autre travail en cours. Ajouter une entrée en tête de `MISE-A-JOUR.txt`. Vérifier
ensuite sur darthialm.github.io (1 à 2 minutes).

## Jeux (solo + duel sur tablette)

- `jeux-commun/moteur.js` et `moteur.css` (questions, pavés, écran coupé gauche/droite, `Moteur.match` pour les duels au
  tour par tour) et le dossier `jeu-trigone/` sont **identiques dans les deux sites** : toute modification se recopie
  dans l'autre site (Trigone choisit sa version avec `<body data-niveau="6|5">`).
- `jeu-vitrail/` (Le Vitrail : rosaces = angles, lancettes = triangles) est aussi **identique dans les deux sites** :
  `<body data-niveau="6|5">` ; en 5e (rappel) tout est ouvert d'emblée et la progression est dans `u5e-vitrail`.
- `demo-180.js` (démo animée de la règle des 180°, `<div class="demo-180"></div>`) est aussi **identique dans les deux
  sites**.
- `planche.js` + `planche.css` (planche de tracé : règle, compas, équerre, rapporteur, « Mes mesures »…) sont
  **identiques dans les deux sites**. Le site de 6e les charge avant `script.js` / `style.css` ; le site de 5e garde
  encore sa propre planche dans son `script.js` et ne s'en sert que pour Calque.
- `jeu-calque/` (**Calque**, figures en chaîne, jeu en ligne à plusieurs : on héberge une partie ou on la rejoint avec un
  code) est **identique dans les deux sites** (`<body data-niveau="6|5">`). Exception à la règle solo + duel. Serveur :
  `../calque-serveur/` (voir son `LISEZMOI.md`, à envoyer sur alwaysdata avant les sites).
- Un nouveau jeu doit avoir un mode solo et un mode duel, et une vraie mécanique où les décisions du joueur sont des
  décisions mathématiques (pas un quiz habillé, pas seulement une course).
- `ia.js` (aide de l'IA dans les exercices : « 💬 Une question ? », « 🤖 Comprendre mon erreur ») est **identique dans
  les deux sites** ; l'original est `../suivi/ia.js` (le serveur : `../suivi/private/routes-indice.php`, qui interroge
  Mistral ; la clé est dans `../suivi/private/config.php`, jamais dans les sites). L'IA ne doit jamais donner la
  réponse d'un exercice.
- **Suivi des élèves** (`../suivi/GUIDE.md`) : la page du jeu charge `../suivi.js` ; chaque décision jugée est envoyée
  avec `Moteur.trace({ jeu, ch, comp, ok, rep, att, err })` en solo et `ctx.trace(k, {…})` en duel (`Suivi.jeu` pour un
  jeu sans le moteur). Une progression gardée dans le navigateur : ajouter sa clé à `CLES` dans `suivi/suivi.js`,
  puis recopier `suivi.js` dans les deux sites.

## MathClash : ajouter une séance de questions

Le professeur demande par exemple « une séance pour demain : reconnaître les angles opposés par le sommet… ».
1. Écrire la séance dans `mathclash/seances.js` (modèle et règles en haut du fichier) : `id` unique, `date` du cours
   (AAAA-MM-JJ, la séance de « demain » est proposée en premier dans le jeu), `chapitre`, `titre`, `mots` (dont le
   n° de séance du classeur, ex. `N7`), puis 8 à 15 `questions` : `q`, `choix` (2 à 4), `bonne` (indice), `sol`,
   et `fig` si une figure aide. S'appuyer sur `classeur.html` (déroulé de la séance, questions Plickers) et sur le
   cours du chapitre pour le vocabulaire et l'ordre des notions.
2. Figures : uniquement avec `MC_FIG` (`mathclash/figures.js`), jamais d'image ni de dessin « à l'œil » : les
   angles et les triangles y sont calculés aux vraies mesures. Choisir chaque figure pour ce qu'elle doit montrer
   (et ne pas trahir la réponse : pas de symbole d'angle droit si l'élève doit trouver 90°). Les réponses peuvent
   être des figures (`G.fig([...], {petit:true})`).
3. Vérifier : `mathclash/index.html?apercu=<id>` montre chaque question, sa figure, la bonne réponse et la
   correction (et les erreurs de format) ; regarder chaque figure. Puis monter le `?v=` de `seances.js` dans
   `mathclash/index.html` et déposer `mathclash/seances.js` (et `figures.js` s'il a changé).
