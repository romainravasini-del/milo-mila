// === DICTIONNAIRE IMAGIER COMPLET ET ÉTENDU ===
// Chaque son pointe vers un tableau d'objets {mot, img, emoji}
// Tous les 'img' sont mis à null pour forcer l'usage des emojis.

const ImageDictionary = {
    // ── Son [A] ───────────────────────────────
    "a": [
        { mot: "ananas",    img: null,    emoji: "🍍" },
        { mot: "avocat",    img: null,    emoji: "🥑" },
        { mot: "abeille",   img: null,    emoji: "🐝" },
        { mot: "abricot",   img: null,    emoji: "🍑" },
        { mot: "araignée",  img: null,    emoji: "🕷️" },
        { mot: "avion",     img: null,    emoji: "✈️" },
        { mot: "arbre",     img: null,    emoji: "🌳" },
        { mot: "âne",       img: null,    emoji: "🫏" },
        { mot: "ballon",    img: null,    emoji: "🎈" },
        { mot: "banane",    img: null,    emoji: "🍌" },
        { mot: "chapeau",   img: null,    emoji: "🎩" },
        { mot: "salade",    img: null,    emoji: "🥗" },
        { mot: "gâteau",    img: null,    emoji: "🎂" },
        { mot: "lapin",     img: null,    emoji: "🐰" },
        { mot: "camion",    img: null,    emoji: "🚚" },
        { mot: "sac",       img: null,    emoji: "🎒" },
        { mot: "panda",     img: null,    emoji: "🐼" },
        { mot: "pyjama",    img: null,    emoji: "👕" }
    ],
    // ── Son [I] ───────────────────────────────
    "i": [
        { mot: "île",       img: null,    emoji: "🏝️" },
        { mot: "lit",       img: null,    emoji: "🛏️" },
        { mot: "riz",       img: null,    emoji: "🍚" },
        { mot: "nid",       img: null,    emoji: "🪹" },
        { mot: "tulipe",    img: null,    emoji: "🌷" },
        { mot: "souris",    img: null,    emoji: "🐭" },
        { mot: "fourmi",    img: null,    emoji: "🐜" },
        { mot: "igloo",     img: null,    emoji: "🧊" },
        { mot: "hibou",     img: null,    emoji: "🦉" },
        { mot: "pizza",     img: null,    emoji: "🍕" },
        { mot: "citron",    img: null,    emoji: "🍋" },
        { mot: "girafe",    img: null,    emoji: "🦒" },
        { mot: "papillon",  img: null,    emoji: "🦋" },
        { mot: "biscuit",   img: null,    emoji: "🍪" },
        { mot: "chemise",   img: null,    emoji: "👔" },
        { mot: "lion",      img: null,    emoji: "🦁" },
        { mot: "cerise",    img: null,    emoji: "🍒" },
        { mot: "crocodile", img: null,    emoji: "🐊" },
        { mot: "stylo",     img: null,    emoji: "🖊️" },
        { mot: "livre",     img: null,    emoji: "📖" }
    ],
    // ── Son [L] ───────────────────────────────
    "l": [
        { mot: "lit",       img: null,    emoji: "🛏️" },
        { mot: "lion",      img: null,    emoji: "🦁" },
        { mot: "lapin",     img: null,    emoji: "🐰" },
        { mot: "lune",      img: null,    emoji: "🌙" },
        { mot: "lampe",     img: null,    emoji: "💡" },
        { mot: "lavabo",    img: null,    emoji: "🚰" },
        { mot: "livre",     img: null,    emoji: "📖" },
        { mot: "lézard",    img: null,    emoji: "🦎" },
        { mot: "loup",      img: null,    emoji: "🐺" },
        { mot: "limace",    img: null,    emoji: "🐌" },
        { mot: "lunettes",  img: null,    emoji: "👓" },
        { mot: "lac",       img: null,    emoji: "🏞️" },
        { mot: "légume",    img: null,    emoji: "🥕" },
        { mot: "lettre",    img: null,    emoji: "✉️" },
        { mot: "lait",      img: null,    emoji: "🥛" },
        { mot: "liane",     img: null,    emoji: "🌿" },
        { mot: "libellule", img: null,    emoji: "🐞" },
        { mot: "labyrinthe",img: null,    emoji: "🌀" }
    ],
    // ── Son [U] ───────────────────────────────
    "u": [
        { mot: "lune",      img: null,    emoji: "🌙" },
        { mot: "statue",    img: null,    emoji: "🗿" },
        { mot: "tuba",      img: null,    emoji: "🤿" },
        { mot: "nuage",     img: null,    emoji: "☁️" },
        { mot: "fusée",     img: null,    emoji: "🚀" },
        { mot: "écureuil",  img: null,    emoji: "🐿️" },
        { mot: "tortue",    img: null,    emoji: "🐢" },
        { mot: "usine",     img: null,    emoji: "🏭" },
        { mot: "plume",     img: null,    emoji: "🪶" },
        { mot: "tutu",      img: null,    emoji: "👗" },
        { mot: "cactus",    img: null,    emoji: "🌵" },
        { mot: "bulle",     img: null,    emoji: "🫧" },
        { mot: "flûte",     img: null,    emoji: "🎵" },
        { mot: "autobus",   img: null,    emoji: "🚌" },
        { mot: "prune",     img: null,    emoji: "🫐" },
        { mot: "uniforme",  img: null,    emoji: "🥋" }
    ],
    // ── Son [R] ───────────────────────────────
    "r": [
        { mot: "rue",       img: null,    emoji: "🛣️" },
        { mot: "renard",    img: null,    emoji: "🦊" },
        { mot: "rose",      img: null,    emoji: "🌹" },
        { mot: "robot",     img: null,    emoji: "🤖" },
        { mot: "rat",       img: null,    emoji: "🐀" },
        { mot: "robe",      img: null,    emoji: "👗" },
        { mot: "roue",      img: null,    emoji: "🎡" },
        { mot: "riz",       img: null,    emoji: "🍚" },
        { mot: "râteau",    img: "assets/imagier/rateau.png",    emoji: "🧹" },
        { mot: "radio",     img: null,    emoji: "📻" },
        { mot: "requin",    img: null,    emoji: "🦈" },
        { mot: "raisin",    img: null,    emoji: "🍇" },
        { mot: "règle",     img: null,    emoji: "📏" },
        { mot: "ruche",     img: null,    emoji: "🐝" },
        { mot: "rocher",    img: null,    emoji: "⛰️" },
        { mot: "ruban",     img: null,    emoji: "🎀" }
    ],
    // ── Son [É] ───────────────────────────────
    "é": [
        { mot: "épée",      img: null,    emoji: "⚔️" },
        { mot: "étoile",    img: null,    emoji: "⭐" },
        { mot: "école",     img: null,    emoji: "🏫" },
        { mot: "échelle",   img: null,    emoji: "🪜" },
        { mot: "éponge",    img: null,    emoji: "🧽" },
        { mot: "église",    img: null,    emoji: "⛪" },
        { mot: "été",       img: null,    emoji: "☀️" },
        { mot: "bébé",      img: null,    emoji: "👶" },
        { mot: "vélo",      img: null,    emoji: "🚲" },
        { mot: "éclair",    img: null,    emoji: "⚡" },
        { mot: "hérisson",  img: null,    emoji: "🦔" },
        { mot: "fée",       img: null,    emoji: "🧚" },
        { mot: "café",      img: null,    emoji: "☕" }
    ],
    // ── Son [F] ───────────────────────────────
    "f": [
        { mot: "fée",       img: null,    emoji: "🧚" },
        { mot: "fleur",     img: null,    emoji: "🌸" },
        { mot: "fourmi",    img: null,    emoji: "🐜" },
        { mot: "feu",       img: null,    emoji: "🔥" },
        { mot: "fil",       img: null,    emoji: "🧵" },
        { mot: "fusée",     img: null,    emoji: "🚀" },
        { mot: "fenêtre",   img: null,    emoji: "🪟" },
        { mot: "fraise",    img: null,    emoji: "🍓" },
        { mot: "forêt",     img: null,    emoji: "🌲" },
        { mot: "flamme",    img: null,    emoji: "🔥" },
        { mot: "fromage",   img: null,    emoji: "🧀" },
        { mot: "fruits",    img: null,    emoji: "🍎" },
        { mot: "fantôme",   img: null,    emoji: "👻" },
        { mot: "flûte",     img: null,    emoji: "🎵" }
    ],
    // ── Son [V] ───────────────────────────────
    "v": [
        { mot: "vélo",      img: null,    emoji: "🚲" },
        { mot: "vache",     img: null,    emoji: "🐄" },
        { mot: "valise",    img: null,    emoji: "🧳" },
        { mot: "lavabo",    img: null,    emoji: "🚰" },
        { mot: "avion",     img: null,    emoji: "✈️" },
        { mot: "cheval",    img: null,    emoji: "🐎" },
        { mot: "vigne",     img: null,    emoji: "🍇" },
        { mot: "vert",      img: null,    emoji: "🟩" },
        { mot: "volcan",    img: null,    emoji: "🌋" },
        { mot: "voiture",   img: null,    emoji: "🚗" },
        { mot: "violon",    img: null,    emoji: "🎻" },
        { mot: "verre",     img: null,    emoji: "🥛" },
        { mot: "vent",      img: null,    emoji: "💨" }
    ],
    // ── Son [O] ───────────────────────────────
    "o": [
        { mot: "olive",     img: null,    emoji: "🫒" },
        { mot: "oiseau",    img: null,    emoji: "🐦" },
        { mot: "moto",      img: null,    emoji: "🏍️" },
        { mot: "robot",     img: null,    emoji: "🤖" },
        { mot: "domino",    img: null,    emoji: "🎲" },
        { mot: "abricot",   img: null,    emoji: "🍑" },
        { mot: "os",        img: null,    emoji: "🦴" },
        { mot: "ours",      img: null,    emoji: "🐻" },
        { mot: "orange",    img: null,    emoji: "🍊" },
        { mot: "stylo",     img: null,    emoji: "🖊️" },
        { mot: "chocolat",  img: null,    emoji: "🍫" },
        { mot: "soleil",    img: null,    emoji: "☀️" },
        { mot: "chapeau",   img: null,    emoji: "🎩" },
        { mot: "crapaud",   img: null,    emoji: "🐸" },
        { mot: "or",        img: null,    emoji: "👑" }
    ],
    // ── Son [P] ───────────────────────────────
    "p": [
        { mot: "papa",      img: null,    emoji: "👨" },
        { mot: "pantalon",  img: null,    emoji: "👖" },
        { mot: "plume",     img: null,    emoji: "🪶" },
        { mot: "poule",     img: null,    emoji: "🐔" },
        { mot: "pyramide",  img: null,    emoji: "📐" },
        { mot: "parachute", img: null,    emoji: "🪂" },
        { mot: "pomme",     img: null,    emoji: "🍎" },
        { mot: "parapluie", img: null,    emoji: "☂️" },
        { mot: "pont",      img: null,    emoji: "🌉" },
        { mot: "pain",      img: null,    emoji: "🥖" },
        { mot: "panda",     img: null,    emoji: "🐼" },
        { mot: "poussin",   img: null,    emoji: "🐤" },
        { mot: "poisson",   img: null,    emoji: "🐟" },
        { mot: "poupée",    img: null,    emoji: "🧸" },
        { mot: "papillon",  img: null,    emoji: "🦋" }
    ],
    // ── Son [T] ───────────────────────────────
    "t": [
        { mot: "tarte",     img: null,    emoji: "🥧" },
        { mot: "table",     img: null,    emoji: "🪑" },
        { mot: "tortue",    img: null,    emoji: "🐢" },
        { mot: "train",     img: null,    emoji: "🚂" },
        { mot: "tomate",    img: null,    emoji: "🍅" },
        { mot: "étoile",    img: null,    emoji: "⭐" },
        { mot: "tête",      img: null,    emoji: "👤" },
        { mot: "tulipe",    img: null,    emoji: "🌷" },
        { mot: "télé",      img: null,    emoji: "📺" },
        { mot: "tartine",   img: null,    emoji: "🍞" },
        { mot: "tigre",     img: null,    emoji: "🐯" },
        { mot: "toupie",    img: null,    emoji: "🌀" },
        { mot: "tasse",     img: null,    emoji: "☕" },
        { mot: "tambour",   img: null,    emoji: "🥁" },
        { mot: "tente",     img: null,    emoji: "⛺" }
    ],
    // ── Son [B] ───────────────────────────────
    "b": [
        { mot: "bébé",      img: null,    emoji: "👶" },
        { mot: "banane",    img: null,    emoji: "🍌" },
        { mot: "bus",       img: null,    emoji: "🚌" },
        { mot: "robot",     img: null,    emoji: "🤖" },
        { mot: "cartable",  img: null,    emoji: "🎒" },
        { mot: "cabane",    img: null,    emoji: "🏠" },
        { mot: "bateau",    img: null,    emoji: "⛵" },
        { mot: "bougie",    img: null,    emoji: "🕯️" },
        { mot: "balai",     img: null,    emoji: "🧹" },
        { mot: "bonbon",    img: null,    emoji: "🍬" },
        { mot: "baleine",   img: null,    emoji: "🐳" },
        { mot: "biberon",   img: null,    emoji: "🍼" },
        { mot: "biscuit",   img: null,    emoji: "🍪" },
        { mot: "bouche",    img: null,    emoji: "👄" },
        { mot: "brique",    img: null,    emoji: "🧱" }
    ],
    // ── Son [CH] ───────────────────────────────
    "ch": [
        { mot: "chat",      img: null,    emoji: "🐱" },
        { mot: "louche",    img: null,    emoji: "🥄" },
        { mot: "peluche",   img: null,    emoji: "🧸" },
        { mot: "machine",   img: null,    emoji: "🧺" },
        { mot: "parachute", img: null,    emoji: "🪂" },
        { mot: "biche",     img: null,    emoji: "🦌" },
        { mot: "chien",     img: null,    emoji: "🐶" },
        { mot: "chapeau",   img: null,    emoji: "🎩" },
        { mot: "château",   img: null,    emoji: "🏰" },
        { mot: "chemise",   img: null,    emoji: "👔" },
        { mot: "cheval",    img: null,    emoji: "🐎" },
        { mot: "chasseur",  img: null,    emoji: "🏹" },
        { mot: "chemin",    img: null,    emoji: "🛣️" },
        { mot: "chenille",  img: null,    emoji: "🐛" },
        { mot: "chocolat",  img: null,    emoji: "🍫" }
    ],
    // ── Son [S] ───────────────────────────────
    "s": [
        { mot: "sabot",     img: null,    emoji: "👞" },
        { mot: "tasse",     img: null,    emoji: "☕" },
        { mot: "fusée",     img: null,    emoji: "🚀" },
        { mot: "salade",    img: null,    emoji: "🥗" },
        { mot: "trousse",   img: null,    emoji: "👝" },
        { mot: "valise",    img: null,    emoji: "🧳" },
        { mot: "soleil",    img: null,    emoji: "☀️" },
        { mot: "sac",       img: null,    emoji: "🎒" },
        { mot: "souris",    img: null,    emoji: "🐭" },
        { mot: "serpent",   img: null,    emoji: "🐍" },
        { mot: "sapin",     img: null,    emoji: "🌲" },
        { mot: "soupe",     img: null,    emoji: "🥣" },
        { mot: "sucre",     img: null,    emoji: "🧂" },
        { mot: "sel",       img: null,    emoji: "🧂" },
        { mot: "stylo",     img: null,    emoji: "🖊️" },
        { mot: "savon",     img: null,    emoji: "🧼" },
        { mot: "singe",     img: null,    emoji: "🐒" },
        { mot: "seau",      img: null,    emoji: "🪣" }
    ],
    // ── Son [Z] ───────────────────────────────
    "z": [
        { mot: "zébu",      img: null,    emoji: "🐂" },
        { mot: "zoo",       img: null,    emoji: "🏢" },
        { mot: "zéro",      img: null,    emoji: "0️⃣" },
        { mot: "douze",     img: null,    emoji: "1️⃣2️⃣" },
        { mot: "lézard",    img: null,    emoji: "🦎" },
        { mot: "azalée",    img: null,    emoji: "🌺" },
        { mot: "zèbre",     img: null,    emoji: "🦓" },
        { mot: "gaz",       img: null,    emoji: "💨" },
        { mot: "bizarre",   img: null,    emoji: "🌀" },
        { mot: "zizanie",   img: null,    emoji: "💥" },
        { mot: "horizon",   img: null,    emoji: "🌅" },
        { mot: "treize",    img: null,    emoji: "1️⃣3️⃣" }
    ],
    // ── Son [D] ───────────────────────────────
    "d": [
        { mot: "dé",        img: null,    emoji: "🎲" },
        { mot: "dent",      img: null,    emoji: "🦷" },
        { mot: "dos",       img: null,    emoji: "👤" },
        { mot: "drap",      img: null,    emoji: "🛌" },
        { mot: "dame",      img: null,    emoji: "👩" },
        { mot: "dinosaure", img: null,    emoji: "🦕" },
        { mot: "domino",    img: null,    emoji: "🎲" },
        { mot: "douche",    img: null,    emoji: "🚿" },
        { mot: "dindon",    img: null,    emoji: "🦃" },
        { mot: "date",      img: null,    emoji: "📅" },
        { mot: "dauphin",   img: null,    emoji: "🐬" },
        { mot: "dromadaire",img: null,    emoji: "🐫" },
        { mot: "drapeau",   img: null,    emoji: "🏳️" },
        { mot: "disque",    img: null,    emoji: "💿" }
    ],
    // ── Son [OU] ───────────────────────────────
    "ou": [
        { mot: "roue",      img: null,    emoji: "🎡" },
        { mot: "loup",      img: null,    emoji: "🐺" },
        { mot: "poule",     img: null,    emoji: "🐔" },
        { mot: "bouche",    img: null,    emoji: "👄" },
        { mot: "souris",    img: null,    emoji: "🐭" },
        { mot: "fourmi",    img: null,    emoji: "🐜" },
        { mot: "chou",      img: null,    emoji: "🥬" },
        { mot: "mouche",    img: null,    emoji: "🪰" },
        { mot: "bouton",    img: null,    emoji: "🔘" },
        { mot: "soupe",     img: null,    emoji: "🥣" },
        { mot: "hibou",     img: null,    emoji: "🦉" },
        { mot: "ours",      img: null,    emoji: "🐻" },
        { mot: "route",     img: null,    emoji: "🛣️" },
        { mot: "journal",   img: null,    emoji: "📰" }
    ],
    // ── Son [M] ───────────────────────────────
    "m": [
        { mot: "moto",      img: null,    emoji: "🏍️" },
        { mot: "maman",     img: null,    emoji: "👩" },
        { mot: "mare",      img: null,    emoji: "🐸" },
        { mot: "mur",       img: null,    emoji: "🧱" },
        { mot: "mouche",    img: null,    emoji: "🪰" },
        { mot: "mouton",    img: null,    emoji: "🐑" },
        { mot: "marteau",   img: null,    emoji: "🔨" },
        { mot: "manteau",   img: null,    emoji: "🧥" },
        { mot: "mille",     img: null,    emoji: "🔢" },
        { mot: "miroir",    img: null,    emoji: "🪞" },
        { mot: "maison",    img: null,    emoji: "🏠" },
        { mot: "melon",     img: null,    emoji: "🍈" },
        { mot: "miel",      img: null,    emoji: "🍯" },
        { mot: "monstre",   img: null,    emoji: "👹" },
        { mot: "magie",     img: null,    emoji: "✨" }
    ],
    // ── Son [N] ───────────────────────────────
    "n": [
        { mot: "nuage",     img: null,    emoji: "☁️" },
        { mot: "nid",       img: null,    emoji: "🪹" },
        { mot: "nuit",      img: null,    emoji: "🌃" },
        { mot: "nez",       img: null,    emoji: "👃" },
        { mot: "neige",     img: null,    emoji: "❄️" },
        { mot: "navire",    img: null,    emoji: "🚢" },
        { mot: "nappe",     img: null,    emoji: "🍽️" },
        { mot: "natation",  img: null,    emoji: "🏊" },
        { mot: "noël",      img: null,    emoji: "🎄" },
        { mot: "note",      img: null,    emoji: "🎵" },
        { mot: "nénuphar",  img: null,    emoji: "🪷" },
        { mot: "nœud",      img: null,    emoji: "🎀" },
        { mot: "niche",     img: null,    emoji: "🏠" }
    ],
    // ── Son [J] ───────────────────────────────
    "j": [
        { mot: "judo",      img: null,    emoji: "🥋" },
        { mot: "jupe",      img: null,    emoji: "👗" },
        { mot: "jouet",     img: null,    emoji: "🧸" },
        { mot: "journal",   img: null,    emoji: "📰" },
        { mot: "jardin",    img: null,    emoji: "🏡" },
        { mot: "pyjama",    img: null,    emoji: "👕" },
        { mot: "jaune",     img: null,    emoji: "💛" },
        { mot: "jambe",     img: null,    emoji: "🦵" }
    ],
    // ── Son [EN/AN] ───────────────────────────
    "en": [
        { mot: "enfant",    img: null,    emoji: "👶" },
        { mot: "dent",      img: null,    emoji: "🦷" },
        { mot: "vent",      img: null,    emoji: "💨" },
        { mot: "manteau",   img: null,    emoji: "🧥" },
        { mot: "orange",    img: null,    emoji: "🍊" },
        { mot: "banane",    img: null,    emoji: "🍌" },
        { mot: "enveloppe", img: null,    emoji: "✉️" },
        { mot: "serpent",   img: null,    emoji: "🐍" },
        { mot: "tante",     img: null,    emoji: "👩" },
        { mot: "gant",      img: null,    emoji: "🧤" },
        { mot: "ananas",    img: null,    emoji: "🍍" },
        { mot: "banc",      img: null,    emoji: "🪑" },
        { mot: "chambre",   img: null,    emoji: "🛏️" },
        { mot: "lampe",     img: null,    emoji: "💡" },
        { mot: "tambour",   img: null,    emoji: "🥁" }
    ],
    // ── Son [C/K/QU] ─────────────────────────
    "c": [
        { mot: "car",       img: null,    emoji: "🚌" },
        { mot: "sac",       img: null,    emoji: "🎒" },
        { mot: "école",     img: null,    emoji: "🏫" },
        { mot: "camion",    img: null,    emoji: "🚛" },
        { mot: "cube",      img: null,    emoji: "🧊" },
        { mot: "canapé",    img: null,    emoji: "🛋️" },
        { mot: "café",      img: null,    emoji: "☕" },
        { mot: "coq",       img: null,    emoji: "🐓" },
        { mot: "cactus",    img: null,    emoji: "🌵" },
        { mot: "cadeau",    img: null,    emoji: "🎁" },
        { mot: "coquille",  img: null,    emoji: "🐚" },
        { mot: "colère",    img: null,    emoji: "😡" },
        { mot: "cœur",      img: null,    emoji: "❤️" },
        { mot: "crabe",     img: null,    emoji: "🦀" },
        { mot: "couronne",  img: null,    emoji: "👑" }
    ],
    // ── Son [IN] ──────────────────────────────
    "in": [
        { mot: "lapin",     img: null,    emoji: "🐰" },
        { mot: "sapin",     img: null,    emoji: "🌲" },
        { mot: "moulin",    img: null,    emoji: "🌬️" },
        { mot: "matin",     img: null,    emoji: "☀️" },
        { mot: "jardin",    img: null,    emoji: "🏡" },
        { mot: "chemin",    img: null,    emoji: "🛣️" },
        { mot: "singe",     img: null,    emoji: "🐒" },
        { mot: "dindon",    img: null,    emoji: "🦃" },
        { mot: "pinceau",   img: null,    emoji: "🖌️" },
        { mot: "requin",    img: null,    emoji: "🦈" },
        { mot: "pingouin",  img: null,    emoji: "🐧" },
        { mot: "daim",      img: null,    emoji: "🦌" }
    ],
    // ── Son [ON] ──────────────────────────────
    "on": [
        { mot: "mouton",    img: null,    emoji: "🐑" },
        { mot: "cochon",    img: null,    emoji: "🐷" },
        { mot: "ballon",    img: null,    emoji: "🎈" },
        { mot: "maison",    img: null,    emoji: "🏠" },
        { mot: "citron",    img: null,    emoji: "🍋" },
        { mot: "pont",      img: null,    emoji: "🌉" },
        { mot: "avion",     img: null,    emoji: "✈️" },
        { mot: "bonbon",    img: null,    emoji: "🍬" },
        { mot: "bouton",    img: null,    emoji: "🔘" },
        { mot: "dragon",    img: null,    emoji: "🐉" },
        { mot: "lion",      img: null,    emoji: "🦁" },
        { mot: "oignon",    img: null,    emoji: "🧅" }
    ],
    // ── Son [OI] ──────────────────────────────
    "oi": [
        { mot: "poisson",   img: null,    emoji: "🐟" },
        { mot: "oiseau",    img: null,    emoji: "🐦" },
        { mot: "toit",      img: null,    emoji: "🏠" },
        { mot: "roi",       img: null,    emoji: "👑" },
        { mot: "étoile",    img: null,    emoji: "⭐" },
        { mot: "boite",     img: null,    emoji: "📦" },
        { mot: "poire",     img: null,    emoji: "🍐" },
        { mot: "voiture",   img: null,    emoji: "🚗" },
        { mot: "miroir",    img: null,    emoji: "🪞" },
        { mot: "foire",     img: null,    emoji: "🎡" },
        { mot: "doigt",     img: null,    emoji: "👉" }
    ],
    // ── Son [UI] ──────────────────────────────
    "ui": [
        { mot: "pluie",     img: null,    emoji: "🌧️" },
        { mot: "nuit",      img: null,    emoji: "🌙" },
        { mot: "fruit",     img: null,    emoji: "🍎" },
        { mot: "cuisine",   img: null,    emoji: "🍳" },
        { mot: "parapluie", img: null,    emoji: "☂️" },
        { mot: "huit",      img: null,    emoji: "8️⃣" },
        { mot: "biscuit",   img: null,    emoji: "🍪" },
        { mot: "truite",    img: null,    emoji: "🐟" },
        { mot: "cuillère",  img: null,    emoji: "🥄" },
        { mot: "tuyau",     img: null,    emoji: "🚰" },
        { mot: "bruit",     img: null,    emoji: "🔊" },
        { mot: "huile",     img: null,    emoji: "🫗" }
    ],
    // ── Son [G] ───────────────────────────────
    "g": [
        { mot: "gâteau",    img: null,    emoji: "🎂" },
        { mot: "girafe",    img: null,    emoji: "🦒" },
        { mot: "gare",      img: null,    emoji: "🚉" },
        { mot: "garçon",    img: null,    emoji: "👦" },
        { mot: "gant",      img: null,    emoji: "🧤" },
        { mot: "guitare",   img: null,    emoji: "🎸" },
        { mot: "gorille",   img: null,    emoji: "🦍" },
        { mot: "glace",     img: null,    emoji: "🍦" },
        { mot: "gland",     img: null,    emoji: "🌰" },
        { mot: "grenouille",img: null,    emoji: "🐸" },
        { mot: "griffe",    img: null,    emoji: "🐾" },
        { mot: "goutte",    img: null,    emoji: "💧" }
    ],
    // ── Son [EU/OEU] ──────────────────────────
    "eu": [
        { mot: "oeuf",      img: null,    emoji: "🥚" },
        { mot: "feu",       img: null,    emoji: "🔥" },
        { mot: "fleur",     img: null,    emoji: "🌸" },
        { mot: "facteur",   img: null,    emoji: "📬" },
        { mot: "beurre",    img: null,    emoji: "🧈" },
        { mot: "bleu",      img: null,    emoji: "🟦" },
        { mot: "cheveux",   img: null,    emoji: "💇" },
        { mot: "jeux",      img: null,    emoji: "🎮" },
        { mot: "deux",      img: null,    emoji: "2️⃣" },
        { mot: "heureux",   img: null,    emoji: "😊" },
        { mot: "peur",      img: null,    emoji: "😱" }
    ],
    // ── Son [GN] ──────────────────────────────
    "gn": [
        { mot: "peigne",    img: null,    emoji: "🪮" },
        { mot: "agneau",    img: null,    emoji: "🐑" },
        { mot: "araignée",  img: null,    emoji: "🕷️" },
        { mot: "montagne",  img: null,    emoji: "🏔️" },
        { mot: "champignon",img: null,    emoji: "🍄" },
        { mot: "cigogne",   img: null,    emoji: "🦢" },
        { mot: "peignoir",  img: null,    emoji: "🥋" },
        { mot: "signature", img: null,    emoji: "✍️" },
        { mot: "baignoire", img: null,    emoji: "🛁" },
        { mot: "poignée",   img: null,    emoji: "✊" },
        { mot: "clignotant",img: null,    emoji: "💡" },
        { mot: "vignoble",  img: null,    emoji: "🍇" }
    ],
    // ── Son [PH] ──────────────────────────────
    "ph": [
        { mot: "phoque",    img: null,    emoji: "🦭" },
        { mot: "alphabet",  img: null,    emoji: "🔤" },
        { mot: "photo",     img: null,    emoji: "📷" },
        { mot: "dauphin",   img: null,    emoji: "🐬" },
        { mot: "pharmacie", img: null,    emoji: "🏥" },
        { mot: "saphir",    img: null,    emoji: "💎" },
        { mot: "téléphone", img: null,    emoji: "📞" },
        { mot: "pharaon",   img: null,    emoji: "👑" },
        { mot: "phrase",    img: null,    emoji: "📝" },
        { mot: "phare",     img: null,    emoji: "🚨" },
        { mot: "éléphant",  img: null,    emoji: "🐘" },
        { mot: "physique",  img: null,    emoji: "💪" }
    ],
    // ── Son [X] ───────────────────────────────
    "x": [
        { mot: "taxi",      img: null,    emoji: "🚕" },
        { mot: "xylophone", img: null,    emoji: "🎼" },
        { mot: "dix",       img: null,    emoji: "🔟" },
        { mot: "boxe",      img: null,    emoji: "🥊" },
        { mot: "exercice",  img: null,    emoji: "📝" },
        { mot: "sixième",   img: null,    emoji: "6️⃣" },
        { mot: "index",     img: null,    emoji: "☝️" },
        { mot: "saxophone", img: null,    emoji: "🎷" },
        { mot: "texte",     img: null,    emoji: "📄" },
        { mot: "galaxie",   img: null,    emoji: "🌌" },
        { mot: "klaxon",    img: null,    emoji: "🔊" },
        { mot: "boxeur",    img: null,    emoji: "🥊" }
    ],
    // ── Sons complexes ─────────────────────────
    "ien": [
        { mot: "chien",     img: null,    emoji: "🐶" },
        { mot: "indien",    img: null,    emoji: "🪶" },
        { mot: "musicien",  img: null,    emoji: "🎻" },
        { mot: "combien",   img: null,    emoji: "❓" },
        { mot: "magicien",  img: null,    emoji: "🧙" },
        { mot: "gardien",   img: null,    emoji: "🛡️" },
        { mot: "italien",   img: null,    emoji: "🇮🇹" },
        { mot: "rien",      img: null,    emoji: "🕳️" }
    ],
    "ion": [
        { mot: "lion",      img: null,    emoji: "🦁" },
        { mot: "espion",    img: null,    emoji: "🕵️" },
        { mot: "champion",  img: null,    emoji: "🏆" },
        { mot: "avion",     img: null,    emoji: "✈️" },
        { mot: "camion",    img: null,    emoji: "🚚" },
        { mot: "action",    img: null,    emoji: "🎬" },
        { mot: "piston",    img: null,    emoji: "⚙️" },
        { mot: "addition",  img: null,    emoji: "➕" }
    ],
    "ieu": [
        { mot: "milieu",    img: null,    emoji: "🎯" },
        { mot: "vieux",     img: null,    emoji: "👴" },
        { mot: "mieux",     img: null,    emoji: "👍" },
        { mot: "cieux",     img: null,    emoji: "☁️" },
        { mot: "joyeux",    img: null,    emoji: "🥳" },
        { mot: "pieu",      img: null,    emoji: "🪵" },
        { mot: "lieu",      img: null,    emoji: "📍" },
        { mot: "dieu",      img: null,    emoji: "⚡" }
    ],
    "ian": [
        { mot: "viande",    img: null,    emoji: "🥩" },
        { mot: "triangle",  img: null,    emoji: "📐" },
        { mot: "mendiant",  img: null,    emoji: "🤲" },
        { mot: "étudiant",  img: null,    emoji: "👨‍🎓" }
    ],
    "br_bl": [
        { mot: "arbre",     img: null,    emoji: "🌳" },
        { mot: "bras",      img: null,    emoji: "💪" },
        { mot: "brique",    img: null,    emoji: "🧱" },
        { mot: "blé",       img: null,    emoji: "🌾" },
        { mot: "bleu",      img: null,    emoji: "🟦" },
        { mot: "table",     img: null,    emoji: "🪵" }
    ],
    "an_en": [
        { mot: "enfant",    img: null,    emoji: "👶" },
        { mot: "vent",      img: null,    emoji: "💨" },
        { mot: "dent",      img: null,    emoji: "🦷" },
        { mot: "tente",     img: null,    emoji: "⛺" },
        { mot: "serpent",   img: null,    emoji: "🐍" },
        { mot: "orange",    img: null,    emoji: "🍊" }
    ],
    "in_un": [
        { mot: "lapin",     img: null,    emoji: "🐰" },
        { mot: "sapin",     img: null,    emoji: "🌲" },
        { mot: "moulin",    img: null,    emoji: "🎡" },
        { mot: "singe",     img: null,    emoji: "🐒" },
        { mot: "lundi",     img: null,    emoji: "📅" },
        { mot: "un",        img: null,    emoji: "1️⃣" }
    ],
    "c_ç": [
        { mot: "cube",      img: null,    emoji: "🧊" },
        { mot: "citron",    img: null,    emoji: "🍋" },
        { mot: "garçon",    img: null,    emoji: "👦" },
        { mot: "balançoire",img: null,    emoji: "🛝" },
        { mot: "cerise",    img: null,    emoji: "🍒" },
        { mot: "camion",    img: null,    emoji: "🚚" }
    ],
    "qu_k": [
        { mot: "quatre",    img: null,    emoji: "4️⃣" },
        { mot: "quille",    img: null,    emoji: "🎳" },
        { mot: "kiwi",      img: null,    emoji: "🥝" },
        { mot: "koala",     img: null,    emoji: "🐨" },
        { mot: "masque",    img: null,    emoji: "🎭" },
        { mot: "kilo",      img: null,    emoji: "⚖️" }
    ],
    "oi_oin": [
        { mot: "oiseau",    img: null,    emoji: "🐦" },
        { mot: "poisson",   img: null,    emoji: "🐟" },
        { mot: "roi",       img: null,    emoji: "👑" },
        { mot: "coin",      img: null,    emoji: "📐" },
        { mot: "foin",      img: null,    emoji: "🌾" },
        { mot: "shampooing",img: null,    emoji: "🧴" }
    ],
    "eu_oeu": [
        { mot: "fleur",     img: null,    emoji: "🌸" },
        { mot: "coeur",     img: null,    emoji: "❤️" },
        { mot: "oeuf",      img: null,    emoji: "🥚" },
        { mot: "feu",       img: null,    emoji: "🔥" },
        { mot: "bleu",      img: null,    emoji: "🟦" },
        { mot: "deux",      img: null,    emoji: "2️⃣" }
    ],
    "au_eau": [
        { mot: "chaussure", img: null,    emoji: "👟" },
        { mot: "jaune",     img: null,    emoji: "🟨" },
        { mot: "eau",       img: null,    emoji: "💧" },
        { mot: "château",   img: null,    emoji: "🏰" },
        { mot: "bateau",    img: null,    emoji: "⛵" },
        { mot: "auto",      img: null,    emoji: "🚗" }
    ],
    "g_gn": [
        { mot: "girafe",    img: null,    emoji: "🦒" },
        { mot: "gâteau",    img: null,    emoji: "🎂" },
        { mot: "guitare",   img: null,    emoji: "🎸" },
        { mot: "montagne",  img: null,    emoji: "🏔️" },
        { mot: "araignée",  img: null,    emoji: "🕷️" },
        { mot: "glace",     img: null,    emoji: "🍦" }
    ],
    "è_ê": [
        { mot: "chèvre",    img: null,    emoji: "🐐" },
        { mot: "tête",      img: null,    emoji: "👤" },
        { mot: "forêt",     img: null,    emoji: "🌲" },
        { mot: "fête",      img: null,    emoji: "🎉" },
        { mot: "zèbre",     img: null,    emoji: "🦓" },
        { mot: "père",      img: null,    emoji: "👨" }
    ],
    "er_ez": [
        { mot: "panier",    img: null,    emoji: "🧺" },
        { mot: "nez",       img: null,    emoji: "👃" },
        { mot: "boulanger", img: null,    emoji: "🥖" },
        { mot: "rocher",    img: null,    emoji: "🪨" },
        { mot: "chez",      img: null,    emoji: "🏠" },
        { mot: "dîner",     img: null,    emoji: "🍽️" }
    ],
    "ien_ion": [
        { mot: "chien",     img: null,    emoji: "🐶" },
        { mot: "lion",      img: null,    emoji: "🦁" },
        { mot: "camion",    img: null,    emoji: "🚚" },
        { mot: "avion",     img: null,    emoji: "✈️" },
        { mot: "magicien",  img: null,    emoji: "🧙" },
        { mot: "musicien",  img: null,    emoji: "🎻" }
    ],
    "tion": [
        { mot: "addition",  img: null,    emoji: "➕" },
        { mot: "récréation",img: null,    emoji: "🛝" },
        { mot: "natation",  img: null,    emoji: "🏊" },
        { mot: "attention", img: null,    emoji: "⚠️" },
        { mot: "solution",  img: null,    emoji: "💡" },
        { mot: "action",    img: null,    emoji: "🎬" }
    ],
    "ill_ail": [
        { mot: "fille",     img: null,    emoji: "👧" },
        { mot: "papillon",  img: null,    emoji: "🦋" },
        { mot: "soleil",    img: null,    emoji: "☀️" },
        { mot: "paille",    img: null,    emoji: "🥤" },
        { mot: "éventail",  img: null,    emoji: "🪭" },
        { mot: "bille",     img: null,    emoji: "🔮" }
    ],
    "h_w": [
        { mot: "hibou",     img: null,    emoji: "🦉" },
        { mot: "wagon",     img: null,    emoji: "🚃" },
        { mot: "hélicoptère",img: null,   emoji: "🚁" },
        { mot: "kiwi",      img: null,    emoji: "🥝" },
        { mot: "homme",     img: null,    emoji: "👨" },
        { mot: "clown",     img: null,    emoji: "🤡" }
    ]
};
