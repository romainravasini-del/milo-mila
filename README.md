# Milo & Mila — Compagnon d'Apprentissage CP & IA Adaptative

Application EdTech vocale, graphique et adaptative pour l'apprentissage de la lecture et de l'écriture au Cycle 2 (CP), avec mode inclusif **DYS / ULIS**.

---

## Structure du dépôt

```text
milo-mila/
├── frontend/               # Application Web tactile actuelle (Canvas 2D, Web Speech API, progressions CP)
│   ├── index.html
│   ├── app.js              # Moteur principal, ProgressionManager.ORDER (39 sons), dictionnaire phonemes, localStorage
│   ├── cleaned_style.css
│   ├── lessons_data.js     # Leçons d'étude de la langue & exercices (LessonsData)
│   ├── competencies_data.js# Compétences officielles Cycle 2 (CompetencyData)
│   ├── image_dictionary.js # Dictionnaire imagier mots + emojis par son (ImageDictionary)
│   ├── instructions_config.js
│   ├── majuscules.js
│   ├── data/maps/          # Cartes 15x15 par période et par son (map_p1..p5, map_son_*)
│   └── assets/             # Polices officielles Éduscol (Belle Allure, Marelle) & illustrations
├── backend/                # Refonte Python / Django + modules IA (NLP, Speech, ML)
│   └── requirements.txt
└── docs/                   # Documentation technique & pédagogique
```

---

## MCD de l'existant (`frontend/`)

```mermaid
erDiagram
    SLOT_ELEVE ||--o{ PROGRESSION_SON : "maitrise (masteredSounds)"
    SLOT_ELEVE ||--o{ QUETE_VALIDEE : "valide (completedLessonsQuests)"
    SLOT_ELEVE ||--o{ EVALUATION_COMPETENCE : "obtient (evaluationGrades)"

    PERIODE_CP ||--|{ SON_GRAPHEME : "contient (ORDER)"
    PERIODE_CP ||--|| CARTE_MONDE : "a une map (map_p1..p5.json)"
    SON_GRAPHEME ||--|| CARTE_MONDE : "a une map (map_son_*.json)"
    SON_GRAPHEME ||--o{ MOT_IMAGIER : "illustre (ImageDictionary)"
    SON_GRAPHEME ||--o{ PROGRESSION_SON : "est maitrise dans"

    DOMAINE_PROGRAMME ||--|{ COMPETENCE_CP : "regroupe (CompetencyData)"
    COMPETENCE_CP ||--o{ EVALUATION_COMPETENCE : "evalue"
    COMPETENCE_CP }o..o{ SON_GRAPHEME : "debloquee selon (checkFunc)"

    LECON_ETUDE_LANGUE ||--|{ EXERCICE_QUETE : "contient (LessonsData)"
    EXERCICE_QUETE ||--o{ QUETE_VALIDEE : "est valide dans"

    SLOT_ELEVE {
        int slotId PK "1, 2 ou 3 (localStorage)"
        boolean hasSeenIntro
        string playerGender
        int playerHairStyle
        string playerAccessory
        string playerCostume
        json playerColors
    }

    PERIODE_CP {
        string id PK "P1 a P5"
        string nom
    }

    SON_GRAPHEME {
        string code PK "a, i, l, ... h_w (39 sons)"
        int ordreProgression "index dans ORDER"
        string phonetique "dictionnaire phonemes"
    }

    MOT_IMAGIER {
        string mot PK "ex: ananas, lit"
        string img "null ou chemin"
        string emoji "ex: ananas"
    }

    CARTE_MONDE {
        string name PK "ex: literatia_p1, literatia_son_a"
        int width "15"
        int height "15"
        json startPos "gridX, gridY"
        json data "matrice 15x15"
    }

    DOMAINE_PROGRAMME {
        string id PK "phono, alpha, ..."
        string title "Langage Oral, Lecture..."
        string icon
    }

    COMPETENCE_CP {
        string id PK "ex: oral_ecoute, lect_phono"
        string label
        string rule "checkFunc(mastered, period)"
    }

    LECON_ETUDE_LANGUE {
        string code PK "maj, point, ..."
        string niveau "cp / ce1"
        string title
        text ruleDesc
    }

    EXERCICE_QUETE {
        string name
        text instruction
        json sentence "liste de mots"
        json correctIndices
    }
```

### Limite actuelle identifiée
Aujourd'hui, les données élèves sont stockées en JSON brut dans `localStorage` (`misquest_progression_slot_{1..3}`), sans historique granulaire des essais : on sait qu'un son est validé, mais pas **combien d'essais**, **en combien de temps**, ni **quelles confusions** ont été commises.

---

## Architecture cible v2 (Python POO / Django / DevIA Simplon)

1. **Modèles POO & Base SQL (`backend/`)** :
   - `ProfilEleve` (pseudonymisé RGPD, `mode_dys: bool`)
   - `Grapheme` / `Competence` (importés par script ETL depuis `frontend/lessons_data.js`, `competencies_data.js` et `data/maps/*.json`)
   - `Tentative` *(classe mère)* → `TentativeLecture` (transcription, confusions phonémiques) & `TentativeEcriture` (coordonnées `(x, y, t)`, score géométrique)
2. **Générateur IA 100 % déchiffrable** : génération de phrases personnalisées filtrées par un validateur phonémique Python (`ValidateurDechiffrable`) selon les sons déjà maîtrisés par l'élève.
3. **Analyse Speech & Tracé ML** : détection fine des confusions (`b/d`, `f/v`, `ch/j`) et profilage ML des difficultés pour le tableau de bord enseignant.
4. **Industrialisation** : API REST Django, conteneurisation Docker, tests `pytest` et CI/CD.
