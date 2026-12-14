# 🛠️ Guide de Modification Facile (Autonomie)

Ce guide vous explique comment modifier vous-même des éléments simples de votre application (mots de l'imagier, leçons, textes parlés ou styles) sans avoir besoin d'écrire du code complexe.

---

## 1. Modifier ou ajouter des mots à l'Imagier 🥑

Tous les mots illustrés par des emojis pour chaque son se trouvent dans le fichier **[image_dictionary.js](file:///c:/Users/InFla/OneDrive/Bureau/Misquest/web/image_dictionary.js)**.

### Comment faire :
1. Ouvrez [image_dictionary.js](file:///c:/Users/InFla/OneDrive/Bureau/Misquest/web/image_dictionary.js).
2. Repérez le son que vous voulez modifier (par exemple `"a"` ou `"i"`).
3. Modifiez les mots ou les emojis entre crochets `[...]`.
4. **Format d'une ligne :** `{ mot: "le_mot", emoji: "emoji_correspondant" }`

**Exemple :**
```javascript
"a": [
    { mot: "ananas", emoji: "🍍" },
    { mot: "avocat", emoji: "🥑" },
    { mot: "arbre", emoji: "🌳" }
],
```
*Astuce : Vous pouvez copier/coller une ligne, changer le mot et l'emoji pour en ajouter de nouveaux.*

---

## 2. Modifier les Fiches de Leçons 📖

Les textes explicatifs et les exemples du grimoire des leçons se trouvent dans le fichier **[lessons_data.js](file:///c:/Users/InFla/OneDrive/Bureau/Misquest/web/lessons_data.js)**.

### Comment faire :
1. Ouvrez [lessons_data.js](file:///c:/Users/InFla/OneDrive/Bureau/Misquest/web/lessons_data.js).
2. Chaque leçon possède une structure avec un titre, une règle et un exemple.

**Exemple de structure à modifier :**
```javascript
maj: {
    id: "maj",
    title: "La Lettre Majuscule",
    // La règle affichée à gauche :
    ruleDesc: "Chaque phrase commence toujours par une majuscule. C'est la première lettre de la phrase.",
    // La formule de récapitulatif :
    formulaText: "« La première lettre d'une phrase s'écrit en majuscule »",
    // L'exemple de phrase pour l'exercice :
    exampleSentence: "Le bébé va à l'école.",
    // Les mots découpés en étiquettes pour l'exercice interactif :
    words: ["Le", "bébé", "va", "à", "l'école."]
}
```
*Modifiez simplement le texte entre guillemets pour changer ce qui est affiché à l'écran.*

---

## 3. Modifier les consignes de jeu (Écrit & Audio TTS) 🎤

Toutes les consignes affichées à l'écran et dictées par la voix de l'application sont centralisées dans le fichier **[instructions_config.js](file:///c:/Users/InFla/OneDrive/Bureau/Misquest/web/instructions_config.js)**.

### Comment faire :
1. Ouvrez [instructions_config.js](file:///c:/Users/InFla/OneDrive/Bureau/Misquest/web/instructions_config.js).
2. Chaque exercice (ex: `imagier_images`, `vrai_faux_sonore`) possède un objet avec deux paramètres :
   * `text` : La consigne écrite à l'écran.
   * `speech` : Ce que dit la voix (synthèse vocale).
3. **Format d'une consigne :**
```javascript
vrai_faux_sonore: {
    text: "Entends-tu le son [{son}] dans \"{mot}\" ?",
    speech: "Entends-tu le son {son} dans {mot} ?"
}
```
*Note : Les éléments entre accolades comme `{son}` ou `{mot}` sont remplacés automatiquement par le jeu en fonction de la question en cours. Ne les effacez pas !*

---

## 4. Modifier les couleurs ou la taille des textes 🎨

Toutes les règles d'apparence visuelle sont définies dans le fichier **[style.css](file:///c:/Users/InFla/OneDrive/Bureau/Misquest/web/style.css)**.

### Ajuster la taille des textes (Responsive) :
Nous utilisons la fonction CSS `clamp()` qui permet de définir une taille de texte fluide s'adaptant à l'écran :
`font-size: clamp([TailleMinimale], [TailleFluide], [TailleMaximale]);`

**Exemple :**
* `font-size: clamp(14px, 2cqw, 20px);`
  * Le texte fera au minimum `14px` sur téléphone.
  * Il grandira jusqu'à `20px` sur grand écran.

### Changer une couleur :
Cherchez les codes couleur au format Hexadécimal (ex: `#FFD54F` pour le jaune) et remplacez-les.
* Vous pouvez trouver des codes couleur facilement sur des sites comme [coolors.co](https://coolors.co/) ou via Google.

---

## ⚠️ TRÈS IMPORTANT : Éviter le cache du navigateur (Versionneur) 🔄

Les navigateurs internet gardent en mémoire (cache) les fichiers `style.css`, `app.js` et `instructions_config.js` pour aller plus vite. Si vous modifiez un fichier, vos changements risquent de ne pas apparaître immédiatement.

Pour forcer le navigateur à charger votre nouvelle version, vous devez incrémenter le numéro de version dans le fichier **[index.html](file:///c:/Users/InFla/OneDrive/Bureau/Misquest/web/index.html)**.

### Comment faire :
1. Ouvrez [index.html](file:///c:/Users/InFla/OneDrive/Bureau/Misquest/web/index.html).
2. Tout en haut (ligne ~23), cherchez : `<link rel="stylesheet" href="style.css?v=62">`
   * Si vous modifiez le CSS, remplacez `v=62` par `v=63`.
3. Tout en bas (ligne ~610), cherchez :
   * `<script src="instructions_config.js?v=53"></script>` (si vous changez les consignes, changez `v=53` par `v=54`).
   * `<script src="app.js?v=67"></script>` (si vous changez le code général, changez `v=67` par `v=68`).
4. Enregistrez et rechargez la page !
