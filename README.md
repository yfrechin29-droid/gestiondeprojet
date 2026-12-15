# Marée Claire – Zéro déchet en rade de Brest (MVP)

Application web mobile-first qui organise des sorties de ramassage de déchets calées sur la basse mer, avec adoption de criques par des ambassadeurs et compteur d'impact collectif.

## Lancer en local

Aucune dépendance, aucun build. Deux options :

- Ouvrir `index.html` dans un navigateur ;
- ou lancer un petit serveur : `python3 -m http.server 8000` puis ouvrir <http://localhost:8000>.


## Publier

Dépôt Git puis GitHub Pages (Settings > Pages > branche `main`, dossier `/`), ou glisser le dossier sur Netlify.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Structure de la page |
| `style.css` | Charte graphique (thème clair et sombre) |
| `app.js` | Données de démonstration, modèle de marée, vues et interactions |

## Fonctionnalités (backlog MVP)

US01 carte, US03 liste filtrable, US04 créneau de basse mer, US05 rejoindre une sortie, US07 créer une sortie, US08 adopter une crique, US10 bilan de collecte, US12 impact personnel et badges, US13 compteur de la rade, US14 partage (version simple).

## Limites

- Données enregistrées dans le `localStorage` du navigateur (non partagées entre utilisateurs) ; bouton « Réinitialiser la démo » dans l'onglet La rade.
- Marées : modèle harmonique simplifié et indicatif, à remplacer par les données du SHOM. Fonction `tideInfo` dans `app.js`.
- Carte : schéma SVG, lieux et sorties de démonstration.
- Pas de comptes : un pseudo suffit.

## Pistes après le MVP

Base de données partagée (ex. Supabase), authentification, carte Leaflet / OpenStreetMap, rappels, photos, export CSV pour l'association.
