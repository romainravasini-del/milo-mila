# Milo & Mila — Compagnon d'Apprentissage CP & IA Adaptative

Application EdTech vocale, graphique et adaptative pour l'apprentissage de la lecture et de l'écriture au Cycle 2 (CP), avec mode inclusif **DYS / ULIS**.

## Structure du dépôt

```text
milo-mila/
├── frontend/               # Application Web tactile actuelle (Canvas 2D, Web Speech API, progressions CP)
│   ├── index.html
│   ├── app.js
│   ├── cleaned_style.css
│   ├── lessons_data.js     # Progressions graphémiques et mots
│   ├── competencies_data.js
│   ├── image_dictionary.js
│   ├── instructions_config.js
│   ├── majuscules.js
│   ├── data/maps/          # Cartes de sons et périodes (map_p1..p5, map_son_*)
│   └── assets/             # Polices officielles Éduscol (Belle Allure, Marelle) & illustrations
├── backend/                # Future architecture Python / Django + modules IA (NLP, Speech, ML)
└── docs/                   # Documentation technique & pédagogique
```

## Feuille de route v2 (Python / DevIA Simplon)

1. **Backend Django & SQL (RGPD)** : modélisation des classes, élèves pseudonymisés, graphèmes et historiques de tentatives.
2. **Générateur IA 100 % déchiffrable** : génération de phrases personnalisées filtrées par un validateur phonémique Python selon les sons déjà vus par l'élève.
3. **Analyse Speech & Tracé ML** : détection fine des confusions phonémiques (`b/d`, `f/v`, `ch/j`) et scoring du geste d'écriture sur les coordonnées `(x, y, t)`.
4. **Industrialisation** : conteneurisation Docker, tests `pytest` et CI/CD.
