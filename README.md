# 🐦 Marée Claire

> **Zéro déchet en rade de Brest**, par les Goélands de la rade.
> Une application web mobile pour organiser des ramassages de déchets **à marée basse**, rendre visible l'impact des bénévoles et sensibiliser à la pollution du littoral.

![Version](https://img.shields.io/badge/version-MVP%200.5-0b3a53) ![Stack](https://img.shields.io/badge/stack-HTML%20%7C%20CSS%20%7C%20JavaScript-1a7a8c) ![Dépendances](https://img.shields.io/badge/build-aucun-f5b301)

---

## Sommaire

1. [Le projet](#1-le-projet)
2. [Démarrage rapide](#2-démarrage-rapide)
3. [Fonctionnalités en détail](#3-fonctionnalités-en-détail)
4. [Parcours de démonstration](#4-parcours-de-démonstration)
5. [Installation et lancement](#5-installation-et-lancement)
6. [Structure du projet](#6-structure-du-projet)
7. [Architecture technique](#7-architecture-technique)
8. [Données et stockage](#8-données-et-stockage)
9. [Personnaliser l'application](#9-personnaliser-lapplication)
10. [Travailler en équipe avec Git](#10-travailler-en-équipe-avec-git)
11. [Limites connues du MVP](#11-limites-connues-du-mvp)
12. [Pistes pour la suite](#12-pistes-pour-la-suite)
13. [Dépannage](#13-dépannage)
14. [Crédits et sources](#14-crédits-et-sources)

---

## 1. Le projet

### Le constat

Les plages et criques de la rade de Brest reçoivent chaque jour des déchets apportés par la mer, par l'Élorn et par l'Aulne : plastiques, mégots, verre, filets de pêche… Des bénévoles et des associations organisent déjà des ramassages, mais :

- les sorties sont **difficiles à trouver** et à rejoindre ;
- le **meilleur moment** pour ramasser (la basse mer, quand l'estran est découvert) n'est pas évident à calculer ;
- l'**impact** des bénévoles reste peu visible, ce qui démotive ;
- une fois les sacs remplis, on ne sait pas toujours **où déposer** les déchets.

### La réponse : Marée Claire

| Objectif | Ce que fait l'appli |
|---|---|
| **Fédérer** une communauté | Comptes, sorties à rejoindre, criques à adopter, Top goélands, goéland mascotte |
| **Rendre visible** l'action | Kilos ramassés par personne, par secteur, par type de déchet, objectif collectif d'une tonne |
| **Sensibiliser** | « Le saviez-vous ? », guide de tri, points noirs signalés par les promeneurs |
| **Faciliter** les sorties | Horaires calés sur la basse mer, carte des criques, ajout à l'agenda, guide « Et après ? » |

### Public visé

- Les **bénévoles**, en particulier les étudiants et les jeunes actifs, qui veulent agir sans engagement lourd.
- Les **ambassadeur·rice·s** de criques, qui organisent les sorties.
- L'**association**, qui suit les résultats et les communique (mairie, subventions, sciences participatives).

---

## 2. Démarrage rapide

```bash
cd ~/Documents/maree_claire
python3 -m http.server 8000
```

Puis ouvrez **http://localhost:8000** dans un navigateur.

Aucune installation, aucun `npm install`, aucun build : ce sont trois fichiers statiques.

---

## 3. Fonctionnalités en détail

L'application est organisée en **5 onglets**, accessibles par la barre flottante en bas de l'écran.

### 3.1 🌊 Onglet « Sorties »

C'est l'écran d'accueil.

**La marée du jour**
- La prochaine basse mer à Brest, avec le temps restant et le **coefficient** (morte-eau, marée moyenne, vive-eau, grande marée).
- Une **courbe de marée** de la journée, avec les basses mers marquées en jaune et un repère « maintenant ».
- Une mention rappelle de vérifier les horaires officiels du SHOM avant toute sortie.

**Le saviez-vous ?**
- Une anecdote de sensibilisation qui change chaque jour (mégots, plastique, pêche fantôme, laisse de mer…).
- Le bouton **Suivant** fait défiler les anecdotes.

**Le filtre par secteur (plusieurs choix possibles)**
- Les quatre secteurs de la rade : **Plouzané, Brest, Le Relecq-Kerhuon, Plougastel-Daoulas**.
- On peut en **cocher plusieurs à la fois**, par exemple Brest et Plouzané. Une ligne rappelle la sélection (« Secteurs : Brest + Plouzané »).
- « Tous les secteurs » ou « Tout afficher » remet le filtre à zéro.

**Les cartes de sortie (« tickets de marée »)**

Chaque sortie affiche :
- la date, l'heure de début et de fin (une sortie dure 2 heures) ;
- la crique et le secteur ;
- l'heure de basse mer, le coefficient et une **pastille de qualité** :
  - 🟢 **Calée sur la basse mer** (le milieu de la sortie est à moins de 45 min de la basse mer),
  - 🟠 **Un peu loin de la basse mer** (45 à 90 min),
  - 🔴 **Estran peu découvert** (plus de 90 min) ;
- la jauge des places (inscrit·e·s / places) ;
- l'ambassadeur·rice qui organise ;
- un avertissement si des **points noirs** sont signalés sur la crique.

**Les actions possibles :**
| Bouton | Effet |
|---|---|
| **Rejoindre** / **Se désinscrire** | Inscription à la sortie (désactivé si complet) |
| **Déclarer ma collecte** / **Modifier mon bilan** | Saisie des kilos ramassés par type de déchet |
| **📅 Agenda** | Télécharge un fichier `.ics` à ouvrir pour ajouter la sortie au calendrier (avec l'heure de basse mer et la liste du matériel) |
| **♻️ Et après ?** | Ouvre le guide « Que faire de mes déchets ? » |

En bas de la liste, un lien permet de **signaler un bug**.

### 3.2 📍 Onglet « Carte »

**La carte interactive**
- Une vraie carte de la rade (Leaflet) avec **un marqueur par crique**, à sa position réelle.
- Le chiffre dans le marqueur est le nombre de sorties à venir. Un marqueur gris signifie qu'aucune sortie n'est prévue. Un contour rouge avec un **!** signale un point noir.
- Au toucher d'un marqueur, une bulle affiche la crique, son ambassadeur·rice, la prochaine sortie et deux boutons : **Voir les sorties** et **Organiser ici**.
- Le sélecteur en haut à droite propose trois fonds de carte :
  - **Plan IGN** (par défaut),
  - **Photo aérienne** IGN, pratique pour repérer l'estran,
  - **Plan Esri** (secours).
- Si le serveur IGN répond mal, chaque tuile est redemandée deux fois, puis la carte bascule automatiquement sur Esri.
- Sans connexion Internet, un schéma simplifié de la rade s'affiche à la place.

**Les points noirs**
- N'importe qui peut **signaler un point noir** : une crique, un type de déchet principal et une description facultative.
- Les autres utilisateurs touchent **👀 Je l'ai vu aussi** : les points noirs les plus vus remontent en haut de la liste.
- **Organiser une sortie ici** ouvre le formulaire de l'onglet Proposer avec la crique déjà choisie.
- Quand une collecte est déclarée sur la crique, ses points noirs passent automatiquement en « nettoyés ».

**Les criques à adopter**
- La liste des 8 criques par secteur, avec leur ambassadeur·rice.
- **Adopter** une crique fait de vous son ambassadeur·rice. **Quitter** vous en retire.

### 3.3 ➕ Onglet « Proposer »

Le formulaire pour créer une sortie :

| Champ | Détail |
|---|---|
| Titre | Facultatif : sinon « Ramassage + nom de la crique » |
| Crique | Liste groupée par secteur |
| Date et heure de début | Pré-remplies sur la prochaine basse mer en journée |
| Nombre de places | De 2 à 80 |
| J'adopte aussi cette crique | Proposé seulement si la crique n'a pas encore d'ambassadeur·rice |

**L'aide à la marée en direct** : dès qu'on change la date ou l'heure, un encadré indique la basse mer, le coefficient et la qualité du créneau. Si le créneau n'est pas idéal, un bouton **Caler sur la basse mer** corrige l'heure automatiquement.

**Contrôles** : date et heure obligatoires, sortie dans le futur, nombre de places entre 2 et 80.

### 3.4 💧 Onglet « Mon impact »

**Le compteur personnel** : kilos ramassés, nombre de sorties, criques adoptées et équivalent en bouteilles plastiques.

**Le goéland mascotte** 🐦

Chaque bénévole a son goéland, qui **grandit avec les kilos ramassés** :

| Stade | Nom | Seuil |
|---|---|---|
| 1 | Œuf de goéland | 0 kg |
| 2 | Poussin | 1 kg |
| 3 | Goéland juvénile (plumage brun) | 10 kg |
| 4 | Goéland argenté | 30 kg |
| 5 | Goéland marin (avec casquette de marin) | 75 kg |

- Une **jauge** indique combien de kilos il manque pour le stade suivant, et une frise montre les stades débloqués.
- **L'humeur** dépend de la dernière collecte : content (moins de 10 jours), s'ennuie (10 à 30 jours), boude (plus de 30 jours).
- **Toucher le goéland** le fait sauter et parler : kilos restants, prochaine sortie, prochaine basse mer, blagues sur les mégots…
- **Lui donner un nom** : des idées de noms bretons sont proposées (Kouign, Bigorneau, Krill Bill…). Le nom apparaît dans le Top goélands.
- **Évolution** : quand une collecte fait passer au stade suivant, une fenêtre « ✨ Évolution ! » s'affiche.

**La garde-robe bretonne** 👕

Chaque badge débloque un accessoire pour le goéland. Un seul accessoire par emplacement.

| Accessoire | Emplacement | Badge qui le débloque |
|---|---|---|
| 🧤 Gants de ramassage | Aile | Première marée |
| 🧶 Bonnet rouge | Tête | Dix kilos |
| 🌧️ Suroît jaune | Tête | Zéro mégot |
| 🕶️ Lunettes de soleil | Yeux | Chasseur·se de plastique |
| 👕 Marinière | Corps | Fidèle des marées |
| 🧥 Ciré jaune | Corps | Cinquante kilos |
| 🧣 Foulard de marin | Cou | Gardien·ne de crique |
| 🔭 Jumelles de vigie | Cou | Sentinelle de la rade |

**Les badges**

| Badge | Condition |
|---|---|
| Première marée | Déclarer une première collecte |
| Dix kilos | 10 kg au total |
| Cinquante kilos | 50 kg au total |
| Fidèle des marées | Participer à 3 sorties |
| Chasseur·se de plastique | 5 kg de plastiques |
| Zéro mégot | Déclarer des mégots |
| Gardien·ne de crique | Adopter une crique |
| Sentinelle de la rade | Signaler un point noir |

**Partager mon impact** : un message prêt à copier pour les réseaux sociaux.

### 3.5 〰️ Onglet « La rade »

Les résultats de toute la communauté :
- **le total retiré de la rade**, le nombre de bénévoles, de sorties et de criques adoptées ;
- **l'objectif collectif d'une tonne**, avec une barre de progression ;
- **la répartition par type de déchet** (plastiques, mégots, verre, filets, métal, autres) ;
- **la Coupe de la rade** : le classement des secteurs, avec médailles ;
- **le Top goélands** : les 5 bénévoles les plus actifs, avec leur goéland habillé. Votre ligne est surlignée, même si vous n'êtes pas dans le top 5 ;
- **les derniers bilans** déclarés ;
- les boutons **♻️ Que faire des déchets ramassés ?**, **🐞 Signaler un bug** et **Réinitialiser la démo**.

### 3.6 👤 Compte utilisateur

Le bouton en haut à droite affiche **« Créer un compte »** pour un visiteur, ou votre pseudo une fois connecté.

**Créer un compte**
| Champ | Règle |
|---|---|
| Pseudo | Obligatoire, 3 à 20 caractères, lettres, chiffres, `-`, `_` ou `.` (pas d'espace ni d'emoji), **unique** |
| E-mail | Facultatif, format vérifié |
| Mot de passe | 6 caractères minimum |
| Confirmation | Doit être identique au mot de passe |
| Charte des bénévoles | Doit être acceptée |

**La vérification du pseudo se fait pendant la saisie :**
- ✅ « Ce pseudo est disponible » ;
- ❌ champ vide, trop court, trop long ou caractères interdits : message précis ;
- ❌ **pseudo déjà pris** : « « Goeland29 » est déjà pris par un autre utilisateur », avec **3 pseudos libres proposés** qu'on peut toucher pour les choisir.

La comparaison ignore les majuscules et les accents : « camille » est refusé si « Camille » existe.

**Les pseudos déjà pris** sont ceux des bénévoles de la démo (Yann, Camille, Erwan, Maryse…), ceux des comptes créés sur l'appareil, et une liste d'utilisateurs simulés : `Goeland29`, `MareeHaute`, `Brestoise`, `SurfeurDuMinou`, `Kerhorre`, `LaisseDeMer`, `Bigoudenne`, `RadeRunner`, `Nolwenn29`, `Capitaine`, `Plougastelois`, `EcoBreizh`, `Tamm`, `Matelot`, `PenArBed`, `Lila`, `Admin`, `Moderateur`, `MareeClaire`.

**Se connecter** : pseudo et mot de passe. Les messages d'erreur distinguent « Aucun compte avec ce pseudo » et « Mot de passe incorrect ».

**Le profil** (une fois connecté) : goéland, e-mail, date d'inscription, kilos et grade, puis :
- **Changer de pseudo** (mêmes vérifications). Kilos, sorties, criques adoptées, nom et tenue du goéland suivent le nouveau pseudo ;
- **🐞 Signaler un bug** ;
- **Se déconnecter** ;
- la liste de **mes signalements de bug**.

### 3.7 ♻️ Guide « Que faire de mes déchets ? »

Accessible depuis chaque sortie (« Et après ? »), depuis la déclaration de collecte et depuis l'onglet La rade.

**Une fiche par type de déchet**, avec le tri, la filière et une astuce :
| Déchet | En résumé |
|---|---|
| 🚬 Mégots | À garder à part. Filière de recyclage : **MéGO!** (Bourg-Blanc, Finistère), avec des kits d'envoi par La Poste (payants) |
| 🧴 Plastiques | Bac jaune s'ils sont à peu près propres, sinon ordures ménagères |
| 🍾 Verre | Conteneur à verre. Tessons coupants protégés, puis ordures ménagères |
| 🪢 Filets et cordages | À part. Filière de recyclage : **Fil & Fab** (Brest) pour les filets en polyamide |
| 🥫 Métal | Canettes au bac jaune, ferraille en déchèterie |
| 🧦 Divers | Ordures ménagères ou déchèterie selon le volume. Ne pas ramasser la laisse de mer naturelle |

**⚠️ Déchets dangereux, à ne pas toucher** : objets ressemblant à des munitions (appeler le **196** ou le **17**), seringues, bidons chimiques, bouteilles de gaz, fusées de détresse.

**Gros volumes** : l'organisateur·rice prévient la mairie ou Brest métropole quelques jours avant la sortie pour convenir d'un enlèvement.

**Les 5 déchèteries de Brest métropole**, avec un bouton **Y aller** qui ouvre Plans : Spernot, Vern, Lavallot (Guipavas), Mescouezel (Plouzané), Plougastel-Daoulas.

### 3.8 🐞 Signaler un bug

| Champ | Détail |
|---|---|
| Type de problème | Affichage, bouton qui ne fait rien, carte, horaires de marée, données incorrectes, lenteur ou plantage, autre |
| Écran concerné | Pré-rempli avec l'onglet ouvert |
| Gravité | Détail, Gênant ou Bloquant |
| Description | Obligatoire, 15 caractères minimum |

Sont ajoutés automatiquement : la version de l'appli, la taille de l'écran, l'appareil et le navigateur.

Chaque signalement reçoit un numéro (**BUG-001**, **BUG-002**…). Le bouton **Copier le rapport** donne un texte prêt à coller dans une *issue* GitHub.

### 3.9 📱 Installation sur iPhone

L'appli peut être ajoutée à l'écran d'accueil comme une vraie application : icône goéland, nom « Marée Claire », ouverture en plein écran sans barre d'adresse, et respect de l'encoche de l'iPhone. Voir la section [5.3](#53-sur-iphone-simulateur-xcode-ou-vrai-téléphone).

### 3.10 Accessibilité

- Polices lisibles (Atkinson Hyperlegible, conçue pour les personnes malvoyantes).
- Contrastes vérifiés, mode sombre automatique selon le réglage du téléphone.
- Navigation au clavier, focus visible en jaune, libellés pour les lecteurs d'écran.
- Animations désactivées si l'utilisateur a demandé à réduire les mouvements.

---

## 4. Parcours de démonstration

Ce scénario de 3 minutes montre l'essentiel de l'appli, par exemple pour une soutenance ou une vidéo.

1. **Accueil** : montrer la marée du jour, puis cocher **Brest** et **Plouzané** dans le filtre.
2. **Compte** : toucher **Créer un compte**, essayer `Goeland29` (déjà pris), choisir un pseudo proposé, terminer l'inscription.
3. **Sortie** : **Rejoindre** une sortie, puis **📅 Agenda**.
4. **Collecte** : **Déclarer ma collecte** avec 30 kg de plastiques, 20 kg de verre et 0,5 kg de mégots.
   - Le goéland évolue en **Goéland argenté**.
   - Plusieurs badges et accessoires se débloquent.
5. **Mon impact** : habiller le goéland (ciré jaune, suroît, lunettes), le toucher pour qu'il parle, lui donner un nom.
6. **Carte** : toucher une crique, **signaler un point noir**, puis **Organiser une sortie ici**.
7. **Proposer** : changer l'heure, voir l'aide à la marée, toucher **Caler sur la basse mer**.
8. **La rade** : montrer l'objectif d'une tonne, la Coupe de la rade et le Top goélands avec votre goéland habillé.
9. **Guide** : ouvrir **♻️ Que faire des déchets ramassés ?** (mégots → MéGO!, filets → Fil & Fab).
10. **Bug** : **🐞 Signaler un bug**, puis **Copier le rapport**.

Pour repartir de zéro : bouton **Réinitialiser la démo** en bas de l'onglet La rade.

---

## 5. Installation et lancement

### 5.1 Prérequis

- Un navigateur récent : Chrome, Safari, Firefox ou Edge.
- **Python 3** pour le petit serveur local (déjà installé sur macOS ; vérifier avec `python3 --version`).
- Une connexion Internet pour les polices, la carte et les marées réelles. Sans connexion, l'appli fonctionne avec le schéma de la rade et le modèle de marée simplifié.

### 5.2 Lancer en local

```bash
cd ~/Documents/maree_claire
python3 -m http.server 8000
```

- Ouvrir **http://localhost:8000**.
- Laisser le terminal ouvert tant qu'on utilise l'appli.
- Arrêter le serveur : **Ctrl + C**.

> **Pourquoi un serveur ?** Ouvrir `index.html` directement fonctionne en partie, mais certains navigateurs bloquent alors la carte, le stockage ou l'ajout à l'écran d'accueil. Le serveur local évite ces problèmes.

**Si le port est déjà utilisé** (`OSError: [Errno 48] Address already in use`) : le serveur tourne déjà dans un autre terminal. Il suffit d'ouvrir localhost:8000. Pour le redémarrer :

```bash
lsof -ti :8000 | xargs kill
python3 -m http.server 8000
```

Avec VS Code, on peut aussi utiliser l'extension **Live Server** : clic droit sur `index.html`, puis **Open with Live Server**.

### 5.3 Sur iPhone (simulateur Xcode ou vrai téléphone)

**Simulateur Xcode**
1. Lancer le serveur local (section 5.2).
2. Dans Xcode : **Xcode → Open Developer Tool → Simulator**.
3. Dans un autre terminal :
   ```bash
   xcrun simctl openurl booted http://localhost:8000
   ```
   ou ouvrir Safari dans le simulateur et taper `localhost:8000`.
4. Ajouter l'icône : **Partager → Plus → Sur l'écran d'accueil → Ajouter**.

**Vrai téléphone** : utiliser l'adresse GitHub Pages (section 5.4), puis l'ajouter à l'écran d'accueil de la même façon.

**Astuces pour la démo** : dans le simulateur, **Cmd + S** fait une capture d'écran et **File → Record Screen** enregistre une vidéo.

### 5.4 Mettre en ligne avec GitHub Pages

1. Envoyer les fichiers sur GitHub (section 10).
2. Dans le dépôt : **Settings → Pages**.
3. Choisir la branche (`main`) et le dossier `/ (root)`, puis **Save**.
4. L'appli est en ligne après une minute ou deux, à l'adresse `https://<utilisateur>.github.io/<depot>/`.

> ⚠️ Ne jamais mettre en ligne une clé API dans `app.js` (voir section 9.2).

---

## 6. Structure du projet

```
maree_claire/
├── index.html             Page unique : en-tête, logo, zones de contenu, chargement des scripts
├── style.css              Toute la mise en forme (thème clair et sombre, mobile d'abord)
├── app.js                 Toute la logique : données, marées, vues, interactions
├── apple-touch-icon.png   Icône de l'appli sur l'écran d'accueil (180×180)
├── README.md              Ce document
└── .vscode/
    └── launch.json        Configuration de débogage VS Code (facultative)
```

### Dépendances externes (chargées par Internet, sans installation)

| Ressource | Rôle | Si elle manque |
|---|---|---|
| Google Fonts (Bricolage Grotesque, Atkinson Hyperlegible) | Polices | Polices système de secours |
| Leaflet 1.9.4 (unpkg) | Carte interactive | Schéma de la rade en SVG |
| Tuiles IGN Géoplateforme | Fond de carte et photo aérienne | Bascule automatique sur Esri |
| Tuiles Esri World Topo | Fond de carte de secours | – |
| API Stormglass (facultative) | Marées réelles | Modèle de marée simplifié |

---

## 7. Architecture technique

### 7.1 Principe général

- **Application monopage** (SPA) en JavaScript « vanilla », sans framework ni étape de compilation.
- **Un seul objet d'état** `state`, enregistré dans le `localStorage` du navigateur après chaque action.
- **Rendu par chaînes HTML** : chaque onglet est une fonction `viewXxx()` qui renvoie du HTML. La fonction `render()` l'injecte dans `<main id="view">`.
- **Un seul écouteur de clics** pour toute l'appli : chaque bouton porte un attribut `data-act` (l'action) et éventuellement `data-id`. La fonction `onAct(el)` les distribue.
- **Les formulaires** sont gérés par un seul écouteur `submit`, qui distingue les formulaires par leur `id`.

### 7.2 Les sections de `app.js`

| Section | Contenu |
|---|---|
| Constantes et utilitaires | Durées, formatage des dates, heures et kilos, échappement HTML (`esc`) |
| Données de référence | `SECTEURS`, `CRIQUES0` (avec coordonnées GPS), `CATS` (types de déchets) |
| Modèle de marée | Calcul approché des basses mers et coefficients (`mNextLW`, `mCoefAt`…) |
| Marées réelles | Appel Stormglass, cache de 12 h, repli sur le modèle (`loadTides`, `nextLW`, `coefAt`, `levelAt`) |
| Données de démonstration | `seed()` : sorties, bilans, points noirs, goélands des autres bénévoles |
| Calculs d'impact | `totals()`, `myStats()`, `grade()`, `BADGES`, `unlocked()` |
| Goéland mascotte | `gullSVG(stade, humeur, accessoires)`, garde-robe `ACCS`, humeur, répliques |
| Vues | `tideHero`, `viewSorties`, `viewCarte`, `viewProposer`, `viewImpact`, `viewRade` |
| Carte | `initMap()` avec Leaflet, fonds IGN/Esri, marqueurs et bulles |
| Fenêtres | `openDeclare`, `openGuide`, `openReport`, `openAccount`, `openBug`, `openGullName`… |
| Comptes | `checkPseudo`, `takenPseudos`, `renameUser`, `USERS_SIM` |
| Interactions | `onAct()` (clics) et l'écouteur `submit` (formulaires) |

### 7.3 Le calcul des marées

**Sans clé API (par défaut)**, un modèle simplifié est utilisé :
- une basse mer de référence et une période semi-diurne de **12 h 25 min** ;
- un cycle vive-eau / morte-eau de **14,77 jours** pour faire varier le coefficient entre 25 et 115.

Ce modèle donne des horaires **indicatifs**, d'où la mention « vérifiez les horaires officiels du SHOM ».

**Avec une clé Stormglass**, l'appli récupère les vraies pleines et basses mers de Brest sur 10 jours. Le résultat est gardé en cache 12 heures, soit au plus deux requêtes par jour. Le coefficient est **estimé** à partir du marnage (coefficient ≈ marnage ÷ 6,1 m × 100).

### 7.4 La qualité d'un créneau

Pour une sortie de 2 heures, l'appli compare le **milieu de la sortie** à la basse mer la plus proche :

| Écart | Pastille |
|---|---|
| ≤ 45 min | 🟢 Calée sur la basse mer |
| ≤ 90 min | 🟠 Un peu loin de la basse mer |
| > 90 min | 🔴 Estran peu découvert |

Le créneau idéal (bouton **Caler sur la basse mer**) commence une heure avant la basse mer, arrondi au quart d'heure.

---

## 8. Données et stockage

### 8.1 Ce qui est enregistré

Tout est stocké **uniquement dans le navigateur** (`localStorage`). Rien n'est envoyé à un serveur.

| Clé | Contenu |
|---|---|
| `maree-claire-v1` | L'état complet de l'appli |
| `maree-claire-tides-v1` | Le cache des marées réelles (si Stormglass est utilisé) |

### 8.2 Structure de l'état

```js
{
  v: 1,                    // version du format
  me: "Invité·e",          // pseudo de l'utilisateur courant
  account: null,           // { pseudo, email, since } si connecté
  accounts: {},            // comptes créés sur l'appareil (mot de passe haché)
  tab: "sorties",          // onglet ouvert
  filtres: [],             // secteurs cochés ([] = tous)
  sorties: [...],          // { id, titre, criqueId, start, places, org, parts[] }
  bilans: [...],           // { id, sortieId, pseudo, ts, kg: { plastique, megots, ... } }
  criques: [...],          // { id, nom, secteur, amb, lat, lng }
  signalements: [...],     // points noirs : { id, criqueId, type, note, par, ts, votes[], resolu }
  gullNames: {},           // nom du goéland de chaque bénévole
  outfits: {},             // accessoires portés par chaque goéland
  bugs: [...]              // signalements de bug : { id, cat, ecran, grav, desc, par, ts, ... }
}
```

Quand une ancienne version de l'état est chargée, la fonction `load()` ajoute automatiquement les champs manquants (filtres, comptes, bugs, coordonnées des criques…).

### 8.3 Remettre à zéro

- Dans l'appli : **La rade → Réinitialiser la démo** (sorties et bilans de démonstration).
- Effacement complet, dans la console du navigateur :
  ```js
  localStorage.clear(); location.reload();
  ```

### 8.4 Données personnelles

- Le pseudo est public ; l'e-mail est facultatif.
- Aucune donnée ne quitte l'appareil dans cette version.
- Dans une vraie version en ligne, il faudra informer les utilisateurs (RGPD), permettre la suppression du compte et sécuriser les mots de passe côté serveur.

---

## 9. Personnaliser l'application

### 9.1 Ajouter ou déplacer une crique

Dans `app.js`, tableau `CRIQUES0` :

```js
{ id: "minou", nom: "Plage du Minou", secteur: "plouzane", amb: "Yann", lat: 48.3376, lng: -4.6135 },
```

- `secteur` : `plouzane`, `brest`, `relecq` ou `plougastel`.
- Pour trouver des coordonnées : clic droit sur le lieu dans Google Maps, puis cliquer sur les chiffres pour les copier.
- Les positions de Tinduff et Lauberlac'h ont été vérifiées ; les autres sont approximatives, à quelques centaines de mètres près.

### 9.2 Activer les marées réelles (Stormglass)

1. Créer un compte gratuit sur stormglass.io (10 requêtes par jour, usage non commercial).
2. Copier la clé API dans `app.js` :
   ```js
   const STORMGLASS_KEY = "votre-clé";
   ```
3. Recharger : la note sous la courbe indique « Horaires Stormglass ».

> ⚠️ **Ne jamais publier la clé** (GitHub, site en ligne) : n'importe qui pourrait la lire dans le code et épuiser le quota. Pour une version en ligne, il faut un petit serveur intermédiaire (fonction Netlify, Vercel ou Cloudflare Worker) qui garde la clé. Pour des horaires officiels, le SHOM propose une API payante.

### 9.3 Fond de carte par défaut

Dans `initMap()`, remplacer `plan.addTo(MAP);` par `esri.addTo(MAP);` pour démarrer sur le plan Esri, ou par `photo.addTo(MAP);` pour la photo aérienne.

### 9.4 Textes et contenus

| À modifier | Où dans `app.js` |
|---|---|
| Anecdotes « Le saviez-vous ? » | `FACTS` |
| Paliers du goéland | `GRADES` |
| Badges | `BADGES` |
| Accessoires | `ACCS` |
| Idées de noms de goéland | `NAME_IDEAS` |
| Pseudos déjà pris (simulés) | `USERS_SIM` |
| Fiches du guide des déchets | `GUIDE` |
| Déchèteries | `DECHETERIES` |
| Types de bug | `BUG_CATS` |
| Version affichée | `APP_VERSION` |

### 9.5 Couleurs

Toutes les couleurs sont des variables CSS en haut de `style.css` (`:root`) : `--hero` (bleu mer), `--sun` (jaune bouée), `--bg` (sable), etc. Le mode sombre a ses propres valeurs dans le bloc `@media (prefers-color-scheme: dark)`.

### 9.6 Forcer le rechargement après une mise à jour

Les navigateurs gardent `app.js` et `style.css` en mémoire. Après chaque modification, augmenter le numéro de version dans `index.html` :

```html
<link rel="stylesheet" href="style.css?v=5">
<script src="app.js?v=5"></script>
```

---

## 10. Travailler en équipe avec Git

### Branches

| Branche | Usage |
|---|---|
| `main` | Version stable, présentée et mise en ligne |
| `develop` | Travail en cours de l'équipe |

### Envoyer son travail

```bash
cd ~/Documents/maree_claire
git pull origin develop --no-rebase      # récupérer le travail des autres d'abord
git add index.html app.js style.css apple-touch-icon.png README.md
git commit -m "Description claire du changement"
git push origin develop
```

Puis ouvrir une **Pull Request** de `develop` vers `main` sur GitHub pour que l'équipe valide.

### En cas de conflit

1. Ouvrir le fichier en conflit dans VS Code.
2. Pour chaque zone, choisir **Accept Current Change** (la vôtre), **Accept Incoming Change** (celle de l'équipe) ou **Accept Both Changes**.
3. Vérifier qu'il ne reste **aucune** ligne `<<<<<<<`, `=======` ou `>>>>>>>`. Dans un fichier CSS, elles cassent les styles qui suivent.
4. Valider :
   ```bash
   git add .
   git commit --no-edit
   git push origin develop
   ```

### Bonnes pratiques

- Un commit = un changement compréhensible.
- Ne jamais commiter de clé API ni de mot de passe.
- Les rapports de bug de l'appli (**Copier le rapport**) peuvent être collés directement dans les *Issues* GitHub.

---

## 11. Limites connues du MVP

| Limite | Conséquence | Piste |
|---|---|---|
| Pas de serveur | Les données (comptes, sorties, bilans) restent sur un seul appareil | Base de données partagée (Firebase, Supabase…) |
| Comptes simulés | Mot de passe haché simplement, sans sécurité réelle | Authentification côté serveur |
| Pseudos « déjà pris » simulés | Liste fixe dans le code | Vérification auprès du serveur |
| Bugs signalés stockés localement | L'équipe ne les reçoit pas automatiquement | Envoi vers une *issue* GitHub ou un formulaire |
| Marées approximatives sans clé | Horaires indicatifs seulement | Stormglass via un serveur, ou API du SHOM |
| Coefficient estimé | Approximation à partir du marnage | Coefficients officiels du SHOM |
| Positions de certaines criques approximatives | Marqueurs décalés de quelques centaines de mètres | Relevé GPS sur place |
| Données de démonstration | Bénévoles, sorties et bilans fictifs | Vraies données de l'association |
| Déclaration possible avant la sortie | Pratique pour la démo, pas réaliste | Bloquer avant l'heure de fin |

---

## 12. Pistes pour la suite

Idées à prioriser dans le backlog de l'équipe :

**Utiles en vrai**
- Heure limite de retour sur l'estran (mer remontante), pour la sécurité.
- Point de rendez-vous précis avec un bouton « Y aller ».
- Liste du matériel : à apporter et fourni par l'association.
- Estimation du poids par nombre de sacs (« 3 sacs de 50 L »).
- Météo de la sortie et annulation avec prévenance des inscrits.
- Export CSV ou PDF des bilans pour la mairie et les subventions.
- Fiche crique : accessibilité, difficulté, toilettes.

**Pour fédérer**
- Bingo des déchets pendant une sortie.
- « Cri du goéland » : un appel aux bénévoles proches pour une sortie éclair.
- « Fenêtres d'or » : alertes sur les grandes marées du week-end.
- QR codes sur les panneaux des criques.
- Wrapped de fin d'année, à la manière de Spotify.
- Mode équipes (promos, entreprises, clubs).
- Vote de la communauté pour les noms des goélands.

**Techniques**
- Mode hors ligne (service worker).
- Partage natif du téléphone pour « Partager mon impact ».
- Photo dans les signalements de points noirs.
- Notifications de rappel la veille d'une sortie.

---

## 13. Dépannage

| Problème | Solution |
|---|---|
| `Address already in use` | Le serveur tourne déjà : ouvrir localhost:8000. Sinon `lsof -ti :8000 \| xargs kill` puis relancer |
| L'ancienne version s'affiche | Augmenter le `?v=` dans `index.html` (section 9.6), ou **Cmd + Shift + R** dans Chrome |
| Page blanche | Ouvrir la console (**Cmd + Option + J** dans Chrome) et lire l'erreur |
| La carte reste grise ou blanche | Vérifier la connexion ; essayer « Plan Esri » dans le sélecteur de fonds |
| Filigrane « API KEY REQUIRED » sur la carte | Ancien fond CARTO : mettre à jour `app.js` |
| La note dit « modèle simplifié » malgré la clé | Console : 401 = clé fausse, 402 ou 429 = quota dépassé |
| Styles cassés en bas de la page | Chercher des marques de conflit Git (`<<<<<<<`) dans `style.css` |
| Pas d'option « Sur l'écran d'accueil » sur iPhone | Menu **Partager**, puis **Plus** dans la rangée des actions (pas celle des applis) |
| Le pseudo est refusé | Lire le message : déjà pris, trop court, ou caractère interdit (espace, emoji) |
| Tout remettre à zéro | Console : `localStorage.clear(); location.reload();` |

---

## 14. Crédits et sources

**Projet** : réalisé par les **Goélands de la rade** dans le cadre du module de gestion de projet (M2).

**Données et services**
- Fonds de carte : © **IGN** Géoplateforme (plan et photo aérienne), © **Esri** (secours).
- Carte interactive : **Leaflet**, données © contributeurs **OpenStreetMap**.
- Marées réelles (facultatif) : **Stormglass**. Horaires officiels : **SHOM**.
- Déchèteries : Brest métropole (brest.fr).
- Filières de recyclage citées : **MéGO!** (mégots, Bourg-Blanc) et **Fil & Fab** (filets de pêche, Brest).

**Polices** : Bricolage Grotesque et Atkinson Hyperlegible (Google Fonts).

**Illustrations** : le logo, l'icône et le goéland mascotte (5 stades et garde-robe) sont des dessins originaux en SVG, générés par le code.

---

> 🌊 *Vérifiez toujours les horaires officiels de marée et la météo avant une sortie sur l'estran. Ne vous approchez pas des zones dangereuses (falaises, vase, mer montante).*
