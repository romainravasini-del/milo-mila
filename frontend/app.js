// ==========================================================
// TIMINI CP COMPAGNON
// Copyright (c) 2026 Romain Ravasini. Tous droits réservés.
// ==========================================================
// MOTEUR DE JEU - ARCHITECTURE COMPAGNON CP
// ==========================================================

window.onerror = function (message, source, lineno, colno, error) {
    var errDiv = document.createElement('div');
    errDiv.style.position = 'fixed';
    errDiv.style.top = '0';
    errDiv.style.left = '0';
    errDiv.style.width = '100%';
    errDiv.style.background = 'red';
    errDiv.style.color = 'white';
    errDiv.style.zIndex = '99999';
    errDiv.style.padding = '10px';
    errDiv.style.fontSize = '14px';
    errDiv.style.fontFamily = 'monospace';
    errDiv.style.pointerEvents = 'auto';
    errDiv.innerHTML = '<strong>Erreur JS détectée:</strong> ' + message + ' <br><em>Fichier: ' + source + ' (Ligne ' + lineno + ', Col ' + colno + ')</em>';
    document.body.appendChild(errDiv);
    return false;
};

// Polyfill robuste pour CanvasRenderingContext2D.prototype.roundRect
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, radii) {
        if (!radii) {
            radii = 0;
        }
        let r = [0, 0, 0, 0];
        if (typeof radii === 'number') {
            r = [radii, radii, radii, radii];
        } else if (Array.isArray(radii)) {
            if (radii.length === 1) {
                r = [radii[0], radii[0], radii[0], radii[0]];
            } else if (radii.length === 2) {
                r = [radii[0], radii[1], radii[0], radii[1]];
            } else if (radii.length === 3) {
                r = [radii[0], radii[1], radii[2], radii[1]];
            } else if (radii.length >= 4) {
                r = [radii[0], radii[1], radii[2], radii[3]];
            }
        }
        const minSize = Math.min(Math.abs(w), Math.abs(h)) / 2;
        r = r.map(val => Math.min(val, minSize));

        this.moveTo(x + r[0], y);
        this.lineTo(x + w - r[1], y);
        this.quadraticCurveTo(x + w, y, x + w, y + r[1]);
        this.lineTo(x + w, y + h - r[2]);
        this.quadraticCurveTo(x + w, y + h, x + w - r[2], y + h);
        this.lineTo(x + r[3], y + h);
        this.quadraticCurveTo(x, y + h, x, y + h - r[3]);
        this.lineTo(x, y + r[0]);
        this.quadraticCurveTo(x, y, x + r[0], y);
        this.closePath();
        return this;
    };
}


const canvas = document.getElementById('gameCanvas');
const mainCtx = canvas.getContext('2d');

// Double buffer HD pour un rendu net et lisse (style moderne Timini)
const retroCanvas = document.createElement('canvas');
retroCanvas.width = 1920;   // Résolution HD (1920p)
retroCanvas.height = 1080;  // Résolution HD (1080p)
const retroCtx = retroCanvas.getContext('2d');

// Le contexte global ctx est redirigé vers le buffer HD
let ctx = retroCtx;
const uiElements = {
    dialogueText: document.getElementById('dialogue-text'),
    mainMenu: document.getElementById('main-menu'),
    dialogueBox: document.getElementById('dialogue-box'),
    battleUI: document.getElementById('battle-ui'),
    enemyName: document.getElementById('enemy-name'),
    playerHpBar: document.getElementById('player-hp-bar'),
    playerHpContainer: document.getElementById('player-hp-container'),
    playerHeartsContainer: document.getElementById('player-hearts-container'),
    enemyHpBar: document.getElementById('enemy-hp-bar'),
    exerciseQuestion: document.getElementById('exercise-question'),
    exerciseOptions: document.getElementById('exercise-options'),
    skipBtn: document.getElementById('skip-btn'),
    charEditorUI: document.getElementById('char-editor-ui'),
    backBtn: document.getElementById('back-btn'),
    profileUI: document.getElementById('profile-ui'),
    enemySpriteImg: document.getElementById('enemy-sprite-img'),
    dialogueAvatarCanvas: document.getElementById('dialogueAvatarCanvas'),
    debugExploreBtn: document.getElementById('debug-explore-btn')
};

window.setExerciseQuestion = function (consigneText) {
    const el = document.getElementById('exercise-question');
    if (!el) return;
    el.innerHTML = '';

    const span = document.createElement('span');
    span.textContent = consigneText;
    el.appendChild(span);

    const btn = document.createElement('button');
    btn.className = 'menu-btn';
    btn.style.padding = '4px 8px';
    btn.style.fontSize = '11px';
    btn.style.width = 'auto';
    btn.style.margin = '0 0 0 10px';
    btn.style.display = 'inline-flex';
    btn.style.alignItems = 'center';
    btn.style.justifyContent = 'center';
    btn.style.background = 'rgba(2, 136, 209, 0.2)';
    btn.style.borderColor = 'var(--primary)';
    btn.style.pointerEvents = 'auto';
    btn.setAttribute('aria-label', 'Écouter la consigne');
    btn.title = 'Écouter la consigne';
    btn.innerHTML = '<span aria-hidden="true">🔊</span>';
    btn.onclick = (e) => {
        e.stopPropagation();
        if (typeof TTS !== 'undefined') {
            TTS.speak(consigneText);
        }
    };
    el.appendChild(btn);
};

if (uiElements.exerciseQuestion) {
    Object.defineProperty(uiElements.exerciseQuestion, 'innerText', {
        get: function () {
            return this.textContent;
        },
        set: function (val) {
            window.setExerciseQuestion(val);
        }
    });
}

// --- CONFIGURATION ---
const CONFIG = {
    width: 1920,
    height: 1080,
    tileSize: 128,
    assets: {
        malgrafusFront: 'assets/malgrafus_v3_front.png',
        malgrafusBack: 'assets/malgrafus_v3_back.png',
        tileset: 'assets/tileset_v3.png',
        worldmap: 'assets/worldmap_v3.png'
    }
};

const CONTINENTS = [
    {
        name: "La Forêt des Premiers Sons",
        type: "forest",
        bg: "linear-gradient(180deg, #1B5E20 0%, #4CAF50 100%)",
        color: "#2E7D32",
        beach: "#FFF59D",
        periods: [
            { id: "a", name: "Le son [a] d'Ananas", type: "forest", motsOutils: ["le", "la"] },
            { id: "i", name: "Le son [i] d'Île", type: "forest", motsOutils: ["un", "une"] },
            { id: "l", name: "Le son [l] de Lit", type: "forest", motsOutils: ["il", "elle"] },
            { id: "u", name: "Le son [u] de Lune", type: "forest", motsOutils: ["du", "au"] },
            { id: "r", name: "Le son [r] de Rue", type: "forest", motsOutils: ["sur", "dans"] },
            { id: "é", name: "Le son [é] d'Épée", type: "forest", motsOutils: ["est", "es"] },
            { id: "f", name: "Le son [f] de Fée", type: "forest", motsOutils: ["dans", "avec"] },
            { id: "v", name: "Le son [v] de Vélo", type: "forest", motsOutils: ["pour", "qui"] },
            { id: "o", name: "Le son [o] d'Olive", type: "forest", motsOutils: ["ce", "cette"] },
            { id: "t", name: "Le son [t] de Tarte", type: "forest", motsOutils: ["plus", "pas"] },
            { id: "d", name: "Le son [d] de Dé", type: "forest", motsOutils: ["dans", "de"] },
            { id: "ou", name: "Le son [ou] de Roue", type: "forest", motsOutils: ["tout", "tous"] }
        ]
    },
    {
        name: "Les Plaines de la Lecture",
        type: "plain",
        bg: "linear-gradient(180deg, #F9A825 0%, #FFF176 100%)",
        color: "#F9A825",
        beach: "#FFF176",
        periods: [
            { id: "p", name: "Le son [p] de Pull", type: "plain", motsOutils: ["mais", "donc"] },
            { id: "b", name: "Le son [b] de Bébé", type: "plain", motsOutils: ["bien", "très"] },
            { id: "e", name: "Le son [e] de Brebis", type: "plain", motsOutils: ["en", "par"] },
            { id: "br_bl", name: "Les groupes [br] / [bl]", type: "plain", motsOutils: ["chez", "sans"] },
            { id: "m", name: "Le son [m] de Marmotte", type: "plain", motsOutils: ["mon", "ma", "mes"] },
            { id: "n", name: "Le son [n] de Nid", type: "plain", motsOutils: ["ne", "ni"] },
            { id: "j", name: "Le son [j] de Judo", type: "plain", motsOutils: ["je", "tu"] },
            { id: "ch", name: "Le son [ch] de Chat", type: "plain", motsOutils: ["chez", "sous"] },
            { id: "s", name: "Le son [s] de Sabot", type: "plain", motsOutils: ["son", "sa", "ses"] },
            { id: "z", name: "Le son [z] de Zébu", type: "plain", motsOutils: ["onze", "douze"] }
        ]
    },
    {
        name: "Les Marais du Mystère (P3)",
        type: "swamp",
        bg: "linear-gradient(180deg, #37474F 0%, #263238 100%)",
        color: "#455A64",
        beach: "#CFD8DC",
        periods: [
            { id: "an_en", name: "Les graphies [an] / [en]", type: "swamp", motsOutils: ["dans", "quand"] },
            { id: "in_un", name: "Les graphies [in] / [un]", type: "swamp", motsOutils: ["soudain", "enfin"] },
            { id: "c_ç", name: "La lettre [c] et [ç]", type: "swamp", motsOutils: ["celui", "celle"] },
            { id: "qu_k", name: "Le son [k] (qu, k)", type: "swamp", motsOutils: ["que", "quoi", "qui"] },
            { id: "oi_oin", name: "Les graphies [oi] / [oin]", type: "swamp", motsOutils: ["voici", "voilà"] },
            { id: "eu_oeu", name: "Les graphies [eu] / [oeu]", type: "swamp", motsOutils: ["peu", "deux"] },
            { id: "au_eau", name: "Les graphies [au] / [eau]", type: "swamp", motsOutils: ["beaucoup", "aussi"] }
        ]
    },
    {
        name: "Les Sommets du Savoir (P4)",
        type: "mountain",
        bg: "linear-gradient(180deg, #3F51B5 0%, #1A237E 100%)",
        color: "#3949AB",
        beach: "#E8EAF6",
        periods: [
            { id: "g_gn", name: "La lettre [g] et [gn]", type: "mountain", motsOutils: ["comme", "comment"] },
            { id: "è_ê", name: "Les accents [è] / [ê]", type: "mountain", motsOutils: ["très", "après"] },
            { id: "er_ez", name: "Les graphies [er] / [ez]", type: "mountain", motsOutils: ["assez", "chez"] },
            { id: "ph", name: "La graphie [ph]", type: "mountain", motsOutils: ["parfois", "phare"] },
            { id: "x", name: "La lettre [x]", type: "mountain", motsOutils: ["deux", "dix", "mieux"] },
            { id: "ien_ion", name: "Les graphies [ien] / [ion]", type: "mountain", motsOutils: ["bien", "rien"] },
            { id: "tion", name: "La graphie [tion]", type: "mountain", motsOutils: ["attention", "action"] }
        ]
    },
    {
        name: "L'Océan des Légendes (P5)",
        type: "ocean",
        bg: "linear-gradient(180deg, #0288D1 0%, #01579B 100%)",
        color: "#0288D1",
        beach: "#B3E5FC",
        periods: [
            { id: "y", name: "La lettre [y]", type: "ocean", motsOutils: ["déjà", "toujours"] },
            { id: "ill_ail", name: "Le son [j] (ill, ail)", type: "ocean", motsOutils: ["ailleurs", "travail"] },
            { id: "h_w", name: "Les lettres [h] et [w]", type: "ocean", motsOutils: ["hier", "aujourd'hui"] }
        ]
    }
];

canvas.width = CONFIG.width;
canvas.height = CONFIG.height;

// --- GESTIONNAIRE D'ÉTAT (STATE MACHINE) ---
const State = {
    mode: 'MENU', // MENU, WORLD, DIALOGUE, EXERCISE
    startTime: 0,
    isReady: false,
    selectedContinent: null,
    selectedPeriod: null,
    zoom: 1,
    camera: { x: 0, y: 0 },
    hasSeenIntro: false,
    fragments: [],
    masteredSounds: [],
    menuScrollY: 0,
    targetMenuScrollY: 0,
    completedLessonsQuests: [],
    activeLessonsQuestIndex: 0,
    freeExploreMode: false
};

// --- GESTIONNAIRE DE PROGRESSION (PROGRESSION MANAGER) ---
const ProgressionManager = {
    // L'ordre strict des sons pour le CP (Périodes 1 à 5)
    ORDER: ["a", "i", "l", "u", "r", "é", "f", "v", "o", "t", "d", "ou", "p", "b", "e", "br_bl", "m", "n", "j", "ch", "s", "z", "an_en", "in_un", "c_ç", "qu_k", "oi_oin", "eu_oeu", "au_eau", "g_gn", "è_ê", "er_ez", "ph", "x", "ien_ion", "tion", "y", "ill_ail", "h_w"],

    init() {
        this.load();
    },

    isSoundUnlocked(sound) {
        if (State.freeExploreMode) return true;
        if (!sound) return true;
        const s = sound.toLowerCase();
        const idx = this.ORDER.indexOf(s);
        if (idx <= 0) return true; // Le premier son (A) est toujours ouvert

        // Un son est ouvert si le son PRÉCÉDENT dans la liste est maîtrisé
        const prevSound = this.ORDER[idx - 1];
        return State.masteredSounds.includes(prevSound);
    },

    markSoundAsMastered(sound) {
        const s = sound.toLowerCase();
        if (!State.masteredSounds.includes(s)) {
            State.masteredSounds.push(s);
            this.save();
        }
    },

    getNextSound() {
        for (let s of this.ORDER) {
            if (!State.masteredSounds.includes(s)) return s;
        }
        return this.ORDER[this.ORDER.length - 1];
    },

    save() {
        const data = {
            masteredSounds: State.masteredSounds,
            hasSeenIntro: State.hasSeenIntro,
            playerColors: Engine.player.colors,
            playerGender: Engine.player.gender,
            playerHairStyle: Engine.player.hairStyle,
            playerAccessory: Engine.player.accessory,
            playerCostume: Engine.player.costume,
            completedLessonsQuests: State.completedLessonsQuests || [],
            evaluationGrades: State.evaluationGrades || {}
        };
        // Hook d'intégration externe (ex: GAR, ENT, SCORM)
        if (typeof window.onSaveProgression === 'function') {
            window.onSaveProgression(data);
        }

        const activeSlot = window.activeSaveSlot || 1;
        localStorage.setItem(`misquest_progression_slot_${activeSlot}`, JSON.stringify(data));
        console.log(`Progression sauvegardée dans le slot ${activeSlot} !`);
    },

    load(slotId = 1) {
        window.activeSaveSlot = slotId;

        // Auto-migration de l'ancienne sauvegarde si présente et slot 1 vide
        const legacy = localStorage.getItem('misquest_progression');
        if (legacy && !localStorage.getItem('misquest_progression_slot_1')) {
            localStorage.setItem('misquest_progression_slot_1', legacy);
            localStorage.removeItem('misquest_progression');
            console.log("Ancienne progression migrée vers le Fichier 1.");
        }

        const key = `misquest_progression_slot_${slotId}`;
        const saved = localStorage.getItem(key);
        if (saved) {
            const data = typeof saved === 'string' ? JSON.parse(saved) : saved;
            State.masteredSounds = data.masteredSounds || [];
            State.fragments = data.fragments || [];
            State.hasSeenIntro = data.hasSeenIntro || false;
            State.completedLessonsQuests = data.completedLessonsQuests || [];
            State.evaluationGrades = data.evaluationGrades || {};
            if (data.playerColors) Engine.player.colors = data.playerColors;
            if (data.playerGender) Engine.player.gender = data.playerGender;
            if (data.playerHairStyle !== undefined) Engine.player.hairStyle = data.playerHairStyle;
            if (data.playerAccessory !== undefined) Engine.player.accessory = data.playerAccessory;
            if (data.playerCostume !== undefined) Engine.player.costume = data.playerCostume;
            console.log(`Progression chargée du slot ${slotId} :`, State.masteredSounds.length, "sons maîtrisés.");

            const btn = document.getElementById('continue-btn');
            if (btn) btn.classList.remove('hidden');
        } else {
            // Initialisation d'un état vide pour un nouveau jeu sur cet emplacement
            State.masteredSounds = [];
            State.fragments = [];
            State.hasSeenIntro = false;
            State.completedLessonsQuests = [];
            State.evaluationGrades = {};

            Engine.player.colors = {
                hair: "#FFD54F",
                skin: "#FFE0B2",
                cloth: "#1E88E5",
                pants: "#1565C0",
                shoes: "#3E2723"
            };
            Engine.player.gender = 'boy';
            Engine.player.hairStyle = 0;
            Engine.player.accessory = 0;
            Engine.player.costume = 'tshirt';
            Engine.player.xp = 0;
            Engine.player.level = 1;
            console.log(`Nouveau jeu initialisé pour le slot ${slotId}.`);
        }
    }
};

// --- BASE DE DONNÉES (DATA LAYER) ---
const Data = {
    images: {},
    questions: [],
    maps: {},
    currentMap: null,
    entities: []
};

// --- MOTEUR VOCAL (TTS & STT) ---
const TTS = {
    _voice: null,
    _ready: false,

    // Sélectionne la meilleure voix française disponible
    init() {
        const pickBestVoice = () => {
            const voices = window.speechSynthesis.getVoices();
            if (!voices.length) return;

            // Ordre de préférence : voix neurales Google/Edge > voix locales FR > fallback
            const preferred = [
                'Google français',
                'Microsoft Paul - French (France)',
                'Microsoft Julie - French (France)',
                'Microsoft Hortense - French (France)',
                'Thomas',        // macOS
                'Amelie',        // macOS canadien
            ];

            let best = null;
            for (const name of preferred) {
                best = voices.find(v => v.name === name);
                if (best) break;
            }

            // Fallback : n'importe quelle voix fr-FR
            if (!best) best = voices.find(v => v.lang === 'fr-FR');
            // Dernier recours : fr-*
            if (!best) best = voices.find(v => v.lang.startsWith('fr'));

            if (best) {
                this._voice = best;
                console.log('[TTS] Voix sélectionnée :', best.name);
            }
            this._ready = true;
        };

        // Les voix sont parfois chargées en asynchrone
        pickBestVoice();
        window.speechSynthesis.onvoiceschanged = pickBestVoice;
    },

    speak(text, onEndCallback = null) {
        if (!('speechSynthesis' in window)) {
            if (onEndCallback) onEndCallback();
            return;
        }
        window.speechSynthesis.cancel();

        let spokenText = text;
        if (typeof spokenText === 'string') {
            // Nettoyage pour empêcher la lecture de chaînes erronées


            // Dictionnaire des phonèmes de consonnes simples pour le CP
            const phonemes = {
                'b': 'beuh', 'c': 'keuh', 'd': 'deuh', 'f': 'feuh', 'g': 'gueuh',
                'j': 'jeuh', 'k': 'keuh', 'l': 'leuh', 'm': 'meuh', 'n': 'neuh',
                'p': 'peuh', 'q': 'keuh', 'r': 'reuh', 's': 'seuh', 't': 'teuh',
                'v': 'veuh', 'w': 'weuh', 'x': 'kseuh', 'z': 'zeuh', 'e': 'euh'
            };

            // Remplacement dans les formats du type [b] ou "son b"
            for (const [lettre, prononciation] of Object.entries(phonemes)) {
                // Remplacer [x] par sa prononciation
                const regexBracket = new RegExp(`\\[${lettre}\\]`, 'gi');
                spokenText = spokenText.replace(regexBracket, prononciation);

                // Remplacer "son x" ou "lettre x" par "son x-euh"
                const regexSon = new RegExp(`\\b(son|lettre)\\s+['"\[]?${lettre}\\b`, 'gi');
                spokenText = spokenText.replace(regexSon, `$1 ${prononciation}`);
            }
        }

        const isFrenchVoice = this._voice && this._voice.lang.toLowerCase().startsWith('fr');

        if (isFrenchVoice) {
            // Remplacer Timini par Ti-mi-ni pour forcer la prononciation correcte du "i" sur les voix françaises
            spokenText = spokenText.replace(/timini/gi, (match) => {
                return match[0] === 'T' ? 'Ti-mi-ni' : 'ti-mi-ni';
            });
        } else {
            // Remplacer Timini par Tee-mee-nee pour les voix non-françaises (ex: EN) afin d'éviter "Taimini"
            spokenText = spokenText.replace(/timini/gi, (match) => {
                return match[0] === 'T' ? 'Tee-mee-nee' : 'tee-mee-nee';
            });
        }

        const utterance = new SpeechSynthesisUtterance(spokenText);
        utterance.lang = 'fr-FR';
        utterance.rate = 0.9;    // Rythme de lecture ralenti pour les enfants
        utterance.pitch = 1.25;   // Voix plus aiguë et enfantine
        utterance.volume = 1;

        if (this._voice) utterance.voice = this._voice;

        if (onEndCallback) {
            utterance.onend = () => {
                onEndCallback();
            };
            utterance.onerror = (e) => {
                console.error("[TTS] Utterance error:", e);
                onEndCallback();
            };
        }

        window.speechSynthesis.speak(utterance);
    }
};

const STT = {
    recognition: null,
    isNative: false,
    currentRecognition: null, // Stocke l'instance WebSpeechAPI active
    async init() {
        if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.SpeechRecognition) {
            this.isNative = true;
            this.recognition = window.Capacitor.Plugins.SpeechRecognition;
            try {
                await this.recognition.requestPermissions();
            } catch (e) {
                console.error("Erreur permissions STT Native:", e);
            }
        } else if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window || 'mozSpeechRecognition' in window || 'msSpeechRecognition' in window) {
            this.isNative = false;
            console.log('[STT] WebSpeechAPI supporté et prêt.');
        } else {
            console.warn('[STT] La reconnaissance vocale n\'est pas supportée sur ce navigateur.');
        }
    },
    clean(str, expected = "") {
        if (!str) return "";
        let s = str.toLowerCase()
            .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // Enlever les accents
            .replace(/[.,!?;:]/g, "") // Enlever la ponctuation
            .replace(/['’]/g, " ")     // Remplacer l'apostrophe par un espace
            .replace(/\s+/g, " ")     // Normaliser les espaces
            .trim();

        // Supprimer de manière sécurisée les déterminants/articles
        const expClean = expected.toLowerCase().trim();
        if (!expClean.startsWith("un") && !expClean.startsWith("une")) {
            s = s.replace(/^(un|une)\s+/g, "");
        }
        if (!expClean.startsWith("le") && !expClean.startsWith("la") && !expClean.startsWith("les")) {
            s = s.replace(/^(le|la|les)\s+/g, "");
        }
        if (!expClean.startsWith("du") && !expClean.startsWith("des")) {
            s = s.replace(/^(du|des)\s+/g, "");
        }
        if (!expClean.startsWith("de") && !expClean.startsWith("d")) {
            s = s.replace(/^(de|d)\s+/g, "");
        }
        if (!expClean.startsWith("l")) {
            s = s.replace(/^(l)\s+/g, "");
        }

        // Supprimer les consonnes finales muettes s/x pour tolérer le pluriel/singulier
        if (s.length > 1) {
            s = s.replace(/[sx]$/g, "");
        }
        return s.trim();
    },
    checkMatch(spoken, expected) {
        const cleanSpoken = this.clean(spoken, expected);
        const cleanExpected = this.clean(expected, expected);
        const homophonesMap = {
            "ane": ["anne", "an", "haine", "ame", "hand", "un an", "l'an", "âne", "ânes", "ann"],
            "lion": ["lyon", "liens", "liant", "lions"],
            "lit": ["li", "lis", "lie", "lies", "l'y", "lits"],
            "nid": ["ni", "nis", "nie", "nies", "nids"],
            "riz": ["ri", "ris", "rit", "rie", "ries", "ry", "rizs"],
            "rat": ["ra", "ras", "rats"],
            "loup": ["lou", "lous", "loutre", "loups"],

            // Syllabes combinatoires (Pseudo-mots / Logatomes)
            "lo": ["l'eau", "lot", "lots", "l'os", "l'haut", "leau", "los", "eau", "haut"],
            "la": ["l'a", "là", "l'as", "las"],
            "li": ["lit", "lis", "lie", "lies", "l'y", "lits"],
            "lu": ["lut", "luts", "lue", "lues", "l'eût", "lus"],
            "lé": ["les", "lait", "lais", "lai", "lez", "l'ai", "l'es", "l'est"],
            "lou": ["loup", "loups", "lous", "l'ou"],

            "ro": ["rot", "rots", "ros", "r'eau", "raux", "rau", "eau", "haut"],
            "ra": ["rat", "ras", "rats", "drap", "draps"],
            "ri": ["riz", "ris", "rit", "rie", "ries", "ry"],
            "ru": ["rue", "rues", "rut", "rus"],
            "ré": ["ré", "rés", "raie", "raies", "ray", "re", "res"],
            "rou": ["roue", "roues", "roux", "routs"],

            "fo": ["faux", "faut", "fo"],
            "fa": ["fa", "fat", "fats"],
            "fi": ["fit", "fis", "fie", "fies"],
            "fu": ["fut", "fus", "fût", "futs"],
            "fé": ["fée", "fées", "fait", "faits", "fe", "fes"],
            "fou": ["fou", "fous", "flou"],

            "vo": ["vaux", "vaut", "vaux", "veau", "veaux"],
            "va": ["va", "vas"],
            "vi": ["vit", "vis", "vie", "vies"],
            "vu": ["vu", "vus", "vue", "vues", "vut"],
            "vé": ["vais", "vait", "ve", "ves"],
            "vou": ["vous", "vou", "vous"],

            "to": ["tôt", "taux", "to", "tot"],
            "ta": ["ta", "tas", "t'a", "t'as"],
            "ti": ["t'y", "ti", "tis"],
            "tu": ["tu", "tus", "tut", "tue", "tues", "tût"],
            "té": ["tes", "tait", "taits", "te", "tes"],
            "tou": ["tout", "touts", "toux", "tous"],

            "do": ["dos", "d'eau", "do", "dos"],
            "da": ["d'a", "da", "das"],
            "di": ["dit", "dis", "dits", "d'y"],
            "du": ["du", "dus", "dût", "due", "dues"],
            "dé": ["des", "dès", "de", "des", "dé", "dés"],
            "dou": ["doux", "doubs", "dou"],

            "mo": ["mot", "mots", "maux", "mo"],
            "ma": ["ma", "mât", "mâts", "mas"],
            "mi": ["mi", "mis", "mit", "mie", "mies", "nids"],
            "mu": ["mu", "mut", "mus", "mue", "mues", "mût"],
            "mé": ["mes", "mais", "met", "mets"],
            "mou": ["mou", "mous", "moue", "moues"],

            "no": ["nos", "n'eau", "no"],
            "na": ["n'a", "na", "nas"],
            "ni": ["ni", "nis", "nit", "nie", "nies", "nid", "nids"],
            "nu": ["nu", "nus", "nue", "nues", "nut"],
            "né": ["nes", "nez", "né", "nés", "net", "nets"],
            "nou": ["nous", "nou", "nous"],

            "po": ["pot", "pots", "peau", "peaux", "pau"],
            "pa": ["pas", "pat", "pats", "p'a", "p'as"],
            "pi": ["pis", "pie", "pies", "pids"],
            "pu": ["pu", "pus", "put", "pue", "pues", "pût"],
            "pé": ["pes", "pet", "pets", "pé", "pés"],
            "pou": ["pou", "poux", "pous", "poult", "pour", "pout", "po", "pots", "peau"],

            "bo": ["beau", "beaux", "bot", "bots", "bo"],
            "ba": ["bas", "bat", "bats", "bah"],
            "bi": ["bis", "bille", "bit", "bie", "bies"],
            "bu": ["bu", "bus", "but", "bue", "bues", "bût"],
            "bé": ["bes", "baie", "baies", "bé", "bés"],
            "bou": ["boue", "boues", "bout", "bouts", "bous"]
        };
        if (cleanSpoken === cleanExpected) return true;
        if (homophonesMap[cleanExpected] && homophonesMap[cleanExpected].map(item => this.clean(item, expected)).includes(cleanSpoken)) return true;

        // Fallback pour les logatomes et les mots courts (comparaison phonétique simplifiée et permissive)
        const simplify = (str) => {
            if (!str) return "";
            let s = str.toLowerCase()
                .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // Enlever les accents
                .replace(/[.,!?;:]/g, "")
                .replace(/['’\s]/g, ""); // Enlever apostrophes et espaces

            s = s.replace(/eau/g, "o")
                .replace(/au/g, "o")
                .replace(/y/g, "i")
                .replace(/ph/g, "f")
                .replace(/^h+/g, "") // H muet initial
                .replace(/([a-z])\1+/g, "$1"); // Réduire les doubles lettres (ex: ll -> l)

            s = s.replace(/[sxtdzg]$/g, ""); // Enlever les consonnes muettes de fin
            s = s.replace(/e$/g, ""); // Enlever le e final muet

            return s.trim();
        };

        const simSpoken = simplify(spoken);
        const simExpected = simplify(expected);

        if (simSpoken === simExpected) return true;

        // Permissivité accrue pour les syllabes courtes / non-mots (ex: a, al, la, lu, ul...)
        if (expected.length <= 3 && simExpected.length > 0) {
            if (simSpoken.includes(simExpected) || simExpected.includes(simSpoken)) {
                return true;
            }
        }

        return false;
    },
    async listen(expectedWord, onSuccess, onFailure) {
        if (this.isNative) {
            if (!this.recognition) {
                onFailure("non_supporte");
                return;
            }
            try {
                const isAvailable = await this.recognition.available();
                if (!isAvailable.available) {
                    onFailure("non_supporte");
                    return;
                }
                const perm = await this.recognition.checkPermissions();
                if (perm.speechRecognition !== 'granted') {
                    const req = await this.recognition.requestPermissions();
                    if (req.speechRecognition !== 'granted') {
                        onFailure("Permission refusée");
                        return;
                    }
                }
                const result = await this.recognition.start({
                    language: 'fr-FR',
                    maxResults: 5,
                    partialResults: false,
                    popup: false
                });
                if (result && result.matches && result.matches.length > 0) {
                    let matched = false;
                    let lastWord = "";
                    for (const spokenWord of result.matches) {
                        const word = spokenWord.toLowerCase().trim();
                        lastWord = word;
                        console.log("Entendu (Natif): ", word);
                        if (this.checkMatch(word, expectedWord)) {
                            matched = true;
                            break;
                        }
                    }
                    if (matched) {
                        onSuccess();
                    } else {
                        onFailure(lastWord || "(non reconnu)");
                    }
                } else {
                    onFailure("Rien entendu");
                }
            } catch (e) {
                console.error("Erreur vocale native:", e);
                onFailure("Erreur micro");
            }
        } else {
            // WebSpeechAPI fallback : recréer l'instance à chaque écoute pour éviter l'InvalidStateError
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition || window.mozSpeechRecognition || window.msSpeechRecognition;
            if (!SpeechRecognition) {
                onFailure("non_supporte");
                return;
            }

            // Arrêter proprement l'ancienne instance en cours si elle existe
            if (this.currentRecognition) {
                try {
                    this.currentRecognition.abort();
                } catch (e) { }
            }

            const rec = new SpeechRecognition();
            rec.lang = 'fr-FR';
            rec.interimResults = false;
            rec.maxAlternatives = 1;
            rec.continuous = false;
            this.currentRecognition = rec;

            let hasResult = false;
            rec.onresult = (event) => {
                hasResult = true;
                const spokenWord = event.results[0][0].transcript.toLowerCase().trim();
                console.log("Entendu: ", spokenWord);
                if (this.checkMatch(spokenWord, expectedWord)) {
                    onSuccess();
                } else {
                    onFailure(spokenWord);
                }
            };

            rec.onerror = (event) => {
                hasResult = true;
                console.error("Erreur vocale: ", event.error);
                onFailure("Erreur micro (" + event.error + ")");
            };

            rec.onend = () => {
                if (this.currentRecognition === rec) {
                    this.currentRecognition = null;
                }
                if (!hasResult) {
                    onFailure("Rien entendu");
                }
            };

            try {
                rec.start();
            } catch (e) {
                console.error("Erreur au démarrage de la reconnaissance vocale:", e);
                onFailure("Erreur démarrage");
            }
        }
    },
    async stop() {
        if (this.isNative) {
            if (!this.recognition) return;
            try {
                await this.recognition.stop();
            } catch (e) {
                console.error(e);
            }
        } else {
            if (this.currentRecognition) {
                try {
                    this.currentRecognition.abort();
                } catch (e) { }
                this.currentRecognition = null;
            }
        }
    }
};


// --- JEU DE TRACÉ (TRACING GAME) ---
// Injection du 'é' dans LetterData.main (copie du 'e' + accent aigu cursif)
// À exécuter après le chargement de minuscules.js et majuscules.js
(function injectAccentedLetters() {
    if (typeof LetterData === 'undefined') return;
    if (!window.LetterData) window.LetterData = LetterData;
    const main = LetterData.main;
    if (!main) return;


    // é = e + accent aigu (trait diagonal montant, au-dessus de la lettre)
    // L'accent aigu en cursive : petite barre oblique de bas-gauche vers haut-droit
    // Positionnée autour de x=0.46-0.51, y=0.49-0.43 (au-dessus de la zone du 'e')
    if (main['e'] && !main['é']) {
        main['é'] = [
            ...JSON.parse(JSON.stringify(main['e'])),
            // Accent aigu : stroke séparé, léger et penché
            [[0.455, 0.498], [0.468, 0.484], [0.482, 0.470], [0.496, 0.456], [0.510, 0.442]]
        ];
    }
})();

window.normalizeLetterForTracing = (char, styleData) => {
    if (styleData && (styleData[char] || styleData[char.toUpperCase()] || styleData[char.toLowerCase()])) {
        return char;
    }
    const map = {
        'è': 'e', 'ê': 'e', 'ë': 'e',
        'à': 'a', 'â': 'a', 'ä': 'a',
        'î': 'i', 'ï': 'i',
        'ô': 'o', 'ö': 'o',
        'û': 'u', 'ü': 'u',
        'ç': 'c',
        'É': 'E', 'È': 'E', 'Ê': 'E', 'Ë': 'E',
        'À': 'A', 'Â': 'A', 'Ä': 'A',
        'Î': 'I', 'Ï': 'I',
        'Ô': 'O', 'Ö': 'O',
        'Û': 'U', 'Ü': 'U',
        'Ç': 'C'
    };
    return map[char] || char;
};

const TracingGame = {
    canvas: null,
    ctx: null,
    paths: [],
    currentStroke: 0,
    currentPointIndex: 0,
    isDrawing: false,
    onComplete: null,
    animationId: null,

    getCurvePoints(points, tension = 0.5, numOfSegments = 16) {
        if (points.length < 3) return points;
        let _pts = [], res = [], x, y, t1x, t2x, t1y, t2y, c1, c2, c3, c4, st, t, i;

        _pts.push(points[0].x, points[0].y);
        points.forEach(p => _pts.push(p.x, p.y));
        _pts.push(points[points.length - 1].x, points[points.length - 1].y);

        for (i = 2; i < (_pts.length - 4); i += 2) {
            for (t = 0; t <= numOfSegments; t++) {
                st = t / numOfSegments;
                c1 = 2 * Math.pow(st, 3) - 3 * Math.pow(st, 2) + 1;
                c2 = -(2 * Math.pow(st, 3)) + 3 * Math.pow(st, 2);
                c3 = Math.pow(st, 3) - 2 * Math.pow(st, 2) + st;
                c4 = Math.pow(st, 3) - Math.pow(st, 2);

                t1x = (_pts[i + 2] - _pts[i - 2]) * tension;
                t2x = (_pts[i + 4] - _pts[i]) * tension;
                t1y = (_pts[i + 3] - _pts[i - 1]) * tension;
                t2y = (_pts[i + 5] - _pts[i + 1]) * tension;

                x = c1 * _pts[i] + c2 * _pts[i + 2] + c3 * t1x + c4 * t2x;
                y = c1 * _pts[i + 1] + c2 * _pts[i + 3] + c3 * t1y + c4 * t2y;
                res.push({ x: x, y: y });
            }
        }
        return res;
    },

    interpolatePath(points, maxDist) {
        if (points.length < 2) return points;
        let result = [points[0]];
        for (let i = 0; i < points.length - 1; i++) {
            const p1 = points[i];
            const p2 = points[i + 1];
            const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
            if (dist > maxDist) {
                const steps = Math.ceil(dist / maxDist);
                for (let s = 1; s < steps; s++) {
                    const t = s / steps;
                    result.push({
                        x: p1.x + (p2.x - p1.x) * t,
                        y: p1.y + (p2.y - p1.y) * t
                    });
                }
            }
            result.push(p2);
        }
        return result;
    },

    init(canvasId, letter, style, onCompleteCallback) {
        // Normalize compound sound keys (take first option)
        if (letter && letter.includes('_')) {
            letter = letter.split('_')[0];
        }

        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.onComplete = onCompleteCallback;
        this.letterToDraw = letter;
        this.letterStyle = style;
        this.lastPointTime = Date.now();

        const w = this.canvas.width;
        const h = this.canvas.height;
        this.paths = [];

        // Support des digraphes et trigraphes (ex: "ou", "in", "en", "ch")
        const chars = letter.split('');
        const numChars = chars.length;

        // Déterminer la clé de style active
        let styleKey = style;
        if (!LetterData[styleKey] && styleKey === 'main') styleKey = 'cursive';
        const styleData = LetterData[styleKey];

        if (numChars === 1) {
            // Un seul caractère : comportement d'origine centré classique
            const char = chars[0];
            const lookupChar = window.normalizeLetterForTracing ? window.normalizeLetterForTracing(char, styleData) : char;
            let data = styleData ? (styleData[lookupChar] || styleData[lookupChar.toUpperCase()] || styleData[lookupChar.toLowerCase()]) : null;
            if (data) {
                const charPaths = data.map(stroke => {
                    const rawStroke = stroke.map(p => {
                        const px = Array.isArray(p) ? p[0] : (p.x !== undefined ? p.x : 0.5);
                        let py = Array.isArray(p) ? p[1] : (p.y !== undefined ? p.y : 0.5);
                        // Squeeze vertically toward the center of the standard letter (0.60)
                        // to prevent the stroke from exceeding the lines (including stroke width).
                        py = 0.60 + (py - 0.60) * 0.84;
                        return { x: px * w, y: py * h };
                    });
                    // Calculer la longueur totale du stroke pour détecter les traits courts
                    // (accent aigu, point sur i, cédille) → interpolation simple, pas cubique
                    const strokeLength = rawStroke.reduce((acc, p, i) => {
                        if (i === 0) return acc;
                        return acc + Math.hypot(p.x - rawStroke[i - 1].x, p.y - rawStroke[i - 1].y);
                    }, 0);
                    const isShortStroke = strokeLength < w * 0.2; // < 20% de la largeur du canvas

                    if (style === 'main' && rawStroke.length >= 3 && !isShortStroke) {
                        return this.getCurvePoints(rawStroke, 0.5, 20);
                    }
                    return this.interpolatePath(rawStroke, 12);
                });
                this.paths.push(...charPaths);
            }
        } else {
            // Plusieurs caractères (digraphes, etc.) : algorithme de liaison calligraphique cursive
            const scaleX = numChars === 2 ? 0.56 : (numChars === 3 ? 0.42 : 0.35);
            const offsetsX = [];
            let currentOffset = 0;

            // Déterminer les vrais points de départ/fin horizontaux sur tous les tracés d'un caractère (ex: accents, points, arcs multiples)
            const getTrueStart = (charData) => {
                let minX = 1.0;
                if (charData && charData.length > 0) {
                    charData.forEach(stroke => {
                        if (stroke && stroke.length > 0) {
                            const first = stroke[0];
                            const px = Array.isArray(first) ? first[0] : (first.x !== undefined ? first.x : 0.5);
                            if (px < minX) minX = px;
                        }
                    });
                } else {
                    minX = 0.3;
                }
                return minX;
            };

            const getTrueEnd = (charData) => {
                let maxX = 0.0;
                if (charData && charData.length > 0) {
                    charData.forEach(stroke => {
                        if (stroke && stroke.length > 0) {
                            const last = stroke[stroke.length - 1];
                            const px = Array.isArray(last) ? last[0] : (last.x !== undefined ? last.x : 0.5);
                            if (px > maxX) maxX = px;
                        }
                    });
                } else {
                    maxX = 0.6;
                }
                return maxX;
            };

            // Trouver le point le plus haut d'un tracé d'attaque d'une lettre (le sommet avant la descente)
            const findCrestIndex = (stroke) => {
                let minVal = 1.0;
                let minIdx = 0;
                for (let i = 0; i < Math.min(stroke.length, 12); i++) {
                    const p = stroke[i];
                    const py = Array.isArray(p) ? p[1] : p.y;
                    if (py < minVal) {
                        minVal = py;
                        minIdx = i;
                    } else if (i > 2 && py > minVal + 0.05) {
                        break;
                    }
                }
                return minIdx;
            };

            // Cloner profondément les données pour pouvoir les modifier localement et dynamiquement sans muter LetterData
            const clonedCharsData = chars.map(char => {
                const lookupChar = window.normalizeLetterForTracing ? window.normalizeLetterForTracing(char, styleData) : char;
                const orig = styleData ? (styleData[lookupChar] || styleData[lookupChar.toUpperCase()] || styleData[lookupChar.toLowerCase()]) : null;
                return orig ? JSON.parse(JSON.stringify(orig)) : null;
            });

            // Appliquer l'ajustement didactique de liaison par le haut (ex: "ou", "oi", "on")
            clonedCharsData.forEach((data, charIdx) => {
                if (charIdx > 0 && data && data[0]) {
                    const prevData = clonedCharsData[charIdx - 1];
                    if (prevData) {
                        // Identifier le tracé de sortie réel de la lettre précédente (celui qui finit le plus à droite)
                        let prevExitStroke = prevData[0];
                        let maxPrevEndX = -1;
                        prevData.forEach(stroke => {
                            if (stroke && stroke.length > 0) {
                                const last_point = stroke[stroke.length - 1];
                                const px = Array.isArray(last_point) ? last_point[0] : last_point.x;
                                if (px > maxPrevEndX) {
                                    maxPrevEndX = px;
                                    prevExitStroke = stroke;
                                }
                            }
                        });

                        const prev_last_point = prevExitStroke[prevExitStroke.length - 1];
                        const prev_y_end = Array.isArray(prev_last_point) ? prev_last_point[1] : prev_last_point.y;

                        // Si la lettre précédente se termine en haut (y <= 0.58), on raccorde par le haut en coupant l'attaque montante
                        if (prev_y_end <= 0.58) {
                            const firstStroke = data[0];
                            const crestIdx = findCrestIndex(firstStroke);
                            data[0] = firstStroke.slice(crestIdx);
                        }
                    }
                }
            });

            // Calculer les offsets horizontaux des caractères liés
            clonedCharsData.forEach((data, charIdx) => {
                let px_start = getTrueStart(data);

                if (charIdx === 0) {
                    offsetsX.push(0);
                } else {
                    const prevData = clonedCharsData[charIdx - 1];
                    let prev_px_end = getTrueEnd(prevData);

                    // Formule de liaison continue
                    currentOffset = currentOffset + (prev_px_end * scaleX) - (px_start * scaleX);
                    offsetsX.push(currentOffset);
                }
            });

            // Calculer la largeur totale occupée par le mot pour le centrer parfaitement horizontalement
            const first_data = clonedCharsData[0];
            let px_start_first = getTrueStart(first_data);

            const last_data = clonedCharsData[numChars - 1];
            let px_end_last = getTrueEnd(last_data);

            const word_width = (offsetsX[numChars - 1] + px_end_last * scaleX) - (px_start_first * scaleX);
            const shiftX = 0.5 - (word_width / 2) - (px_start_first * scaleX);

            // Générer les tracés finaux reliés et centrés
            clonedCharsData.forEach((data, charIdx) => {
                const charOffset = offsetsX[charIdx] + shiftX;

                if (data) {
                    const charPaths = data.map(stroke => {
                        const rawStroke = stroke.map(p => {
                            const px = Array.isArray(p) ? p[0] : (p.x !== undefined ? p.x : 0);
                            let py = Array.isArray(p) ? p[1] : (p.y !== undefined ? p.y : 0);
                            // Squeeze vertically toward the center of the standard letter (0.60)
                            // to prevent the stroke from exceeding the lines (including stroke width).
                            py = 0.60 + (py - 0.60) * 0.84;
                            // Application de notre décalage calligraphique précis
                            return {
                                x: (charOffset + px * scaleX) * w,
                                y: py * h
                            };
                        });
                        if (style === 'main' && rawStroke.length >= 3) {
                            return this.getCurvePoints(rawStroke, 0.5, 20);
                        }
                        return this.interpolatePath(rawStroke, 15);
                    });
                    this.paths.push(...charPaths);
                }
            });
        }

        if (this.paths.length === 0) {
            console.error("Aucune donnée de tracé trouvée pour", letter);
            return;
        }

        this.currentStroke = 0;
        this.currentPointIndex = 0;
        this.isDrawing = false;

        this.setupEvents();
        this.startLoop();
    },

    startLoop() {
        if (this.animationId) cancelAnimationFrame(this.animationId);
        const loop = () => {
            this.draw();
            this.animationId = requestAnimationFrame(loop);
        };
        loop();
    },

    stop() {
        if (this.animationId) cancelAnimationFrame(this.animationId);
    },

    setupEvents() {
        const move = (e) => {
            if (!this.isDrawing) return;
            e.preventDefault();
            const rect = this.canvas.getBoundingClientRect();
            const touch = e.touches ? e.touches[0] : e;
            const scaleX = this.canvas.width / rect.width;
            const scaleY = this.canvas.height / rect.height;
            const x = (touch.clientX - rect.left) * scaleX;
            const y = (touch.clientY - rect.top) * scaleY;
            this.checkPoint(x, y);
        };

        this.canvas.onmousedown = () => this.isDrawing = true;
        this.canvas.onmousemove = move;
        window.onmouseup = () => this.isDrawing = false;

        this.canvas.ontouchstart = (e) => { this.isDrawing = true; e.preventDefault(); };
        this.canvas.ontouchmove = move;
        window.ontouchend = () => this.isDrawing = false;
    },

    checkPoint(x, y) {
        if (this.currentStroke >= this.paths.length) return;

        const stroke = this.paths[this.currentStroke];
        if (!stroke || stroke.length === 0) {
            this.currentStroke++;
            return;
        }

        // Réduction équilibrée du rayon et lookahead dynamique pour un tracé élève fluide et précis
        const VALIDATION_RADIUS = 20; // Plus précis pour exiger que l'enfant suive bien le tracé
        const LOOKAHEAD_COUNT = Math.round(Math.max(3, Math.ceil(stroke.length / 25))); // Évite de valider si l'élève triche ou coupe les virages

        let maxValidatedIndex = -1;
        let limit = Math.min(this.currentPointIndex + LOOKAHEAD_COUNT, stroke.length);

        for (let i = this.currentPointIndex; i < limit; i++) {
            const target = stroke[i];
            if (!target || target.x === undefined || isNaN(target.x)) continue;

            const dist = Math.hypot(x - target.x, y - target.y);
            if (dist < VALIDATION_RADIUS) {
                maxValidatedIndex = i;
            }
        }

        if (maxValidatedIndex !== -1) {
            this.currentPointIndex = maxValidatedIndex + 1;
            this.lastPointTime = Date.now();
        }

        if (this.currentPointIndex >= stroke.length) {
            this.currentStroke++;
            this.currentPointIndex = 0;

            if (this.currentStroke >= this.paths.length) {
                this.isDrawing = false;
                // Laisser 2 secondes de pause pour que l'enfant contemple sa lettre verte terminée
                setTimeout(() => {
                    this.stop();
                    if (this.onComplete) this.onComplete();
                }, 2000);
            }
        }
    },

    draw() {
        if (!this.ctx) return;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        // Fond blanc explicite pour que le guide soit visible
        this.ctx.fillStyle = "#ffffff";
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        const baseline = 0.65;
        const interligne = 0.1;
        const w = this.canvas.width;
        const h = this.canvas.height;

        this.ctx.strokeStyle = "rgba(100, 150, 255, 0.3)";
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.moveTo(0, h * (baseline - 3 * interligne)); this.ctx.lineTo(w, h * (baseline - 3 * interligne));
        this.ctx.moveTo(0, h * (baseline - 2 * interligne)); this.ctx.lineTo(w, h * (baseline - 2 * interligne));
        this.ctx.moveTo(0, h * (baseline - 1 * interligne)); this.ctx.lineTo(w, h * (baseline - 1 * interligne));
        this.ctx.moveTo(0, h * (baseline + 1 * interligne)); this.ctx.lineTo(w, h * (baseline + 1 * interligne));
        this.ctx.moveTo(0, h * (baseline + 2 * interligne)); this.ctx.lineTo(w, h * (baseline + 2 * interligne));
        this.ctx.stroke();

        this.ctx.strokeStyle = "rgba(120, 100, 255, 0.6)";
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(0, h * baseline); this.ctx.lineTo(w, h * baseline);
        this.ctx.stroke();

        // Guide de tracé — version pleine très légère (fond)
        this.ctx.strokeStyle = "rgba(173, 216, 255, 0.45)";
        this.ctx.lineWidth = 14;
        this.ctx.lineCap = "round";
        this.ctx.lineJoin = "round";
        this.ctx.setLineDash([]);
        this.paths.forEach(stroke => {
            if (stroke.length < 2) return;
            this.ctx.beginPath();
            this.ctx.moveTo(stroke[0].x, stroke[0].y);
            for (let j = 1; j < stroke.length; j++) {
                this.ctx.lineTo(stroke[j].x, stroke[j].y);
            }
            this.ctx.stroke();
        });

        // Guide de tracé — pointillés bleus bien visibles (premier plan)
        this.ctx.strokeStyle = "rgba(30, 100, 220, 0.65)";
        this.ctx.lineWidth = 3.5;
        this.ctx.lineCap = "round";
        this.ctx.lineJoin = "round";
        this.ctx.setLineDash([18, 14]);
        this.paths.forEach(stroke => {
            if (stroke.length < 2) return;
            this.ctx.beginPath();
            this.ctx.moveTo(stroke[0].x, stroke[0].y);
            for (let j = 1; j < stroke.length; j++) {
                this.ctx.lineTo(stroke[j].x, stroke[j].y);
            }
            this.ctx.stroke();
        });
        this.ctx.setLineDash([]);

        this.paths.forEach((stroke, i) => {
            // Dessin du tracé déjà effectué
            if (i < this.currentStroke || (i === this.currentStroke && this.currentPointIndex > 0)) {
                this.ctx.strokeStyle = "rgba(76, 175, 80, 0.8)";
                this.ctx.lineWidth = 9;
                this.ctx.lineCap = "round";
                this.ctx.lineJoin = "round";
                this.ctx.beginPath();
                this.ctx.moveTo(stroke[0].x, stroke[0].y);
                let limit = i < this.currentStroke ? stroke.length : this.currentPointIndex;
                for (let j = 1; j < limit; j++) {
                    this.ctx.lineTo(stroke[j].x, stroke[j].y);
                }
                this.ctx.stroke();
            }

            // Indicateurs pour le trait en cours
            if (i === this.currentStroke) {
                // Point de départ (Vert) — agrandi pour être bien visible
                const start = stroke[0];
                this.ctx.fillStyle = "#2E7D32";
                this.ctx.beginPath();
                this.ctx.arc(start.x, start.y, 11, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.strokeStyle = "white";
                this.ctx.lineWidth = 1.5;
                this.ctx.stroke();
                // Flèche "Départ" au centre
                this.ctx.fillStyle = "white";
                this.ctx.font = "bold 11px 'Comic Sans MS', sans-serif";
                this.ctx.textAlign = "center";
                this.ctx.textBaseline = "middle";
                this.ctx.fillText("▶", start.x, start.y);

                // Point d'arrivée (Rouge) — agrandi
                const end = stroke[stroke.length - 1];
                this.ctx.fillStyle = "#C62828";
                this.ctx.beginPath();
                this.ctx.arc(end.x, end.y, 10, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.strokeStyle = "white";
                this.ctx.lineWidth = 1.5;
                this.ctx.stroke();
                this.ctx.fillStyle = "white";
                this.ctx.font = "bold 9px 'Comic Sans MS', sans-serif";
                this.ctx.textAlign = "center";
                this.ctx.textBaseline = "middle";
                this.ctx.fillText("■", end.x, end.y);

                // Point cible actuel (Jaune pulsant)
                const target = stroke[this.currentPointIndex];
                if (target) {
                    const pulse = 10 + Math.sin(Date.now() / 150) * 3;
                    this.ctx.fillStyle = "rgba(255, 213, 79, 0.85)";
                    this.ctx.beginPath();
                    this.ctx.arc(target.x, target.y, pulse, 0, Math.PI * 2);
                    this.ctx.fill();
                    this.ctx.strokeStyle = "rgba(180, 130, 0, 0.6)";
                    this.ctx.lineWidth = 1.5;
                    this.ctx.stroke();

                    // GUIDAGE VISUEL SI BLOQUÉ > 3 SECONDES
                    if (!this.lastPointTime) this.lastPointTime = Date.now();
                    const idleTime = Date.now() - this.lastPointTime;
                    if (idleTime > 3000) {
                        const nextIdx = Math.min(this.currentPointIndex + 8, stroke.length - 1);
                        if (nextIdx > this.currentPointIndex) {
                            const nextPoint = stroke[nextIdx];

                            this.ctx.save();
                            this.ctx.strokeStyle = "rgba(255, 110, 0, 0.85)";
                            this.ctx.lineWidth = 4;
                            this.ctx.setLineDash([8, 6]);
                            this.ctx.lineDashOffset = -Math.floor(Date.now() / 30) % 14;
                            this.ctx.beginPath();
                            this.ctx.moveTo(target.x, target.y);
                            for (let k = this.currentPointIndex + 1; k <= nextIdx; k++) {
                                this.ctx.lineTo(stroke[k].x, stroke[k].y);
                            }
                            this.ctx.stroke();

                            const angle = Math.atan2(nextPoint.y - stroke[nextIdx - 1].y, nextPoint.x - stroke[nextIdx - 1].x);
                            this.ctx.fillStyle = "rgba(255, 110, 0, 0.95)";
                            this.ctx.translate(nextPoint.x, nextPoint.y);
                            this.ctx.rotate(angle);
                            this.ctx.beginPath();
                            this.ctx.moveTo(0, 0);
                            this.ctx.lineTo(-14, -8);
                            this.ctx.lineTo(-10, 0);
                            this.ctx.lineTo(-14, 8);
                            this.ctx.closePath();
                            this.ctx.fill();
                            this.ctx.restore();
                        }
                    }
                }
            }
        });
    },

    // --- DEMO ANIMATION (Tracé automatique lent pour démonstration) ---
    startDemo(canvasId, letter, style, onCompleteCallback) {
        // Réutilise init() pour construire les chemins de tracé
        this.init(canvasId, letter, style, null);

        // Arrêter la boucle interactive et supprimer les événements utilisateur
        this.stop();
        if (this.canvas) {
            this.canvas.onmousedown = null;
            this.canvas.onmousemove = null;
            this.canvas.ontouchstart = null;
            this.canvas.ontouchmove = null;
        }

        // État de la démo
        this.isDemoMode = true;
        this.demoStroke = 0;
        this.demoPoint = 0;
        this.demoComplete = false;
        this.demoCallback = onCompleteCallback;

        // Détecter si la lettre est simple ou complexe pour ajuster le temps total (explication + tracé)
        // Lettres simples (CP) : a, c, e, i, o, u, l, r, t, s, etc. (peu de traits et tracés courts)
        // Lettres complexes : m, n, g, j, y, k, w, x, z, f, etc. et majuscules cursives
        const simpleLetters = ['a', 'c', 'e', 'i', 'o', 'u', 'l', 'r', 't', 's', 'v', 'p', 'b', 'n', 'd'];
        const lowerLetter = letter.toLowerCase();
        const isComplex = !simpleLetters.includes(lowerLetter) || style === 'cursive' || letter !== lowerLetter;

        // Ralentir considérablement la vitesse de démonstration pour que les enfants de CP
        // puissent bien assimiler le sens et la formation de la lettre.
        const totalDuration = 24.0;
        const durationSeconds = totalDuration - 1.0;

        // Calculer le nombre total de points sur tous les chemins
        let totalPoints = 0;
        this.paths.forEach(stroke => {
            totalPoints += stroke.length;
        });

        // 60 frames par seconde : speed = totalPoints / (fps * duration)
        let baseSpeed = Math.max(0.1, totalPoints / (60 * durationSeconds));
        if (style === 'cursive' || style === 'main') {
            this.demoSpeed = baseSpeed * 0.8; // Ralentir de 20% l'écriture de l'élève (cursive)
        } else {
            this.demoSpeed = baseSpeed;
        }

        // Lancer la boucle d'animation de démonstration
        this._runDemoLoop();
    },

    _runDemoLoop() {
        if (this._demoAnimId) cancelAnimationFrame(this._demoAnimId);
        const loop = () => {
            this._drawDemoFrame();
            if (!this.demoComplete) {
                this._demoAnimId = requestAnimationFrame(loop);
            }
        };
        loop();
    },

    stopDemo() {
        if (this._demoAnimId) cancelAnimationFrame(this._demoAnimId);
        this._demoAnimId = null;
        this.isDemoMode = false;
    },

    _drawDemoFrame() {
        if (!this.ctx || !this.canvas) return;
        const w = this.canvas.width;
        const h = this.canvas.height;

        this.ctx.clearRect(0, 0, w, h);
        this.ctx.fillStyle = "#ffffff";
        this.ctx.fillRect(0, 0, w, h);

        // Lignes de guidage (réglure Seyes simplifiée)
        const baseline = 0.65;
        const interligne = 0.1;
        this.ctx.strokeStyle = "rgba(100, 150, 255, 0.3)";
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.moveTo(0, h * (baseline - 3 * interligne)); this.ctx.lineTo(w, h * (baseline - 3 * interligne));
        this.ctx.moveTo(0, h * (baseline - 2 * interligne)); this.ctx.lineTo(w, h * (baseline - 2 * interligne));
        this.ctx.moveTo(0, h * (baseline - 1 * interligne)); this.ctx.lineTo(w, h * (baseline - 1 * interligne));
        this.ctx.moveTo(0, h * (baseline + 1 * interligne)); this.ctx.lineTo(w, h * (baseline + 1 * interligne));
        this.ctx.moveTo(0, h * (baseline + 2 * interligne)); this.ctx.lineTo(w, h * (baseline + 2 * interligne));
        this.ctx.stroke();
        this.ctx.strokeStyle = "rgba(120, 100, 255, 0.6)";
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(0, h * baseline); this.ctx.lineTo(w, h * baseline);
        this.ctx.stroke();

        // Guide léger de la lettre complète (fond transparent)
        this.ctx.strokeStyle = "rgba(173, 216, 255, 0.35)";
        this.ctx.lineWidth = 14;
        this.ctx.lineCap = "round";
        this.ctx.lineJoin = "round";
        this.ctx.setLineDash([]);
        this.paths.forEach(stroke => {
            if (stroke.length < 2) return;
            this.ctx.beginPath();
            this.ctx.moveTo(stroke[0].x, stroke[0].y);
            for (let j = 1; j < stroke.length; j++) {
                this.ctx.lineTo(stroke[j].x, stroke[j].y);
            }
            this.ctx.stroke();
        });

        // Avancer l'animation
        if (!this.demoComplete && this.demoStroke < this.paths.length) {
            this.demoPoint += this.demoSpeed;
            const stroke = this.paths[this.demoStroke];
            if (this.demoPoint >= stroke.length) {
                this.demoStroke++;
                this.demoPoint = 0;
                if (this.demoStroke >= this.paths.length) {
                    this.demoComplete = true;
                    setTimeout(() => {
                        this.stopDemo();
                        if (this.demoCallback) this.demoCallback();
                    }, 1000);
                }
            }
        }

        // Dessiner les traits déjà tracés (encre bleue)
        this.ctx.setLineDash([]);
        for (let i = 0; i <= Math.min(this.demoStroke, this.paths.length - 1); i++) {
            const stroke = this.paths[i];
            const limit = i < this.demoStroke ? stroke.length : Math.min(Math.floor(this.demoPoint), stroke.length);
            if (limit < 2) continue;

            this.ctx.strokeStyle = "rgba(30, 100, 220, 0.85)";
            this.ctx.lineWidth = 10;
            this.ctx.lineCap = "round";
            this.ctx.lineJoin = "round";
            this.ctx.beginPath();
            this.ctx.moveTo(stroke[0].x, stroke[0].y);
            for (let j = 1; j < limit; j++) {
                this.ctx.lineTo(stroke[j].x, stroke[j].y);
            }
            this.ctx.stroke();
        }

        // Curseur stylo animé à la position actuelle
        if (!this.demoComplete && this.demoStroke < this.paths.length) {
            const stroke = this.paths[this.demoStroke];
            const ptIdx = Math.min(Math.floor(this.demoPoint), stroke.length - 1);
            const pt = stroke[Math.max(0, ptIdx)];
            if (pt) {
                const pulse = 9 + Math.sin(Date.now() / 200) * 2;
                this.ctx.fillStyle = "rgba(255, 87, 34, 0.9)";
                this.ctx.beginPath();
                this.ctx.arc(pt.x, pt.y, pulse, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
                this.ctx.lineWidth = 1.5;
                this.ctx.stroke();
                // Icône stylo au-dessus du curseur
                this.ctx.fillStyle = "white";
                this.ctx.font = "18px sans-serif";
                this.ctx.textAlign = "center";
                this.ctx.textBaseline = "middle";
                this.ctx.fillText("✏️", pt.x, pt.y - 26);
            }
        }

        // Label DÉMONSTRATION en haut du canvas
        if (!this.demoComplete) {
            this.ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
            this.ctx.font = "bold 16px 'Comic Sans MS', sans-serif";
            this.ctx.textAlign = "center";
            this.ctx.textBaseline = "top";
            this.ctx.fillText("👀 DÉMONSTRATION", w / 2, 10);
        } else {
            this.ctx.fillStyle = "rgba(76, 175, 80, 0.8)";
            this.ctx.font = "bold 18px 'Comic Sans MS', sans-serif";
            this.ctx.textAlign = "center";
            this.ctx.textBaseline = "top";
            this.ctx.fillText("✅ Bien !", w / 2, 10);
        }
    }
};

// --- MUSIQUE DE TAVERNE (PROCÉDURALE) ---
// Modifié pour un style pop/rock/electro robotique enfantin chiptune avec les 4 accords magiques
const BardMusic = {
    ctx: null,
    masterGain: null,

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = 0.2; // Volume
            this.masterGain.connect(this.ctx.destination);
        }
    },

    playKick(time) {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.frequency.setValueAtTime(150, time);
        osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.12);

        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(1.0, time + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);

        osc.start(time);
        osc.stop(time + 0.13);
    },

    playSnare(time) {
        if (!this.ctx) return;
        // White noise snare
        const bufferSize = this.ctx.sampleRate * 0.15; // 0.15s
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1000;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(0.4, time + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        noise.start(time);
        noise.stop(time + 0.13);
    },

    playBass(freq, time, duration) {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.value = freq;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 350;

        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(0.35, time + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc.start(time);
        osc.stop(time + duration + 0.02);
    },

    playRoboLead(freq, time, duration) {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.value = freq;

        // Léger effet vibrato robotique
        const vibrato = this.ctx.createOscillator();
        const vibratoGain = this.ctx.createGain();
        vibrato.frequency.value = 14;
        vibratoGain.gain.value = 7;
        vibrato.connect(vibratoGain);
        vibratoGain.connect(osc.frequency);

        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(0.12, time + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

        osc.connect(gain);
        gain.connect(this.masterGain);

        vibrato.start(time);
        osc.start(time);
        vibrato.stop(time + duration + 0.02);
        osc.stop(time + duration + 0.02);
    },

    playTheme() {
        this.init();
        if (this.ctx.state === 'suspended') this.ctx.resume();
        this.masterGain.gain.value = 0.2;

        const tempo = 125;
        const beat = 60 / tempo; // 0.48s
        const startTime = this.ctx.currentTime + 0.1;

        // 4 Accords Magiques en boucle (Am - F - C - G)
        const bassProg = [110.00, 87.31, 65.41, 98.00]; // A2, F2, C2, G2

        const noteFreqs = {
            'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46, 'G5': 783.99, 'A5': 880.00, 'B5': 987.77, 'C6': 1046.50
        };

        const melodyPattern = [
            // M0 (Am)
            [{ n: 'E5', t: 0 }, { n: 'G5', t: 0.5 }, { n: 'A5', t: 1.0 }, { n: 'E5', t: 2.0 }, { n: 'D5', t: 3.0 }],
            // M1 (F)
            [{ n: 'A5', t: 0 }, { n: 'G5', t: 0.5 }, { n: 'F5', t: 1.0 }, { n: 'E5', t: 2.0 }, { n: 'D5', t: 2.5 }, { n: 'C5', t: 3.0 }],
            // M2 (C)
            [{ n: 'E5', t: 0 }, { n: 'G5', t: 0.5 }, { n: 'C6', t: 1.0 }, { n: 'G5', t: 2.0 }, { n: 'E5', t: 3.0 }],
            // M3 (G)
            [{ n: 'D5', t: 0 }, { n: 'G5', t: 0.5 }, { n: 'B5', t: 1.0 }, { n: 'G5', t: 2.0 }, { n: 'D5', t: 3.0 }]
        ];

        // Générer 40 mesures (environ 1 min 15s)
        for (let m = 0; m < 40; m++) {
            const mTime = startTime + m * 4 * beat;
            const rootFreq = bassProg[m % 4];

            // Drums (Kick & Snare electro)
            for (let b = 0; b < 4; b++) {
                const bTime = mTime + b * beat;
                this.playKick(bTime);
                if (b === 1 || b === 3) {
                    this.playSnare(bTime);
                }
            }

            // Bass line (8th notes pour le côté énergique rock/electro)
            for (let e = 0; e < 8; e++) {
                const eTime = mTime + e * (beat * 0.5);
                this.playBass(rootFreq, eTime, beat * 0.45);
            }

            // Melody (Chiptune robotique)
            const pattern = melodyPattern[m % 4];
            pattern.forEach(noteObj => {
                const nTime = mTime + noteObj.t * beat;
                const freq = noteFreqs[noteObj.n];
                const dur = beat * 0.8;
                this.playRoboLead(freq, nTime, dur);
            });
        }
    },

    stop() {
        if (this.ctx && this.masterGain) {
            try {
                this.masterGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 1.5);
            } catch (e) { }
        }
    }
};

// --- CINEMATIC MANAGER ---
const CinematicManager = {
    scenes: [
        {
            duration: 14,
            text: "Bienvenue dans la chambre de Téo ! Ses amis arrivent pour la soirée pyjama : voici Éva, puis Lou, et enfin Fari ! Tout le monde est là, Téo est trop content !",
            voice: { pitch: 1.1, rate: 0.80 }
        },
        {
            duration: 12,
            text: "La maman de Téo, qui est une géniale inventrice, leur présente sa toute dernière création : Timini, un adorable petit robot bleu très malin !",
            voice: { pitch: 0.9, rate: 0.85 }
        },
        {
            duration: 14,
            text: "Timini se rend dans l'atelier de la maman de Téo. Oh là là ! La balle rebondissante magique et les bottes sauteuses s'emballent toutes seules !",
            voice: { pitch: 1.1, rate: 0.85 }
        },
        {
            duration: 10,
            text: "Timini a besoin de ton aide pour faire fonctionner les inventions ! C'est parti pour l'aventure avec Timini !",
            voice: { pitch: 1.1, rate: 0.90 }
        }
    ],
    currentScene: 0,
    sceneStartTime: 0,
    hasSpoken: false,

    start() {
        this.currentScene = 0;
        this.sceneStartTime = Date.now();
        this.hasSpoken = false;
        State.mode = 'INTRO';
        uiElements.skipBtn.classList.remove('hidden');
    },

    update() {
        const timeInScene = (Date.now() - this.sceneStartTime) / 1000;
        const scene = this.scenes[this.currentScene];

        const delay = (this.currentScene === 0) ? 3.0 : 0.5;
        if (!this.hasSpoken && timeInScene > delay) { // Délai avant de parler
            this.hasSpoken = true;
            try {
                this.speak(scene.text, scene.voice);
            } catch (e) {
                console.error("Erreur audio:", e);
            }
            try {
                UIManager.showDialogue(scene.text);
            } catch (e) {
                console.error("Erreur UI:", e);
            }
        }

        if (timeInScene > scene.duration) {
            this.currentScene++;
            if (this.currentScene >= this.scenes.length) {
                // Fin de la cinématique
                BardMusic.stop(); // On arrête la musique
                State.mode = 'AWAKENING';
                State.startTime = Date.now();
                UIManager.hideDialogue();
                uiElements.skipBtn.classList.add('hidden');
                return;
            }
            this.sceneStartTime = Date.now();
            this.hasSpoken = false;
        }
    },

    draw2DCharacter(ctx, imgKey, name, color, x, y, time, isWaving = false, scale = 1.0) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);

        // --- TIMINI ROBOT COMPLET ---
        if (imgKey === 'timini') {
            this.draw2DRobot(ctx, time, isWaving);
            ctx.restore();
            return;
        }

        // --- ENFANTS (Éva, Lou, Fari, Téo) ---
        // Animation globale désactivée pour éviter le flottement
        const floatY = 0;
        const sway = 0;
        ctx.translate(0, floatY);
        ctx.rotate(sway);

        // Style de tracé BD (Marygribouille style)
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 3.5;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // 1. OMBRE AU SOL (Reste fixe au sol, ne bouge pas avec floatY)
        ctx.save();
        ctx.translate(0, -floatY);
        ctx.fillStyle = "rgba(0, 0, 0, 0.06)";
        ctx.beginPath();
        ctx.ellipse(0, 110, 42, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Tout le reste est dessiné dans le repère du tronc (Bobbing & Swaying)
        ctx.save();
        const bob = Math.abs(Math.sin(time * 3)) * 3;
        ctx.translate(0, 50 - bob);

        // 2. JAMBES & PIEDS (Articulées depuis la hanche, 100% collées)
        const legSwing = isWaving ? Math.sin(time * 6) * 5 : Math.sin(time * 3) * 2.5;

        // Jambe Gauche
        ctx.save();
        ctx.translate(-9, 0);
        ctx.rotate(legSwing * 0.03);
        ctx.fillStyle = "#37474F"; // Pantalon
        ctx.beginPath(); ctx.roundRect(-5, 0, 10, 42, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#263238"; // Chaussure
        ctx.beginPath(); ctx.roundRect(-9, 36, 14, 10, 3); ctx.fill(); ctx.stroke();
        ctx.restore();

        // Jambe Droite
        ctx.save();
        ctx.translate(9, 0);
        ctx.rotate(-legSwing * 0.03);
        ctx.fillStyle = "#37474F"; // Pantalon
        ctx.beginPath(); ctx.roundRect(-5, 0, 10, 42, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#263238"; // Chaussure
        ctx.beginPath(); ctx.roundRect(-5, 36, 14, 10, 3); ctx.fill(); ctx.stroke();
        ctx.restore();

        // 3. TRONC (T-shirt / Chemise dessiné par-dessus les jambes pour masquer le joint)
        if (imgKey === 'lou') {
            // Lou : T-shirt rose à pois jaunes
            ctx.fillStyle = "#F06292";
            ctx.beginPath(); ctx.roundRect(-18, -48, 36, 52, [8, 8, 4, 4]); ctx.fill(); ctx.stroke();
            // Pois jaunes Lou
            ctx.fillStyle = "#FFEB3B";
            const spots = [[-9, -38], [9, -34], [-7, -20], [7, -18], [0, -28]];
            spots.forEach(s => {
                ctx.beginPath(); ctx.arc(s[0], s[1], 3.5, 0, Math.PI * 2); ctx.fill();
            });
        } else if (imgKey === 'teo') {
            // Téo : Veste bleue et t-shirt blanc
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath(); ctx.roundRect(-16, -48, 32, 52, [8, 8, 4, 4]); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#1E88E5";
            ctx.beginPath();
            ctx.roundRect(-18, -48, 9, 52, [8, 0, 0, 4]);
            ctx.roundRect(9, -48, 9, 52, [0, 8, 4, 0]);
            ctx.fill(); ctx.stroke();
        } else if (imgKey === 'fari') {
            // Fari : T-shirt vert-bleu
            ctx.fillStyle = "#4DB6AC";
            ctx.beginPath(); ctx.roundRect(-18, -48, 36, 52, [8, 8, 4, 4]); ctx.fill(); ctx.stroke();
        } else {
            // Éva : T-shirt blanc avec coeur bleu
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath(); ctx.roundRect(-18, -48, 36, 52, [8, 8, 4, 4]); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#29B6F6";
            ctx.font = "16px Arial";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("♥", 0, -26);
        }

        // Col
        ctx.fillStyle = (imgKey === 'fari') ? "#A1887F" : "#FFE0B2";
        ctx.beginPath(); ctx.arc(0, -48, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // 4. BRAS (Parfaitement soudés aux épaules à y=-42)
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 4;

        // Bras Gauche
        ctx.save();
        ctx.translate(-16, -42);
        ctx.rotate(Math.sin(time * 3) * 0.06);
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.roundRect(-4, 0, 8, 25, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = (imgKey === 'fari') ? "#A1887F" : "#FFE0B2";
        ctx.beginPath(); ctx.arc(0, 27, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();

        // Bras Droit (Wave)
        ctx.save();
        ctx.translate(16, -42);
        if (isWaving) {
            const wave = Math.sin(time * 12) * 0.35;
            ctx.rotate(-Math.PI / 1.3 + wave);
        } else {
            ctx.rotate(-Math.sin(time * 3) * 0.06);
        }
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.roundRect(-4, 0, 8, 25, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = (imgKey === 'fari') ? "#A1887F" : "#FFE0B2";
        ctx.beginPath(); ctx.arc(0, 27, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();

        // 5. TÊTE (Soudée au cou à y=-74, avec couches de dessin corrigées)
        ctx.save();
        ctx.translate(0, -74);
        ctx.rotate(Math.sin(time * 3 - 0.4) * 0.02);

        const skinColor = (imgKey === 'fari') ? "#A1887F" : "#FFE0B2";
        ctx.fillStyle = skinColor;

        // Oreilles
        ctx.beginPath(); ctx.arc(-24, 0, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(24, 0, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // Base de la Tête
        ctx.beginPath(); ctx.ellipse(0, 0, 25, 23, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // --- COUCHE 1 : CHEVEUX ARRIÈRE ---
        if (imgKey === 'fari') {
            // Afro de Fari dessinée en arrière-plan pour ne pas masquer les yeux
            ctx.fillStyle = "#3E2723";
            ctx.beginPath();
            ctx.arc(-18, -20, 10, 0, Math.PI * 2); ctx.arc(0, -28, 12, 0, Math.PI * 2); ctx.arc(18, -20, 10, 0, Math.PI * 2);
            ctx.arc(-24, -8, 8, 0, Math.PI * 2); ctx.arc(24, -8, 8, 0, Math.PI * 2);
            ctx.ellipse(0, -10, 26, 20, 0, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
        } else if (imgKey === 'lou') {
            ctx.fillStyle = "#FB8C00";
            // Couette gauche
            ctx.beginPath();
            ctx.moveTo(-22, -6);
            ctx.bezierCurveTo(-34, -4, -32, 16, -22, 22);
            ctx.bezierCurveTo(-16, 16, -16, 2, -22, -6);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            // Couette droite
            ctx.beginPath();
            ctx.moveTo(22, -6);
            ctx.bezierCurveTo(34, -4, 32, 16, 22, 22);
            ctx.bezierCurveTo(16, 16, 16, 2, 22, -6);
            ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (imgKey === 'eva') {
            // Nattes arrière d'Éva
            ctx.lineWidth = 4;
            ctx.fillStyle = "#263238";
            ctx.beginPath(); ctx.moveTo(-23, -2); ctx.bezierCurveTo(-38, -10, -40, 10, -46, 5); ctx.stroke();
            ctx.fillStyle = "#F06292";
            ctx.beginPath(); ctx.arc(-27, -5, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

            ctx.beginPath(); ctx.moveTo(23, -2); ctx.bezierCurveTo(38, -10, 40, 10, 46, 5); ctx.stroke();
            ctx.fillStyle = "#F06292";
            ctx.beginPath(); ctx.arc(27, -5, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.lineWidth = 3.5;
        }

        // --- COUCHE 2 : VISAGE (Yeux, Nez, Bouche) ---
        // Yeux
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath(); ctx.arc(-9, -2, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(9, -2, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#1A1A1A";
        ctx.beginPath(); ctx.arc(-8, -2, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(10, -2, 2.5, 0, Math.PI * 2); ctx.fill();

        // Nez
        ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(2, 2); ctx.lineTo(-1, 3); ctx.stroke();

        // Bouche
        ctx.beginPath(); ctx.arc(0, 7, 5, 0.1, Math.PI - 0.1); ctx.stroke();

        // Joues roses
        ctx.fillStyle = "rgba(244, 143, 177, 0.55)";
        ctx.beginPath(); ctx.arc(-16, 5, 5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(16, 5, 5, 0, Math.PI * 2); ctx.fill();

        // --- COUCHE 3 : CHEVEUX AVANT & ACCESSOIRES ---
        if (imgKey === 'lou') {
            // ---- GIRL : calotte + raie au milieu (style créateur n°4) ----
            ctx.fillStyle = "#FB8C00";
            ctx.beginPath();
            ctx.moveTo(-24, -6);
            ctx.bezierCurveTo(-26, -18, -18, -29, 0, -29);
            ctx.bezierCurveTo(18, -29, 26, -18, 24, -6);
            ctx.bezierCurveTo(14, -8, 8, -14, 0, -14);
            ctx.bezierCurveTo(-8, -14, -14, -8, -24, -6);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            // Raie au milieu
            ctx.beginPath();
            ctx.moveTo(0, -29);
            ctx.lineTo(0, -14);
            ctx.strokeStyle = "rgba(0,0,0,0.2)"; ctx.lineWidth = 2;
            ctx.stroke();
            ctx.strokeStyle = "#1A1A1A"; ctx.lineWidth = 3.5;

            // Barrette bleue de Lou
            ctx.fillStyle = "#29B6F6";
            ctx.beginPath(); ctx.roundRect(8, -22, 12, 6, 2); ctx.fill();
            ctx.save(); ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();

            // Taches de rousseur (dessinées séparément pour éviter la barre orange transversale)
            ctx.fillStyle = "#E65100";
            const freckles = [[-15, 0], [-13, 2], [13, 2], [15, 0]];
            freckles.forEach(pt => {
                ctx.beginPath();
                ctx.arc(pt[0], pt[1], 1.2, 0, Math.PI * 2);
                ctx.fill();
            });
        } else if (imgKey === 'eva') {
            // Frange avant d'Éva
            ctx.fillStyle = "#263238";
            ctx.beginPath();
            ctx.moveTo(-25, -5); ctx.bezierCurveTo(-20, -38, 20, -38, 25, -5);
            ctx.lineTo(0, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (imgKey === 'teo') {
            // Cheveux de Téo (dessinés par dessus la tête)
            ctx.fillStyle = "#6D4C41";
            ctx.beginPath();
            ctx.moveTo(-25, -8);
            ctx.quadraticCurveTo(-15, -34, -5, -28); ctx.quadraticCurveTo(5, -36, 12, -28); ctx.quadraticCurveTo(22, -34, 25, -8);
            ctx.quadraticCurveTo(0, -16, -25, -8); ctx.closePath(); ctx.fill(); ctx.stroke();

            ctx.beginPath(); ctx.moveTo(-24, -8); ctx.lineTo(-24, 4); ctx.lineTo(-18, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(24, -8); ctx.lineTo(24, 4); ctx.lineTo(18, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        }

        // --- COUCHE 4 : LUNETTES (Toujours au premier plan) ---
        if (imgKey === 'fari') {
            ctx.strokeStyle = "#D32F2F"; ctx.lineWidth = 4;
            // Lunette Gauche
            ctx.beginPath(); ctx.arc(-10, -2, 11, 0, Math.PI * 2); ctx.stroke();
            // Lunette Droite
            ctx.beginPath(); ctx.arc(10, -2, 11, 0, Math.PI * 2); ctx.stroke();
            // Pont
            ctx.beginPath(); ctx.moveTo(-2, -2); ctx.lineTo(2, -2); ctx.stroke();
            ctx.strokeStyle = "#1A1A1A"; ctx.lineWidth = 3.5;
        }

        ctx.restore(); // Fin Tête
        ctx.restore(); // Fin Tronc
        ctx.restore(); // Fin Globale
    },

    draw2DRobot(ctx, time, isWaving) {
        // --- TIMINI ROBOT COMPLET (Tous les membres collés au tronc) ---
        const floatY = 0;
        const sway = 0;

        ctx.save();
        ctx.translate(0, floatY);
        ctx.rotate(sway);

        // Contours noirs style BD
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 3.5;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // 1. OMBRE
        ctx.fillStyle = "rgba(0, 0, 0, 0.06)";
        ctx.beginPath();
        ctx.ellipse(0, 110 - floatY, 48, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        // Tout le reste est dessiné dans le repère du tronc
        ctx.save();
        const bounce = Math.sin(time * 3.5) * 4;
        ctx.translate(0, 40 - bounce);

        // 2. JAMBES & PIEDS (Liés sous le torse à y=0)
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 6;
        ctx.fillStyle = "#FFD54F";

        // Jambe Gauche
        ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(-16, 42); ctx.stroke();
        // Pied Gauche
        ctx.beginPath(); ctx.roundRect(-24, 40, 16, 12, 4); ctx.fill(); ctx.stroke();

        // Jambe Droite
        ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(16, 42); ctx.stroke();
        // Pied Droite
        ctx.beginPath(); ctx.roundRect(8, 40, 16, 12, 4); ctx.fill(); ctx.stroke();

        // 3. BUSTE (Masque le joint des jambes)
        ctx.fillStyle = "#81D4FA";
        ctx.beginPath();
        ctx.roundRect(-24, -48, 48, 52, 10);
        ctx.fill(); ctx.stroke();

        // Écran poitrine
        ctx.fillStyle = "#E0F7FA";
        ctx.beginPath();
        ctx.roundRect(-14, -38, 28, 20, 4);
        ctx.fill(); ctx.stroke();

        // Cœur
        ctx.fillStyle = "#E53935";
        ctx.font = "bold 13px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("♥", 0, -28);

        // 4. BRAS (Soudés au torse à y=-36)
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 4.5;

        // Bras Gauche
        ctx.save();
        ctx.translate(-24, -36);
        ctx.rotate(Math.sin(time * 3.5) * 0.1);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-15, 20); ctx.stroke();
        ctx.fillStyle = "#FFD54F";
        ctx.beginPath(); ctx.arc(-15, 20, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();

        // Bras Droit (Wave / Tient le livre)
        ctx.save();
        ctx.translate(24, -36);
        if (isWaving) {
            const wave = Math.sin(time * 12) * 0.4;
            ctx.rotate(-Math.PI / 1.3 + wave);
        } else {
            ctx.rotate(-Math.sin(time * 3.5) * 0.1);
        }
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(15, 20); ctx.stroke();
        ctx.fillStyle = "#FFD54F";
        ctx.beginPath(); ctx.arc(15, 20, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();

        // 5. COU ET TÊTE (Liée au dessus du torse à y=-48)
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(0, -60); ctx.stroke();

        ctx.save();
        ctx.translate(0, -82);
        ctx.rotate(Math.sin(time * 3.5 - 0.4) * 0.03);

        // Tête robotique
        ctx.fillStyle = "#81D4FA";
        ctx.beginPath(); ctx.roundRect(-34, -26, 68, 52, 10);
        ctx.fill(); ctx.stroke();

        // Oreilles/Boulons jaunes
        ctx.fillStyle = "#FFD54F";
        ctx.beginPath();
        ctx.roundRect(-39, -8, 6, 16, 2);
        ctx.roundRect(33, -8, 6, 16, 2);
        ctx.fill(); ctx.stroke();

        // Antenne
        ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(0, -40); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -44, 4, 0, Math.PI * 2); ctx.fillStyle = "#FFD54F"; ctx.fill(); ctx.stroke();

        // Écran blanc
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath(); ctx.roundRect(-26, -20, 52, 40, 6);
        ctx.fill(); ctx.stroke();

        // Yeux ronds
        ctx.fillStyle = "#1A1A1A";
        ctx.beginPath(); ctx.arc(-11, -3, 5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(11, -3, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath(); ctx.arc(-12, -4, 1.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(10, -4, 1.5, 0, Math.PI * 2); ctx.fill();
        // Sourcils et bouche
        ctx.beginPath();
        ctx.arc(-11, -11, 4, Math.PI + 0.3, Math.PI * 2 - 0.3);
        ctx.arc(11, -11, 4, Math.PI + 0.3, Math.PI * 2 - 0.3);
        ctx.arc(0, 5, 5, 0.2, Math.PI - 0.2);
        ctx.stroke();

        // Joues roses
        ctx.fillStyle = "rgba(244, 143, 177, 0.6)";
        ctx.beginPath(); ctx.arc(-18, 5, 4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(18, 5, 4, 0, Math.PI * 2); ctx.fill();

        ctx.restore(); // Fin Tête
        ctx.restore(); // Fin Tronc (Buste)
        ctx.restore(); // Fin Globale
    },
    draw(ctx, time) {
        const timeInScene = (Date.now() - this.sceneStartTime) / 1000;
        const scene = this.scenes[this.currentScene];

        ctx.fillStyle = "#E3F2FD"; // Fond bleu ciel scolaire par défaut
        ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

        ctx.save();

        if (this.currentScene === 0) {
            // --- SCÈNE 1 : Chambre de Téo - Les amis arrivent un par un ---
            Renderer.drawBedroomBackground(timeInScene);

            // Téo est présent dès le début (à droite) et fait coucou au démarrage
            // Deuxième mention de Téo (~11s) : il refait coucou
            const teoWaving = (timeInScene < 2.0) || (timeInScene >= 10.5 && timeInScene < 12.5);
            this.draw2DCharacter(ctx, "teo", "Téo", "#4FC3F7", CONFIG.width / 2 + 280, CONFIG.height / 2 + 240, timeInScene, teoWaving, 1.5);

            // Éva apparaît quand son nom est prononcé (~4.5s) et fait coucou pendant 2s
            if (timeInScene >= 4.5) {
                const evaAlpha = Math.min(1, (timeInScene - 4.5) * 3);
                const evaWaving = (timeInScene >= 4.5 && timeInScene < 6.5);
                ctx.save();
                ctx.globalAlpha = evaAlpha;
                this.draw2DCharacter(ctx, "eva", "Éva", "#F06292", CONFIG.width / 2 - 280, CONFIG.height / 2 + 240, timeInScene, evaWaving, 1.5);
                ctx.restore();
            }

            // Lou apparaît quand son nom est prononcé (~6.5s) et fait coucou pendant 2s
            if (timeInScene >= 6.5) {
                const louAlpha = Math.min(1, (timeInScene - 6.5) * 3);
                const louWaving = (timeInScene >= 6.5 && timeInScene < 8.5);
                ctx.save();
                ctx.globalAlpha = louAlpha;
                this.draw2DCharacter(ctx, "lou", "Lou", "#FFD54F", CONFIG.width / 2 - 110, CONFIG.height / 2 + 290, timeInScene, louWaving, 1.5);
                ctx.restore();
            }

            // Fari apparaît quand son nom est prononcé (~8.5s) et fait coucou pendant 2s
            if (timeInScene >= 8.5) {
                const fariAlpha = Math.min(1, (timeInScene - 8.5) * 3);
                const fariWaving = (timeInScene >= 8.5 && timeInScene < 10.5);
                ctx.save();
                ctx.globalAlpha = fariAlpha;
                this.draw2DCharacter(ctx, "fari", "Fari", "#81C784", CONFIG.width / 2 + 110, CONFIG.height / 2 + 290, timeInScene, fariWaving, 1.5);
                ctx.restore();
            }

        } else if (this.currentScene === 1) {
            // --- SCÈNE 2 : Chambre de Téo - Présentation de Timini (Pas de tornade !) ---
            Renderer.drawBedroomBackground(timeInScene);

            // Tous les enfants sont présents et regardent Timini
            this.draw2DCharacter(ctx, "eva", "Éva", "#F06292", CONFIG.width / 2 - 280, CONFIG.height / 2 + 240, timeInScene, false, 1.5);
            this.draw2DCharacter(ctx, "lou", "Lou", "#FFD54F", CONFIG.width / 2 - 110, CONFIG.height / 2 + 290, timeInScene, false, 1.5);
            this.draw2DCharacter(ctx, "fari", "Fari", "#81C784", CONFIG.width / 2 + 110, CONFIG.height / 2 + 290, timeInScene, false, 1.5);
            this.draw2DCharacter(ctx, "teo", "Téo", "#4FC3F7", CONFIG.width / 2 + 280, CONFIG.height / 2 + 240, timeInScene, false, 1.5);

            // Timini apparaît au centre de la chambre
            const bounce = Math.min(1.0, timeInScene * 3.5); // effet d'apparition rapide
            ctx.save();
            ctx.translate(CONFIG.width / 2, CONFIG.height / 2 + 120);
            ctx.scale(bounce, bounce);
            // Faire coucou
            this.draw2DCharacter(ctx, "timini", "Timini", "#0288D1", 0, -60, timeInScene, true, 1.6);
            ctx.restore();

        } else if (this.currentScene === 2) {
            // --- SCÈNE 3 : L'Atelier - Les inventions s'emballent ---
            Renderer.drawWorkshopBackground(timeInScene);

            const horizonY = CONFIG.height * 0.55;

            // Dessiner la balle magique rebondissante qui s'emballe
            const ballX = CONFIG.width / 2 - 250 + Math.sin(timeInScene * 4.5) * 350;
            const ballY = horizonY + 120 - Math.abs(Math.sin(timeInScene * 6.5)) * 250;
            ctx.save();
            ctx.translate(ballX, ballY);
            // Balle brillante
            const ballGrad = ctx.createRadialGradient(-6, -6, 2, 0, 0, 20);
            ballGrad.addColorStop(0, "#FF8A65");
            ballGrad.addColorStop(1, "#E64A19");
            ctx.fillStyle = ballGrad;
            ctx.strokeStyle = "#1A1A1A"; ctx.lineWidth = 3.5;
            ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            // Étoiles d'étincelles autour de la balle
            ctx.fillStyle = "#FFD54F";
            for (let a = 0; a < Math.PI * 2; a += Math.PI / 2) {
                ctx.beginPath();
                const sx = Math.cos(a + timeInScene * 5) * 32;
                const sy = Math.sin(a + timeInScene * 5) * 32;
                ctx.arc(sx, sy, 3, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();

            // Dessiner les bottes sauteuses magiques qui s'agitent
            const bootY = horizonY + 120 - Math.abs(Math.cos(timeInScene * 7.5)) * 140;
            ctx.save();
            ctx.translate(CONFIG.width / 2 + 250, bootY);
            ctx.scale(2.2, 2.2);
            // Botte Gauche
            ctx.fillStyle = "#FF7043"; ctx.strokeStyle = "#1A1A1A"; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.roundRect(-12, -15, 10, 20, [3, 3, 1, 1]); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.roundRect(-18, 0, 16, 6, 2); ctx.fill(); ctx.stroke();
            // Ressort sous la botte
            ctx.strokeStyle = "#78909C"; ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-7, 6); ctx.lineTo(-12, 10); ctx.lineTo(-3, 13); ctx.lineTo(-7, 16);
            ctx.stroke();

            // Botte Droite
            ctx.fillStyle = "#FF7043";
            ctx.beginPath(); ctx.roundRect(2, -15, 10, 20, [3, 3, 1, 1]); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.roundRect(-4, 0, 16, 6, 2); ctx.fill(); ctx.stroke();
            // Ressort sous la botte
            ctx.beginPath();
            ctx.moveTo(7, 6); ctx.lineTo(2, 10); ctx.lineTo(11, 13); ctx.lineTo(7, 16);
            ctx.stroke();
            ctx.restore();

            // Timini observe les objets qui bougent dans l'atelier
            ctx.save();
            ctx.translate(CONFIG.width / 2 - 20, CONFIG.height / 2 + 60);
            this.draw2DCharacter(ctx, "timini", "Timini", "#0288D1", 0, -60, timeInScene, false, 1.4);
            ctx.restore();

        } else if (this.currentScene === 3) {
            // --- SCÈNE 4 : Titre dessiné avec Timini et les Amis ---
            // Fond dégradé ensoleillé chaleureux
            const screenGrad = ctx.createRadialGradient(CONFIG.width / 2, CONFIG.height / 2, 100, CONFIG.width / 2, CONFIG.height / 2, CONFIG.height * 0.6);
            screenGrad.addColorStop(0, "#FFFDE7");
            screenGrad.addColorStop(1, "#BBDEFB");
            ctx.fillStyle = screenGrad;
            ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

            // Titre "TIMINI" premium et coloré
            ctx.save();
            const titleGrad = ctx.createLinearGradient(0, CONFIG.height / 2 - 400, 0, CONFIG.height / 2 - 200);
            titleGrad.addColorStop(0, "#29B6F6");
            titleGrad.addColorStop(0.5, "#0288D1");
            titleGrad.addColorStop(1, "#01579B");
            ctx.fillStyle = titleGrad;
            ctx.font = "900 130px 'Comic Sans MS', sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            // Petit rebond sur le titre
            const scaleY = 1.0 + Math.abs(Math.sin(timeInScene * 3)) * 0.04;
            ctx.translate(CONFIG.width / 2, CONFIG.height / 2 - 300);
            ctx.scale(1.0, scaleY);
            ctx.fillText("TIMINI", 0, 0);

            // Sous-titre
            ctx.fillStyle = "#FF9800";
            ctx.font = "700 35px 'Comic Sans MS', sans-serif";
            ctx.fillText("Mon compagnon de lecture CP", 0, 100);
            ctx.restore();

            // Timini au centre
            this.draw2DCharacter(ctx, "timini", "Timini", "#0288D1", CONFIG.width / 2, CONFIG.height / 2 + 50, timeInScene, false, 1.6);

            // Ses amis autour de lui au premier plan
            const finalPos = [
                { name: "Éva", imgKey: "eva", color: "#F06292", x: CONFIG.width / 2 - 360, y: CONFIG.height / 2 + 220 },
                { name: "Lou", imgKey: "lou", color: "#FFD54F", x: CONFIG.width / 2 - 140, y: CONFIG.height / 2 + 280 },
                { name: "Fari", imgKey: "fari", color: "#81C784", x: CONFIG.width / 2 + 140, y: CONFIG.height / 2 + 280 },
                { name: "Téo", imgKey: "teo", color: "#4FC3F7", x: CONFIG.width / 2 + 360, y: CONFIG.height / 2 + 220 }
            ];

            finalPos.forEach(p => {
                const isWaving = (Math.floor(timeInScene + p.x) % 5 === 0);
                this.draw2DCharacter(ctx, p.imgKey, p.name, p.color, p.x, p.y, timeInScene, isWaving, 1.5);
            });
        }

        ctx.restore();
    },

    speak(text, voiceOptions) {
        if (!('speechSynthesis' in window)) return;
        try {
            window.speechSynthesis.cancel();

            if (typeof TTS !== 'undefined' && !TTS._voice) {
                TTS.init();
            }

            let spokenText = text;
            const hasFrenchVoice = typeof TTS !== 'undefined' && TTS._voice && TTS._voice.lang.toLowerCase().startsWith('fr');
            if (hasFrenchVoice) {
                spokenText = spokenText.replace(/timini/gi, (match) => {
                    return match[0] === 'T' ? 'Ti-mi-ni' : 'ti-mi-ni';
                });
            } else {
                spokenText = spokenText.replace(/timini/gi, (match) => {
                    return match[0] === 'T' ? 'Tee-mee-nee' : 'tee-mee-nee';
                });
            }

            const u = new SpeechSynthesisUtterance(spokenText);
            u.lang = 'fr-FR';
            u.pitch = (voiceOptions && voiceOptions.pitch !== undefined) ? voiceOptions.pitch : 1.25;
            u.rate = (voiceOptions && voiceOptions.rate !== undefined) ? voiceOptions.rate : 0.9;
            u.volume = 1;
            if (typeof TTS !== 'undefined' && TTS._voice) {
                u.voice = TTS._voice;
            }
            window.speechSynthesis.speak(u);
        } catch (e) {
            console.error("TTS erreur:", e);
        }
    }
};

// --- MOTEUR (ENGINE) ---
const Engine = {
    camera: { x: 0, y: 0 },
    player: {
        gridX: 0, gridY: 0,
        x: 0, y: 0,
        dir: 'front',
        isMoving: false,
        scale: 0.5,
        gender: 'boy',
        hairStyle: 0,
        eyeStyle: 0,
        accessory: 0, // 0: None, 1: Bow, 2: Sparkle, 3: Tiara
        costume: 'tshirt', // 'tshirt', 'stripes', 'hoodie', 'jacket'
        colors: {
            hair: "#FFD54F",
            skin: "#FFE0B2",
            cloth: "#1E88E5",
            pants: "#1565C0",
            shoes: "#3E2723"
        },
        xp: 0,
        level: 1
    },


    async init() {
        console.log("Initialisation du moteur...");
        try { ProgressionManager.init(); } catch (e) { console.error("Error initializing ProgressionManager:", e); }
        try { STT.init(); } catch (e) { console.error("Error initializing STT:", e); }
        try { TTS.init(); } catch (e) { console.error("Error initializing TTS:", e); }
        try { if (window.DebugMenu) window.DebugMenu.init(); } catch (e) { console.error("Error initializing DebugMenu:", e); }

        // S'assurer que seul le menu principal est visible au départ
        if (State.mode === 'MENU') {
            uiElements.charEditorUI.classList.add('hidden');
            uiElements.battleUI.classList.add('hidden');
        }

        Engine.startLoop();

        try {
            await Engine.loadAssets();
            await Engine.loadJSONs();
            console.log("Moteur prêt !");
        } catch (e) {
            console.error("Échec de l'initialisation :", e);
            State.error = e.message;
        }
    },

    async loadAssets() {
        const loadImg = (src) => new Promise((resolve) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => {
                console.warn(`[Asset Loader] Image facultative manquante : ${src}`);
                resolve(null);
            };
            img.src = src;
        });

        const [tileset, worldmap, i_plaine, i_marche, i_trone, i_malgrafus, i_triste, i_mage, timini_img, eva_img, lou_img, fari_img, teo_img] = await Promise.all([
            loadImg(CONFIG.assets.tileset),
            loadImg(CONFIG.assets.worldmap),
            loadImg('assets/intro_plaine.png'),
            loadImg('assets/intro_marche.png'),
            loadImg('assets/intro_trone.png'),
            loadImg('assets/intro_malgrafus.png'),
            loadImg('assets/intro_triste.png'),
            loadImg('assets/intro_mage.png'),
            loadImg('assets/timini.png'),
            loadImg('assets/eva.png'),
            loadImg('assets/lou.png'),
            loadImg('assets/fari.png'),
            loadImg('assets/teo.png')
        ]);

        Data.images.tileset = tileset;
        Data.images.worldmap = worldmap;
        Data.images.intro_plaine = i_plaine;
        Data.images.intro_marche = i_marche;
        Data.images.intro_trone = i_trone;
        Data.images.intro_malgrafus = i_malgrafus;
        Data.images.intro_triste = i_triste;
        Data.images.intro_mage = i_mage;
        Data.images.timini = timini_img;
        Data.images.eva = eva_img;
        Data.images.lou = lou_img;
        Data.images.fari = fari_img;
        Data.images.teo = teo_img;
    },

    async loadJSONs() {
        try {
            const cacheBust = '?v=' + Date.now();
            const resQ = await fetch('question_data.json' + cacheBust);
            if (resQ.ok) Data.questions = await resQ.json();

            State.isReady = true;
            console.log("Données chargées !");
        } catch (e) {
            console.error("Erreur de chargement JSON", e);
        }
    },

    startLoop() {
        let lastTime = performance.now();
        const loop = (timestamp) => {
            try {
                const dt = Math.min((timestamp - lastTime) / 1000, 0.1); // Plafonné à 100ms
                lastTime = timestamp;
                Engine.update(dt);
                Engine.draw();
            } catch (err) {
                console.error("[MisQuest Loop Error]:", err);
                State.error = err.message + "\n" + err.stack;
                try {
                    mainCtx.fillStyle = "black";
                    mainCtx.fillRect(0, 0, canvas.width, canvas.height);
                    mainCtx.fillStyle = "red";
                    mainCtx.font = "14px monospace";
                    const lines = (err.stack || err.message || String(err)).split("\n");
                    let y = 30;
                    lines.forEach(l => {
                        mainCtx.fillText(l, 10, y);
                        y += 18;
                    });
                } catch (e) { }
            }
            requestAnimationFrame(loop);
        };
        requestAnimationFrame((t) => {
            lastTime = t;
            requestAnimationFrame(loop);
        });
    },

    async update(dt) {
        if (!State.isReady) return;

        // Gérer la visibilité du bouton debug explore
        if (uiElements.debugExploreBtn) {
            const shouldShow = State.mode === 'MENU' && uiElements.mainMenu.classList.contains('hidden');
            if (shouldShow) {
                uiElements.debugExploreBtn.classList.remove('hidden');
            } else {
                uiElements.debugExploreBtn.classList.add('hidden');
            }
        }

        if (State.mode === 'INTRO') {
            CinematicManager.update();
        } else if (State.mode === 'AWAKENING') {
            const time = (Date.now() - State.startTime) / 1000;
            if (time > 6) {
                State.mode = 'CHAR_EDITOR';
                uiElements.charEditorUI.classList.remove('hidden');
                UIManager.hideDialogue();
                if (!window.editorInitialized) {
                    initCharacterEditor();
                    window.editorInitialized = true;
                }
            }
        } else if (State.mode === 'EXERCISE') {
            BattleManager.update();
        }
    },

    draw() {
        const time = (Date.now() - State.startTime) / 1000;

        const grad = ctx.createLinearGradient(0, 0, 0, CONFIG.height);
        grad.addColorStop(0, '#02020a'); grad.addColorStop(1, '#101030');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

        ctx.save();
        if (State.mode === 'MENU' || State.mode === 'CONTINENT' || State.mode === 'MAIN_MENU') {
            // Ne dessiner la map que si le menu principal HTML est masqué
            if (uiElements.mainMenu.classList.contains('hidden')) {
                Renderer.drawHierarchicalMenu(time);
            } else {
                Renderer.drawClassroomBackground(time);
            }
        } else if (State.mode === 'INTRO') {
            Renderer.drawIntro(time);
        } else if (State.mode === 'AWAKENING') {
            Renderer.drawAwakening(time);
        } else if (State.mode === 'CHAR_EDITOR') {
            Renderer.drawCharEditor(time);
        } else if (State.mode === 'PROFILE') {
            Renderer.drawProfile(time);
        } else if (State.mode === 'EXERCISE') {
            Renderer.drawBattle(time);
        }
        ctx.restore();
        // Retrait du gradient radial (vignette) rétro pour un look moderne et épuré


        if (State.error) {
            ctx.fillStyle = "red";
            ctx.font = "20px 'Comic Sans MS'";
            ctx.fillText("Erreur: " + State.error, 20, CONFIG.height - 20);
        }

        // --- COPIE DU BUFFER HD SUR L'ÉCRAN PHYSIQUE ---
        mainCtx.imageSmoothingEnabled = true;
        mainCtx.imageSmoothingQuality = 'high';
        retroCtx.imageSmoothingEnabled = true;
        retroCtx.imageSmoothingQuality = 'high';
        mainCtx.clearRect(0, 0, canvas.width, canvas.height);
        mainCtx.drawImage(retroCanvas, 0, 0, canvas.width, canvas.height);
    }
};

// --- OUTILS DIDACTIQUES & FILTRAGES ---

// Outil pour exclure les doublons trop proches (rat et souris) dans les distracteurs
const filterDistractors = (targetWord, distractorsArray, limit = 3) => {
    let filtered = distractorsArray;
    const isRatOrSouris = (w) => w.toLowerCase().includes("rat") || w.toLowerCase().includes("souris");
    if (isRatOrSouris(targetWord)) {
        const forbiddenWord = targetWord.toLowerCase().includes("rat") ? "souris" : "rat";
        filtered = filtered.filter(item => !item.mot.toLowerCase().includes(forbiddenWord));
    }
    let result = [];
    let hasRat = targetWord.toLowerCase().includes("rat");
    let hasSouris = targetWord.toLowerCase().includes("souris");
    for (let item of filtered.sort(() => Math.random() - 0.5)) {
        if (result.length >= limit) break;
        const currentMot = item.mot.toLowerCase();
        if (currentMot.includes("rat")) {
            if (hasSouris || hasRat) continue;
            hasRat = true;
        }
        if (currentMot.includes("souris")) {
            if (hasRat || hasSouris) continue;
            hasSouris = true;
        }
        result.push(item);
    }
    return result;
};

// Outil pour exclure les doublons rat/souris dans les paires à associer (matching)
const filterTargetItems = (items) => {
    const hasRat = items.some(item => item.mot.toLowerCase().includes("rat"));
    const hasSouris = items.some(item => item.mot.toLowerCase().includes("souris"));
    if (hasRat && hasSouris) {
        return items.filter(item => !item.mot.toLowerCase().includes("souris"));
    }
    return items;
};

// Double clic didactique : premier clic pour sélectionner et écouter, deuxième pour valider
const makeOptionSelectable = (btn, speakText, onValidate) => {
    btn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (btn.classList.contains('selected')) {
            onValidate();
        } else {
            const parent = btn.parentNode;
            if (parent) {
                parent.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
            }
            btn.classList.add('selected');
            if (speakText && typeof TTS !== 'undefined') {
                TTS.speak(speakText);
            }
        }
    };
};

// --- GESTIONNAIRE DE COMBAT (BATTLE MANAGER) ---
const BattleManager = {
    currentEnemy: null,
    questionsSequence: [],
    currentQuestionIndex: 0,
    playerHP: 3,
    maxPlayerHP: 3,
    enemyHP: 1,
    maxEnemyHP: 1,
    isAnimating: false,
    activeSon: null,

    // Thèmes par défaut pour les sons (Sprites thématiques Dragon Quest)
    soundThemes: {
        "a": "araignée", "i": "fourmi", "l": "lion", "u": "lune", "r": "renard",
        "é": "éléphant", "f": "fleur", "v": "vache", "o": "oiseau", "t": "étoile",
        "d": "dinosaure", "ou": "loup", "p": "poule", "b": "bébé", "m": "mouton",
        "n": "nuage", "ch": "chat", "s": "souris", "z": "zèbre", "en": "enfant", "c": "cactus",
        "in": "lapin", "on": "cochon", "oi": "poisson", "ui": "pluie", "g": "girafe",
        "eu": "fleur", "gn": "araignée", "ph": "dauphin", "x": "taxi", "ien": "chien",
        "ion": "lion", "ieu": "vieux", "ian": "viande",
        "br_bl": "loup", "an_en": "enfant", "in_un": "lapin", "c_ç": "cactus",
        "qu_k": "oiseau", "oi_oin": "poisson", "eu_oeu": "fleur", "au_eau": "pluie",
        "g_gn": "girafe", "è_ê": "zèbre", "er_ez": "boulanger", "ien_ion": "chien",
        "tion": "étoile", "y": "yo-yo", "ill_ail": "papillon", "h_w": "oiseau"
    },

    getAdaptiveLimits(period, week) {
        const targetSkills = ["lect_combinatoire", "lang_phrase", "lect_phono", "lect_comprehension", "oral_voix_haute"];
        let totalCorrect = 0;
        let totalAttempts = 0;

        if (State.evaluationGrades) {
            targetSkills.forEach(skillId => {
                const grade = State.evaluationGrades[skillId];
                if (grade && grade.total > 0) {
                    totalCorrect += grade.correct;
                    totalAttempts += grade.total;
                }
            });
        }

        const successRate = totalAttempts > 0 ? (totalCorrect / totalAttempts) : null;

        let studentLevel = 'normal';
        if (totalAttempts >= 4) {
            if (successRate > 0.85) {
                studentLevel = 'advanced';
            } else if (successRate < 0.60) {
                studentLevel = 'remedial';
            }
        }

        let wordLimit = 2;
        let phraseLimit = 1;

        if (period === 1) {
            if (week <= 2) {
                wordLimit = 1;
                phraseLimit = 1;
            } else {
                wordLimit = 2;
                phraseLimit = 1;
            }
        } else if (period === 2) {
            wordLimit = 2;
            phraseLimit = 1;
        } else if (period <= 4) {
            wordLimit = 3;
            phraseLimit = 2;
        } else {
            wordLimit = 3;
            phraseLimit = 3;
        }

        if (studentLevel === 'advanced') {
            wordLimit += 1;
            phraseLimit += 1;
        } else if (studentLevel === 'remedial') {
            wordLimit = Math.max(1, wordLimit - 1);
            phraseLimit = Math.max(0, phraseLimit - 1);
        }

        return { wordLimit, phraseLimit, studentLevel };
    },


    startBattle(enemy, isEvaluation = true) {
        try {
            State.mode = 'EXERCISE';
            uiElements.backBtn.classList.add('hidden');
            this.currentEnemy = { ...enemy };
            this.isEvaluationMode = isEvaluation;
            this.isGlobalEvaluation = enemy.isGlobalEvaluation || false;

            const targetSons = enemy.son ? [enemy.son] : (State.selectedPeriod ? [State.selectedPeriod.id] : null);
            this.activeSon = targetSons ? targetSons[0] : null;

            // Timini accompagne le joueur pendant l'exercice (modèle 2D complet sur le canvas)
            this.currentEnemy.spriteImg = 'assets/timini.png';
            uiElements.enemySpriteImg.classList.add('hidden');

            const difficulty = enemy.level || 1;
            this.maxEnemyHP = enemy.hp || 4;
            this.enemyHP = this.maxEnemyHP;
            this.playerHP = 3;
            this.maxPlayerHP = 3;

            if (this.isEvaluationMode) {
                if (uiElements.playerHpContainer) uiElements.playerHpContainer.classList.add('hidden');
                if (uiElements.playerHeartsContainer) uiElements.playerHeartsContainer.classList.remove('hidden');
            } else {
                if (uiElements.playerHpContainer) uiElements.playerHpContainer.classList.add('hidden');
                if (uiElements.playerHeartsContainer) uiElements.playerHeartsContainer.classList.add('hidden');
            }

            let possibleQuestions = Data.questions;
            if (targetSons) {
                const targetSonsLower = targetSons.map(s => s.toLowerCase());
                const currentPeriod = State.selectedPeriod ? State.selectedPeriod.periode : (enemy.periode || 1);
                possibleQuestions = possibleQuestions.filter(q =>
                    q.son &&
                    targetSonsLower.includes(q.son.toLowerCase()) &&
                    q.periode <= currentPeriod
                );
            }

            const sonCible = this.activeSon;
            const isRevision = enemy.isRevision || false;

            if (this.isGlobalEvaluation) {
                // Évaluation globale : mix d'exercices des 4 derniers sons
                this.maxEnemyHP = enemy.hp || 6;
                this.enemyHP = this.maxEnemyHP;
                const last4Sounds = State.masteredSounds.slice(-4);

                possibleQuestions = Data.questions.filter(q => q.son && last4Sounds.includes(q.son.toLowerCase()));
                this.questionsSequence = possibleQuestions.sort(() => Math.random() - 0.5).slice(0, this.maxEnemyHP);
            } else if (isRevision) {
                this.maxEnemyHP = enemy.hp || 10;
                this.enemyHP = this.maxEnemyHP;

                const periodId = State.selectedPeriod ? State.selectedPeriod.periode : (enemy.periode || 1);
                const allKnownSounds = ["a", "i", "l", "u", "r", "é", "f", "v", "o", "t", "d", "ou", "p", "b", "e", "br_bl", "m", "n", "j", "ch", "s", "z", "an_en", "in_un", "c_ç", "qu_k", "oi_oin", "eu_oeu", "au_eau", "g_gn", "è_ê", "er_ez", "ph", "x", "ien_ion", "tion", "y", "ill_ail", "h_w"];
                possibleQuestions = Data.questions.filter(q => q.periode <= periodId);
                this.questionsSequence = possibleQuestions.sort(() => Math.random() - 0.5).slice(0, this.maxEnemyHP);
                this.addTrialSteps(allKnownSounds);
                this.activeSon = null;
            } else if (sonCible) {
                // Séquence pédagogique progressive — ordre strict selon la programmation CP
                this.questionsSequence = [];

                const sonIndex = ProgressionManager.ORDER.indexOf(sonCible.toLowerCase());
                const week = sonIndex >= 0 ? Math.floor(sonIndex / 2) + 1 : 1;
                const period = State.selectedPeriod ? State.selectedPeriod.periode : 1;

                // 1. Remédiation : reprendre un son non maîtrisé précédent
                const unmastered = ProgressionManager.ORDER.slice(0, sonIndex).filter(s => !State.masteredSounds.includes(s));
                if (unmastered.length > 0) {
                    const remSound = unmastered[Math.floor(Math.random() * unmastered.length)];
                    const remQ = Data.questions.find(q => q.son === remSound);
                    if (remQ) {
                        this.questionsSequence.push({ ...remQ, isDiscovery: false, isRetry: true });
                    }
                }

                // 2. Phase d'introduction (Découverte du son)
                this.questionsSequence.push({
                    type_exercice: "reconnaissance_lettre",
                    lettre: sonCible.length === 1 ? sonCible : sonCible[0],
                    isDiscovery: true
                });

                // Priorité au Décodage : Ajouter un logatome en phase découverte dès la semaine 2
                const dicoLogo = possibleQuestions.find(q => q.son === sonCible && q.type_exercice === 'lecture_logatome');
                if (dicoLogo) {
                    this.questionsSequence.push({ ...dicoLogo, isDiscovery: true });
                } else if (week >= 2) {
                    const comb = this.getCombinatorialSyllables(sonCible);
                    const generatedLogo = comb.options[comb.correctIdx];
                    this.questionsSequence.push({
                        type_exercice: "lecture_logatome",
                        son: sonCible,
                        mot: generatedLogo,
                        isDiscovery: true,
                        lore: "Découvre et lis ce mot."
                    });
                }

                // === SÉQUENCE PROGRESSIVE CUMULATIVE (ORDRE PÉDAGOGIQUE STRICT) ===

                // Phase A — Lecture de sons (Semaine 1+) : écoute et identification
                const qSons = possibleQuestions.filter(q => q.son === sonCible &&
                    (q.type_exercice === 'vrai_faux_sonore' || q.type_exercice === 'chasse_aux_lettres'));
                qSons.sort(() => Math.random() - 0.5).slice(0, 2).forEach(q => this.questionsSequence.push(q));

                // Phase B — Identification visuelle (Semaine 1+) : imagier
                const qImages = possibleQuestions.filter(q => q.son === sonCible && q.type_exercice === 'imagier_images');
                if (qImages.length > 0) {
                    this.questionsSequence.push(qImages[Math.floor(Math.random() * qImages.length)]);
                }

                // Phase C — Lecture de syllabes + Tracé (Semaine 2+)
                if (week >= 2) {
                    const qSyls = possibleQuestions.filter(q => q.son === sonCible && q.type_exercice === 'discrimination_syllabique');
                    qSyls.sort(() => Math.random() - 0.5).slice(0, 2).forEach(q => this.questionsSequence.push(q));
                    // Tracé de lettre (bâton puis cursive)
                    if (sonCible.length === 1) {
                        this.questionsSequence.push({ type_exercice: "trace_lettre", lettre: sonCible.toUpperCase(), style: 'baton', instruction: `Trace [${sonCible}] en bâton` });
                        this.questionsSequence.push({ type_exercice: "trace_lettre", lettre: sonCible.toLowerCase(), style: 'main', instruction: `Trace [${sonCible}] en attaché` });
                    }
                }

                // Appeler l'algorithme adaptatif personnalisé
                const adaptive = this.getAdaptiveLimits(period, week);

                // Phase D — Lecture de mots (Semaine 3+)
                if (week >= 3 && adaptive.wordLimit > 0) {
                    const qWords = possibleQuestions.filter(q => q.son === sonCible &&
                        (q.type_exercice === 'completion_mot' || q.type_exercice === 'lecture_vocale' || q.type_exercice === 'anagramme' || q.type_exercice === 'lecture_mot' || q.type_exercice === 'lecture_logatome'));

                    qWords.sort(() => Math.random() - 0.5).slice(0, adaptive.wordLimit).forEach(q => this.questionsSequence.push(q));
                }

                // Phase E — Courtes phrases, fluence et compréhension (Période 2+ ou fin de Période 1)
                const isFinPeriode1 = period === 1 && week > 2;
                if (period >= 2 || (isFinPeriode1 && adaptive.phraseLimit > 0)) {
                    let qPhrases = possibleQuestions.filter(q => q.son === sonCible &&
                        (q.type_exercice === 'lecture_phrase' || q.type_exercice === 'completion_phrase' || q.type_exercice === 'fluence_chrono' || q.type_exercice === 'lecture_comprehension'));

                    if (isFinPeriode1) {
                        // Fin de Période 1 : Uniquement des phrases courtes de 4-5 mots maximum
                        qPhrases = qPhrases.filter(q => {
                            if (q.type_exercice === 'lecture_phrase' && q.phrase) {
                                const wordCount = q.phrase.split(/\s+/).length;
                                return wordCount <= 5;
                            }
                            return false;
                        });

                        // Générateur à la volée de phrases très courtes de secours si aucune n'est présente dans les données
                        if (qPhrases.length === 0) {
                            const phrasesDico = {
                                "r": "Le renard court.",
                                "é": "Le héros a une épée.",
                                "f": "La fée rit.",
                                "v": "Le vélo roule.",
                                "o": "Le robot est joli.",
                                "t": "La tortue marche."
                            };
                            if (phrasesDico[sonCible.toLowerCase()]) {
                                qPhrases.push({
                                    id: `gen_p1_phrase_${sonCible}`,
                                    type_exercice: "lecture_phrase",
                                    son: sonCible,
                                    phrase: phrasesDico[sonCible.toLowerCase()],
                                    lore: "Lis cette phrase très courte !"
                                });
                            }
                        }
                    }

                    qPhrases.sort(() => Math.random() - 0.5).slice(0, adaptive.phraseLimit).forEach(q => this.questionsSequence.push(q));

                    // Étude de la langue (grammaire) : Uniquement à partir de la période 2
                    if (period >= 2) {
                        const qGram = possibleQuestions.filter(q => q.son === sonCible &&
                            (q.type_exercice === 'grammaire' || q.type_exercice === 'identification_sujet_verbe' || q.type_exercice === 'identification_grammaire'));
                        qGram.sort(() => Math.random() - 0.5).slice(0, 1).forEach(q => this.questionsSequence.push(q));
                    }
                }

                // 5. Épreuve finale (combat boss)
                this.addTrialSteps(sonCible);
            } else {
                // Périodes suivantes
                for (let i = 0; i < this.maxEnemyHP; i++) {
                    const q = possibleQuestions[Math.floor(Math.random() * possibleQuestions.length)];
                    if (q) this.questionsSequence.push(q);
                }
            }
        } catch (error) {
            console.error("Erreur fatale lors du lancement du combat :", error);
            this.questionsSequence = [{ type_exercice: "info", text: "Oups ! Problème technique... On continue !", isDiscovery: true }];
        }

        const nonDiscoveryCount = this.questionsSequence.filter(q => !q.isDiscovery).length;
        this.maxEnemyHP = nonDiscoveryCount > 0 ? nonDiscoveryCount : 1;
        this.enemyHP = this.maxEnemyHP;

        this.currentQuestionIndex = 0;
        uiElements.enemyName.innerText = enemy.name || "Leçon";
        this.updateHPBars();
        uiElements.battleUI.classList.remove('hidden');
        this.loadQuestion();
    },

    addTrialSteps(sonInput) {
        // sonInput peut être un string ou un array (pour la révision)
        const isRevision = Array.isArray(sonInput);
        const getSon = () => isRevision ? sonInput[Math.floor(Math.random() * sonInput.length)] : sonInput;

        // 1. Audition pure

        const son1 = getSon();
        const sonData1 = ImageDictionary[son1] || [];
        const motCible1 = sonData1.length > 0 ? sonData1[Math.floor(Math.random() * sonData1.length)].mot : son1;
        this.questionsSequence.push({ type_exercice: "vrai_faux_sonore", son: son1, mot: motCible1, isCorrect: true, isTrial: true });

        // 2. Discrimination Syllabique
        const son2 = getSon();
        const combined = this.getCombinatorialSyllables(son2);
        this.questionsSequence.push({
            type_exercice: "discrimination_syllabique",
            son: son2,
            syllabes: combined.options,
            correct_idx: combined.correctIdx,
            isTrial: true
        });

        // 3. Identification visuelle
        const son3 = getSon();
        const imgBank3 = ImageDictionary[son3] || [];
        const otherSounds = Object.keys(ImageDictionary).filter(s => s !== son3);
        const otherImgs = otherSounds.flatMap(s => ImageDictionary[s]).filter(i => i && i.mot && !i.mot.includes(son3));

        if (imgBank3.length > 0) {
            const cibleItem = imgBank3[Math.floor(Math.random() * imgBank3.length)];
            const filteredDists = filterDistractors(cibleItem.mot, otherImgs, 3);
            this.questionsSequence.push({
                type_exercice: "imagier_images",
                son: son3,
                cible: cibleItem,
                distracteurs: filteredDists,
                isTrial: true
            });
        }

        // 4. Écriture (Bâton)
        const son4 = getSon();
        if (son4.length === 1) {
            this.questionsSequence.push({
                type_exercice: "trace_lettre",
                lettre: son4.toUpperCase(),
                style: 'baton',
                instruction: `Trace [${son4}] en bâton`,
                isTrial: true
            });
        }

        // 5. Écriture (Main)
        const son5 = getSon();
        this.questionsSequence.push({
            type_exercice: "trace_lettre",
            lettre: son5.toLowerCase(),
            style: 'main',
            instruction: `Trace [${son5}] en attaché`,
            isTrial: true
        });

        // 6. Complétion de mot
        const son6 = getSon();
        const sonData6 = ImageDictionary[son6] || [];
        if (sonData6.length > 0) {
            const item = sonData6[Math.floor(Math.random() * sonData6.length)];
            const mot = item.mot;
            const motIncomplet = mot.replace(new RegExp(son6, 'i'), '_');
            const distractors = ["o", "a", "i"].filter(d => d.toLowerCase() !== son6.toLowerCase());
            const finalOptions = [son6, ...distractors.sort(() => Math.random() - 0.5).slice(0, 2)].sort(() => Math.random() - 0.5);

            this.questionsSequence.push({
                type_exercice: "completion_mot",
                mot_incomplet: motIncomplet,
                options: finalOptions,
                correct: son6,
                isTrial: true
            });
        }

        // 7. Recomposition (Anagramme) - Ajouté à partir de 'r' ou en révision
        const sonIdx = ProgressionManager.ORDER.indexOf(sonInput[0] || sonInput);
        if (sonIdx >= 4 || isRevision) {
            const son7 = getSon();
            const sonData7 = ImageDictionary[son7] || [];
            if (sonData7.length > 0) {
                const item = sonData7[Math.floor(Math.random() * sonData7.length)];
                const mot = item.mot;
                // On s'assure que le mot fait au moins 3 lettres pour être un anagramme intéressant
                if (mot.length >= 3) {
                    this.questionsSequence.push({
                        type_exercice: "anagramme",
                        lettres: mot.split('').sort(() => Math.random() - 0.5).join(''),
                        correct: mot,
                        isTrial: true
                    });
                }
            }

        }

        // 8. Le Coup Final (Lecture ou Phrase)
        const son8 = getSon();
        const sonData8 = ImageDictionary[son8] || [];
        const motFinal = sonData8.length > 0 ? sonData8[Math.floor(Math.random() * sonData8.length)].mot : son8;

        // Si on est après 'é', on peut avoir une phrase
        if (sonIdx >= 5 && Math.random() > 0.5) {
            const phrases = {
                "é": "Le héros a une épée.",
                "f": "La fée est dans la forêt.",
                "v": "Le vélo de Victor va vite.",
                "r": "Le renard court dans la rue.",
                "l": "Le lapin lit un livre."
            };
            if (phrases[son8]) {
                this.questionsSequence.push({ type_exercice: "lecture_phrase", phrase: phrases[son8], isTrial: true });
            } else {
                this.questionsSequence.push({ type_exercice: "lecture_mot", mot: motFinal, isTrial: true });
            }
        } else {
            this.questionsSequence.push({ type_exercice: "lecture_mot", mot: motFinal, isTrial: true });
        }
    },


    getCombinatorialSyllables(son) {
        const vowels = ['a', 'i', 'u', 'o', 'é', 'ou'];
        const consonants = ['l', 'r', 'f', 'v', 't', 'd', 'm', 'n', 'p', 'b', 'ch', 's', 'z'];

        if (vowels.includes(son)) {
            const c = consonants[Math.floor(Math.random() * consonants.length)];
            const correct = c + son;
            const distractors = vowels.filter(v => v !== son).sort(() => Math.random() - 0.5).slice(0, 3).map(v => c + v);
            const options = [correct, ...distractors].sort(() => Math.random() - 0.5);
            return { options, correctIdx: options.indexOf(correct) };
        } else {
            const v = vowels[Math.floor(Math.random() * vowels.length)];
            const correct = son + v;
            const distractors = consonants.filter(c => c !== son).sort(() => Math.random() - 0.5).slice(0, 3).map(c => c + v);
            const options = [correct, ...distractors].sort(() => Math.random() - 0.5);
            return { options, correctIdx: options.indexOf(correct) };
        }
    },

    loadQuestion() {
        if (this.currentQuestionIndex >= this.questionsSequence.length) {
            this.winBattle();
            return;
        }

        const q = this.questionsSequence[this.currentQuestionIndex];

        // Mise à jour du bandeau de titre selon la phase
        uiElements.enemyName.innerText = q.isDiscovery ? "Découverte" : (q.isRetry ? "Révision" : "Entraînement");

        // INCORPORATION DU LORE (Sens du combat)
        if (q.lore && !q.loreShown) {
            UIManager.showDialogue("Malgrafus : " + q.lore);
            q.loreShown = true;
        } else if (!q.lore) {
            UIManager.hideDialogue();
        }

        // --- DISCOVERY IMAGIER ---
        if (q.type_exercice === "discovery_imagier") {
            const instr = window.getGameInstruction("discovery_imagier", { son: q.son });
            uiElements.exerciseQuestion.innerText = instr.text;
            TTS.speak(instr.speech);

            let motsBox = '';
            let motsOutils = [];
            for (let continent of CONTINENTS) {
                let period = continent.periods.find(p => p.id === q.son);
                if (period && period.motsOutils && period.motsOutils.length > 0) {
                    motsOutils = period.motsOutils;
                    break;
                }
            }
            if (motsOutils.length > 0) {
                window.speakWord = (w) => {
                    if (typeof TTS !== 'undefined' && TTS.speak) {
                        TTS.speak(w);
                    }
                };
                motsBox = `
                    <div class="mots-outils-container" style="grid-column: 1 / span 2; background: rgba(255, 213, 79, 0.08); border: 2px dashed #FFD54F; padding: 10px; border-radius: 8px; margin-bottom: 12px; text-align: center; width: 100%; box-sizing: border-box;">
                        <span style="font-size: 11px; font-weight: bold; color: #FFD54F; text-transform: uppercase; letter-spacing: 1px; display: block; margin-bottom: 6px;">✨ Mots-Outils de la semaine :</span>
                        <div style="display: flex; justify-content: center; gap: 15px; flex-wrap: wrap;">
                            ${motsOutils.map(w => `<span class="mots-outils-item" style="font-family: 'Kalam', cursive; font-size: 20px; color: #FFF; background: rgba(255,255,255,0.1); padding: 2px 10px; border-radius: 4px; cursor: pointer; border: 1px solid rgba(255,255,255,0.2); transition: all 0.2s;" onmouseover="this.style.background='rgba(255,255,255,0.2)'" onmouseout="this.style.background='rgba(255,255,255,0.1)'" onclick="event.stopPropagation(); window.speakWord('${w.replace(/'/g, "\\\'")}')">${w}</span>`).join('')}
                        </div>
                    </div>
                `;
            }

            uiElements.exerciseOptions.innerHTML = `
                ${motsBox}
                <div id="discovery-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding: 5px; width: 100%;"></div>
                <button id="btn-next-discovery" class="option-btn" style="background: linear-gradient(180deg, #4FC3F7, #0288D1); min-width: 180px; height: 50px; margin-top: 10px;">C'est parti !</button>
            `;
            const grid = document.getElementById('discovery-grid');
            q.items.forEach(item => {
                const btn = document.createElement('button');
                btn.className = 'option-btn glass-ui';
                btn.style.height = '90px';
                btn.style.padding = '5px';
                btn.style.display = 'flex';
                btn.style.alignItems = 'center';
                btn.style.justifyContent = 'center';
                btn.style.overflow = 'hidden';
                btn.style.width = '100%';

                if (item.img) {
                    const img = document.createElement('img');
                    img.src = item.img;
                    img.style.maxHeight = '75px';
                    img.style.maxWidth = '90%';
                    img.style.objectFit = 'contain';
                    img.style.pointerEvents = 'none';
                    btn.appendChild(img);
                } else {
                    const em = document.createElement('span');
                    em.innerText = item.emoji;
                    em.style.fontSize = '40px';
                    btn.appendChild(em);
                }

                btn.onclick = () => {
                    btn.style.transform = "scale(1.05)";
                    setTimeout(() => btn.style.transform = "scale(1)", 150);
                    TTS.speak(item.mot);
                };
                grid.appendChild(btn);
            });

            document.getElementById('btn-next-discovery').onclick = (e) => {
                this.handleAnswer(true, e.target);
            };

            // --- IMAGIER 4 IMAGES (EXERCICE) ---
        } else if (q.type_exercice === "imagier_images") {
            const instr = window.getGameInstruction("imagier_images", { son: q.son });
            uiElements.exerciseQuestion.innerText = instr.text;
            TTS.speak(instr.speech);

            const allItems = [q.cible, ...q.distracteurs].sort(() => Math.random() - 0.5);
            uiElements.exerciseOptions.innerHTML = '<div id="img-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; width: 100%; justify-items: center; padding: 0 10px;"></div>';
            const grid = document.getElementById('img-grid');
            allItems.forEach(item => {
                const btn = document.createElement('button');
                btn.className = 'option-btn glass-ui';
                btn.style.width = '100%';
                btn.style.height = '140px';
                btn.style.padding = '10px';
                btn.style.display = 'flex';
                btn.style.alignItems = 'center';
                btn.style.justifyContent = 'center';
                btn.style.overflow = 'hidden';

                if (item.img) {
                    const img = document.createElement('img');
                    img.src = item.img;
                    img.style.maxHeight = '110px';
                    img.style.maxWidth = '90%';
                    img.style.objectFit = 'contain';
                    btn.appendChild(img);
                } else {
                    btn.innerText = item.emoji;
                    btn.style.fontSize = '60px';
                }

                // Double clic didactique : écouter puis valider
                makeOptionSelectable(btn, item.mot, () => this.handleAnswer(item === q.cible, btn));
                grid.appendChild(btn);
            });
        } else if (q.type_exercice === "vrai_faux_sonore") {
            const instr = window.getGameInstruction("vrai_faux_sonore", { son: q.son, mot: q.mot });
            uiElements.exerciseQuestion.innerText = instr.text;
            TTS.speak(instr.speech);
            uiElements.exerciseOptions.innerHTML = `
                <button id="btn-vrai" class="option-btn">OUI</button>
                <button id="btn-faux" class="option-btn">NON</button>
            `;
            document.getElementById('btn-vrai').onclick = (e) => this.handleAnswer(q.isCorrect === true, e.target);
            document.getElementById('btn-faux').onclick = (e) => this.handleAnswer(q.isCorrect === false, e.target);
        } else if (q.type_exercice === "trace_lettre") {
            const styleLabel = q.style === 'baton' ? 'bâton' : 'attaché';
            const instr = window.getGameInstruction('trace_lettre', { lettre: q.lettre, style: styleLabel });
            uiElements.exerciseQuestion.innerText = q.instruction || instr.text;
            TTS.speak(q.instruction ? q.instruction.replace(/[\[\]]/g, '') : instr.speech);
            uiElements.exerciseOptions.innerHTML = '<canvas id="tracingCanvas" width="800" height="800"></canvas>';
            TracingGame.init("tracingCanvas", q.lettre, q.style, () => {
                this.handleAnswer(true, document.getElementById("tracingCanvas"));
            });
        } else if (q.type_exercice === "discrimination_syllabique") {
            const instr = window.getGameInstruction("discrimination_syllabique", { son: q.son });
            uiElements.exerciseQuestion.innerText = instr.text;
            TTS.speak(instr.speech);
            uiElements.exerciseOptions.innerHTML = "";
            q.syllabes.forEach((syl, idx) => {
                const btn = document.createElement('button');
                btn.className = 'option-btn glass-ui';
                btn.style.fontSize = '40px';
                btn.innerText = syl;

                // Double clic didactique : écouter puis valider
                makeOptionSelectable(btn, syl, () => this.handleAnswer(idx === q.correct_idx, btn));
                uiElements.exerciseOptions.appendChild(btn);
            });
        } else if (q.type_exercice === "chasse_aux_lettres") {
            const instr = window.getGameInstruction("chasse_aux_lettres", { nb_cibles: q.nb_cibles, lettre_cible: q.lettre_cible });
            uiElements.exerciseQuestion.innerText = instr.text;
            TTS.speak(instr.speech);
            uiElements.exerciseOptions.innerHTML = '<div id="letter-hunt" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; width: 100%; padding: 10px;"></div>';
            const grid = document.getElementById('letter-hunt');
            let found = 0;
            const letters = [];
            for (let i = 0; i < q.nb_cibles; i++) letters.push({ val: q.lettre_cible, correct: true });
            for (let i = 0; i < (q.nb_total - q.nb_cibles); i++) {
                const dist = q.lettres_distractrices[i % q.lettres_distractrices.length];
                letters.push({ val: dist, correct: false });
            }

            const fonts = ['Comic Sans MS', 'Belle Allure GS', 'Comic Sans MS'];

            letters.sort(() => Math.random() - 0.5).forEach(l => {
                const btn = document.createElement('button');
                btn.className = 'option-btn';

                const randomFont = fonts[Math.floor(Math.random() * fonts.length)];
                btn.style.fontFamily = `"${randomFont}", sans-serif`;

                if (randomFont === 'Belle Allure GS') {
                    btn.style.fontSize = '30px';
                } else {
                    btn.style.fontSize = '24px';
                }

                btn.style.padding = '0px';
                btn.style.display = 'flex';
                btn.style.alignItems = 'center';
                btn.style.justifyContent = 'center';
                btn.style.height = '60px';
                btn.style.lineHeight = '1';
                btn.style.overflow = 'hidden';

                // Add uppercase variance for even more visual recognition (50% chance if distractors support it, but better stick to the value case for now as provided)
                btn.innerText = (Math.random() > 0.5) ? l.val.toLowerCase() : l.val.toUpperCase();

                btn.onclick = () => {
                    if (l.correct && !btn.disabled) {
                        btn.style.background = "#4CAF50";
                        btn.disabled = true;
                        found++;
                        TTS.speak(l.val);
                        if (found >= q.nb_cibles) this.handleAnswer(true, grid);
                    } else if (!l.correct) {
                        btn.style.background = "#F44336";
                        this.handleAnswer(false, btn);
                    }
                };
                grid.appendChild(btn);
            });
        } else if (q.type_exercice === "anagramme") {
            const instr = window.getGameInstruction("anagramme", { lettres: q.lettres });
            uiElements.exerciseQuestion.innerText = instr.text;
            TTS.speak(instr.speech);
            uiElements.exerciseOptions.innerHTML = `
                <div id="anagram-area" style="display: flex; flex-direction: column; gap: 20px; align-items: center;">
                    <div id="target-word" style="font-size: 40px; min-height: 50px; border-bottom: 3px solid white; min-width: 200px; text-align: center; letter-spacing: 5px;"></div>
                    <div id="letter-pool" style="display: flex; gap: 10px; flex-wrap: wrap; justify-content: center;"></div>
                    <button id="clear-anagram" class="option-btn" style="font-size: 14px; padding: 5px 10px;">Effacer</button>
                </div>
            `;
            const target = document.getElementById('target-word');
            const pool = document.getElementById('letter-pool');
            let current = "";
            q.lettres.split('').forEach(char => {
                const btn = document.createElement('button');
                btn.className = 'option-btn glass-ui';
                btn.innerText = char;
                btn.onclick = () => {
                    current += char;
                    target.innerText = current;
                    btn.style.opacity = "0.3";
                    btn.disabled = true;
                    if (current.length === q.correct.length) {
                        this.handleAnswer(current.toLowerCase() === q.correct.toLowerCase(), target);
                    }
                };
                pool.appendChild(btn);
            });
            document.getElementById('clear-anagram').onclick = () => {
                current = "";
                target.innerText = "";
                Array.from(pool.children).forEach(b => { b.disabled = false; b.style.opacity = "1"; });
            };

        } else if (q.type_exercice === "selection_lettres") {
            const instr = window.getGameInstruction("selection_lettres", { son: q.son });
            uiElements.exerciseQuestion.innerText = q.regle || instr.text;
            TTS.speak(q.regle ? q.regle.replace(/[\[\]]/g, "") : instr.speech);
            uiElements.exerciseOptions.innerHTML = "";
            const distractors = ["o", "u", "i", "e", "a"].filter(d => d.toLowerCase() !== q.son.toLowerCase());
            const options = [q.son, ...distractors.sort(() => Math.random() - 0.5).slice(0, 3)].sort(() => Math.random() - 0.5);
            options.forEach(opt => {
                const btn = document.createElement('button');
                btn.className = 'option-btn glass-ui';
                btn.style.fontSize = '50px';
                btn.innerText = opt;

                // Double clic didactique : écouter puis valider
                makeOptionSelectable(btn, opt, () => this.handleAnswer(opt === q.son, btn));
                uiElements.exerciseOptions.appendChild(btn);
            });
        } else if (q.type_exercice === "completion_mot") {
            const instr = window.getGameInstruction("completion_mot", { mot_incomplet: q.mot_incomplet });
            uiElements.exerciseQuestion.innerText = instr.text;
            TTS.speak(instr.speech);
            uiElements.exerciseOptions.innerHTML = "";
            const opts = q.options || [q.correct, "o", "a", "i"];
            opts.sort(() => Math.random() - 0.5).slice(0, 3).forEach(opt => {
                const btn = document.createElement('button');
                btn.className = 'option-btn glass-ui';
                btn.style.fontSize = '40px';
                btn.innerText = opt;

                // Double clic didactique : écouter puis valider
                makeOptionSelectable(btn, opt, () => this.handleAnswer(opt === q.correct, btn));
                uiElements.exerciseOptions.appendChild(btn);
            });
        } else if (q.type_exercice === "lecture_phrase") {
            const instr = window.getGameInstruction("lecture_phrase");
            uiElements.exerciseQuestion.innerText = instr.text;
            uiElements.exerciseOptions.innerHTML = `
                <div style="display: flex; flex-direction: column; align-items: center; gap: 15px;">
                    <div style="font-size: 32px; font-weight: bold; color: #FFF176; text-align: center; padding: 20px; line-height: 1.4;">${q.phrase}</div>
                    <div style="display: flex; align-items: center; gap: 20px; justify-content: center; min-height: 110px;">
                        <button id="btn-mic-phrase" class="option-btn glass-ui" style="width: 100px; height: 100px; border-radius: 50%; font-size: 40px;">🎤</button>
                        <div id="fallback-input-container-phrase" style="display: none; flex-direction: column; align-items: center; gap: 10px;">
                            <input type="text" id="fallback-text-phrase" placeholder="Tape la phrase..." style="padding: 10px; border-radius: 8px; border: 2px solid #FFD54F; font-size: 16px; font-family: 'Comic Sans MS'; width: 240px; text-align: center; color: black; background: white;" />
                            <button id="btn-submit-phrase" class="menu-btn" style="width: auto; margin: 0; padding: 8px 15px; font-size: 12px; height: auto;">VALIDER</button>
                        </div>
                    </div>
                    <p id="mic-status-phrase" style="color: #4FC3F7; font-weight: 700; font-size: 14px;">
                        CLIQUE SUR LE MICRO ou <span id="toggle-fallback-phrase" style="text-decoration: underline; cursor: pointer; color: #FFD54F;">⌨️ ÉCRIS LA RÉPONSE</span>
                    </p>
                </div>
            `;
            const btn = document.getElementById('btn-mic-phrase');
            const status = document.getElementById('mic-status-phrase');
            const inputContainer = document.getElementById('fallback-input-container-phrase');
            const toggleFallback = document.getElementById('toggle-fallback-phrase');

            toggleFallback.onclick = () => {
                btn.style.display = 'none';
                inputContainer.style.display = 'flex';
                document.getElementById('fallback-text-phrase').focus();
            };

            const submitFallback = () => {
                const typedVal = document.getElementById('fallback-text-phrase').value;
                if (STT.checkMatch(typedVal, q.phrase)) {
                    status.innerText = "EXCELLENT !";
                    this.handleAnswer(true, inputContainer);
                } else {
                    status.innerText = "RÉESSAIE (Vérifie l'orthographe)...";
                }
            };
            document.getElementById('btn-submit-phrase').onclick = submitFallback;
            document.getElementById('fallback-text-phrase').onkeydown = (e) => { if (e.key === 'Enter') submitFallback(); };

            btn.onclick = () => {
                status.innerText = "ÉCOUTE EN COURS...";
                btn.style.boxShadow = "0 0 30px #FFD54F";
                STT.listen(q.phrase, () => {
                    status.innerText = "EXCELLENT !";
                    this.handleAnswer(true, btn);
                }, (err) => {
                    btn.style.boxShadow = "none";
                    if (err === "non_supporte") {
                        status.innerText = "Écris le texte ci-dessous :";
                        btn.click();
                        toggleFallback.click();
                    } else {
                        status.innerText = "RÉESSAIE (Ou saisis le texte ci-dessous)...";
                        toggleFallback.style.display = 'inline';
                    }
                });
            };
        } else if (q.type_exercice === "completion_phrase") {
            const instr = window.getGameInstruction("completion_phrase");
            uiElements.exerciseQuestion.innerText = instr.text;
            const phrasePart = q.phrase_incomplete.replace("___", "...");
            uiElements.exerciseOptions.innerHTML = `
                <div style="display: flex; flex-direction: column; gap: 20px; align-items: center;">
                    <div style="font-size: 24px; color: white; text-align: center;">${phrasePart}</div>
                    <div id="phrase-opts" style="display: flex; gap: 10px; flex-wrap: wrap; justify-content: center;"></div>
                </div>
            `;
            const optArea = document.getElementById('phrase-opts');
            q.options.forEach(opt => {
                const btn = document.createElement('button');
                btn.className = 'option-btn glass-ui';
                btn.innerText = opt;

                // Double clic didactique : écouter puis valider
                makeOptionSelectable(btn, opt, () => this.handleAnswer(opt === q.correct, btn));
                optArea.appendChild(btn);
            });

        } else if (q.type_exercice === "lecture_mot" || q.type_exercice === "lecture_logatome") {
            const target = q.mot;
            const isLogo = q.type_exercice === "lecture_logatome";
            const instr = window.getGameInstruction(isLogo ? "lecture_logatome" : "lecture_mot", { mot: target });
            uiElements.exerciseQuestion.innerText = instr.text;
            TTS.speak(instr.speech);
            uiElements.exerciseOptions.innerHTML = `
                <div style="display: flex; flex-direction: column; align-items: center; gap: 15px;">
                    <div style="font-size: 80px; font-weight: bold; color: #FFD54F;">${target}</div>
                    <div style="display: flex; align-items: center; gap: 20px; justify-content: center; min-height: 110px;">
                        <button id="btn-mic" class="option-btn glass-ui" style="width: 100px; height: 100px; border-radius: 50%; font-size: 40px;">🎤</button>
                        <div id="fallback-input-container" style="display: none; flex-direction: column; align-items: center; gap: 10px;">
                            <input type="text" id="fallback-text" placeholder="${isLogo ? 'Tape le mot inventé...' : 'Tape le mot...'}" style="padding: 10px; border-radius: 8px; border: 2px solid #FFD54F; font-size: 16px; font-family: 'Comic Sans MS'; width: 200px; text-align: center; color: black; background: white;" />
                            <button id="btn-submit" class="menu-btn" style="width: auto; margin: 0; padding: 8px 15px; font-size: 12px; height: auto;">VALIDER</button>
                        </div>
                    </div>
                    <p id="mic-status" style="color: #4FC3F7; font-weight: 700; font-size: 14px;">
                        CLIQUE SUR LE MICRO ou <span id="toggle-fallback" style="text-decoration: underline; cursor: pointer; color: #FFD54F;">⌨️ ÉCRIS LE MOT</span>
                    </p>
                </div>
            `;
            const btn = document.getElementById('btn-mic');
            const status = document.getElementById('mic-status');
            const inputContainer = document.getElementById('fallback-input-container');
            const toggleFallback = document.getElementById('toggle-fallback');

            toggleFallback.onclick = () => {
                btn.style.display = 'none';
                inputContainer.style.display = 'flex';
                document.getElementById('fallback-text').focus();
            };

            const submitFallback = () => {
                const typedVal = document.getElementById('fallback-text').value;
                if (STT.checkMatch(typedVal, target)) {
                    status.innerText = "BRAVO !";
                    this.handleAnswer(true, inputContainer);
                } else {
                    status.innerText = "RÉESSAIE...";
                }
            };
            document.getElementById('btn-submit').onclick = submitFallback;
            document.getElementById('fallback-text').onkeydown = (e) => { if (e.key === 'Enter') submitFallback(); };

            btn.onclick = () => {
                status.innerText = "ÉCOUTE EN COURS...";
                btn.style.boxShadow = "0 0 30px #FFD54F";
                STT.listen(target, () => {
                    status.innerText = "BRAVO !";
                    this.handleAnswer(true, btn);
                }, (err) => {
                    btn.style.boxShadow = "none";
                    if (err === "non_supporte") {
                        status.innerText = "Écris le mot ci-dessous :";
                        toggleFallback.click();
                    } else {
                        status.innerText = "RÉESSAIE (Ou saisis le mot ci-dessous)...";
                        toggleFallback.style.display = 'inline';
                    }
                });
            };
        } else if (q.type_exercice === "identification_grammaire") {
            const isVerbe = q.cible === "verbe";
            const instr = window.getGameInstruction(isVerbe ? "identification_grammaire_verbe" : "identification_grammaire_sujet");
            uiElements.exerciseQuestion.innerText = instr.text;
            TTS.speak(instr.speech);

            uiElements.exerciseOptions.innerHTML = '<div id="sentence-container" style="display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; padding: 20px;"></div>';
            const container = document.getElementById('sentence-container');

            q.mots.forEach((motObj) => {
                const btn = document.createElement('button');
                btn.className = 'option-btn';
                btn.style.padding = '15px 25px';
                btn.style.fontSize = '30px';
                btn.style.fontFamily = "'Comic Sans MS', sans-serif";
                btn.style.background = "linear-gradient(180deg, rgba(26, 35, 126, 0.8) 0%, rgba(13, 71, 161, 0.8) 100%)";
                btn.innerText = motObj.texte;

                btn.onclick = () => {
                    const correct = isVerbe ? motObj.estVerbe : motObj.estSujet;
                    this.handleAnswer(correct, btn);
                };
                container.appendChild(btn);
            });

        } else if (q.type_exercice === "matching_image_son" || q.type_exercice === "matching_image_texte" || q.type_exercice === "matching_texte_son") {
            const instr = window.getGameInstruction(q.type_exercice);
            uiElements.exerciseQuestion.innerText = instr.text;
            TTS.speak(instr.speech);

            const leftItems = [...q.items].sort(() => Math.random() - 0.5);
            const rightItems = [...q.items].sort(() => Math.random() - 0.5);

            uiElements.exerciseOptions.innerHTML = `
                <div class="matching-game" style="display: flex; gap: 15px; width: 100%; justify-content: space-between; padding: 10px 0;">
                    <div id="matching-left" style="display: flex; flex-direction: column; gap: 12px; width: 48%;"></div>
                    <div id="matching-right" style="display: flex; flex-direction: column; gap: 12px; width: 48%;"></div>
                </div>
            `;

            const leftCol = document.getElementById('matching-left');
            const rightCol = document.getElementById('matching-right');

            let selectedLeftBtn = null;
            let selectedRightBtn = null;
            let matchedCount = 0;
            let hasMistake = false;

            const checkMatches = () => {
                if (selectedLeftBtn && selectedRightBtn) {
                    const leftWord = selectedLeftBtn.dataset.word;
                    const rightWord = selectedRightBtn.dataset.word;

                    if (leftWord === rightWord) {
                        const lBtn = selectedLeftBtn;
                        const rBtn = selectedRightBtn;

                        lBtn.classList.remove('selected');
                        rBtn.classList.remove('selected');
                        lBtn.classList.add('matched');
                        rBtn.classList.add('matched');
                        lBtn.disabled = true;
                        rBtn.disabled = true;

                        selectedLeftBtn = null;
                        selectedRightBtn = null;
                        matchedCount++;

                        TTS.speak(leftWord);

                        if (matchedCount >= q.items.length) {
                            setTimeout(() => {
                                this.handleAnswer(!hasMistake, uiElements.exerciseOptions);
                            }, 1000);
                        }
                    } else {
                        const lBtn = selectedLeftBtn;
                        const rBtn = selectedRightBtn;

                        lBtn.classList.add('error');
                        rBtn.classList.add('error');
                        hasMistake = true;

                        selectedLeftBtn = null;
                        selectedRightBtn = null;

                        TTS.speak("Oups !");

                        setTimeout(() => {
                            lBtn.classList.remove('error', 'selected');
                            rBtn.classList.remove('error', 'selected');
                        }, 800);
                    }
                }
            };

            leftItems.forEach(item => {
                const btn = document.createElement('button');
                btn.className = 'option-btn matching-card glass-ui';
                btn.style.width = '100%';
                btn.style.height = '110px';
                btn.style.padding = '5px';
                btn.style.display = 'flex';
                btn.style.alignItems = 'center';
                btn.style.justifyContent = 'center';
                btn.dataset.word = item.mot;

                if (q.type_exercice === "matching_image_son" || q.type_exercice === "matching_image_texte") {
                    if (item.img) {
                        const img = document.createElement('img');
                        img.src = item.img;
                        img.style.maxHeight = '90px';
                        img.style.maxWidth = '90%';
                        img.style.objectFit = 'contain';
                        btn.appendChild(img);
                    } else {
                        const em = document.createElement('span');
                        em.innerText = item.emoji;
                        em.style.fontSize = '50px';
                        btn.appendChild(em);
                    }
                } else {
                    const txt = document.createElement('span');
                    txt.innerText = item.mot;
                    txt.style.fontSize = '26px';
                    txt.style.fontWeight = 'bold';
                    txt.style.color = '#FFF176';
                    btn.appendChild(txt);
                }

                btn.onclick = () => {
                    if (btn.classList.contains('matched') || btn.classList.contains('error')) return;

                    if (q.type_exercice === "matching_texte_son") {
                        TTS.speak(item.mot);
                    }

                    if (selectedLeftBtn) {
                        selectedLeftBtn.classList.remove('selected');
                    }

                    if (selectedLeftBtn === btn) {
                        selectedLeftBtn = null;
                    } else {
                        selectedLeftBtn = btn;
                        btn.classList.add('selected');
                        checkMatches();
                    }
                };

                leftCol.appendChild(btn);
            });

            rightItems.forEach(item => {
                const btn = document.createElement('button');
                btn.className = 'option-btn matching-card glass-ui';
                btn.style.width = '100%';
                btn.style.height = '110px';
                btn.style.padding = '5px';
                btn.style.display = 'flex';
                btn.style.alignItems = 'center';
                btn.style.justifyContent = 'center';
                btn.dataset.word = item.mot;

                if (q.type_exercice === "matching_image_son" || q.type_exercice === "matching_texte_son") {
                    const speaker = document.createElement('span');
                    speaker.innerText = "🔊";
                    speaker.style.fontSize = '45px';
                    btn.appendChild(speaker);
                } else {
                    const txt = document.createElement('span');
                    txt.innerText = item.mot;
                    txt.style.fontSize = '26px';
                    txt.style.fontWeight = 'bold';
                    txt.style.color = '#FFF176';
                    btn.appendChild(txt);
                }

                btn.onclick = () => {
                    if (btn.classList.contains('matched') || btn.classList.contains('error')) return;

                    TTS.speak(item.mot);

                    if (selectedRightBtn) {
                        selectedRightBtn.classList.remove('selected');
                    }

                    if (selectedRightBtn === btn) {
                        selectedRightBtn = null;
                    } else {
                        selectedRightBtn = btn;
                        btn.classList.add('selected');
                        checkMatches();
                    }
                };

                rightCol.appendChild(btn);
            });

        } else if (q.type_exercice === "reconnaissance_lettre") {
            // ── Reconnais la lettre parmi des intrus ─────────────────────
            // Affiche N lettres mélangées, l'enfant clique sur toutes les occurrences cibles
            const cible = q.lettre;
            const instr = window.getGameInstruction("reconnaissance_lettre", { lettre_maj: cible.toUpperCase(), lettre_min: cible.toLowerCase() });
            uiElements.exerciseQuestion.innerText = instr.text;
            TTS.speak(instr.speech);

            // Construire la grille : 3 cibles (mix min/maj) + 5 intrus visuellement proches
            const visuellementProches = {
                'a': ['o', 'e', 'u', 'q', 'd'], 'e': ['a', 'c', 'o', 'é', 'è'],
                'i': ['l', 'j', 't', 'r', 'n'], 'o': ['a', 'u', 'e', 'c', 'd'],
                'u': ['n', 'm', 'v', 'o', 'a'], 'l': ['i', 't', 'r', 'j', 'b'],
                'r': ['n', 'm', 'v', 'l', 'f'], 'f': ['t', 'r', 'l', 'j', 'v'],
                'v': ['u', 'n', 'r', 'w', 'y'], 't': ['l', 'f', 'i', 'j', 'r'],
                'd': ['b', 'q', 'p', 'g', 'a'], 'b': ['d', 'p', 'q', 'h', 'k'],
                'p': ['b', 'q', 'd', 'g', 'j'], 'n': ['m', 'u', 'r', 'h', 'v'],
                'm': ['n', 'w', 'u', 'v', 'r'], 's': ['z', 'c', 'x', 'e', 'a'],
                'z': ['s', 'x', 'e', 'r', 'n'], 'ch': ['sh', 'cn', 'ph', 'cr', 'ct'],
                'ou': ['au', 'eu', 'oi', 'an', 'on'], 'é': ['e', 'è', 'a', 'o', 'ê'],
                'default': ['a', 'e', 'i', 'o', 'u', 'l', 'r', 'n', 'm', 's']
            };
            const distractList = (visuellementProches[cible.toLowerCase()] || visuellementProches['default']).slice(0, 5);

            // 3 cibles (alternant min/maj) + 5 intrus
            const grid = [];
            grid.push({ val: cible.toLowerCase(), correct: true });
            grid.push({ val: cible.toUpperCase(), correct: true });
            grid.push({ val: cible.toLowerCase(), correct: true });
            distractList.forEach(d => grid.push({ val: d, correct: false }));
            grid.sort(() => Math.random() - 0.5);

            uiElements.exerciseOptions.innerHTML = '<div id="recon-grid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;width:100%;padding:8px;"></div>';
            const reconGrid = document.getElementById('recon-grid');
            let foundCount = 0;
            const totalCorrect = grid.filter(g => g.correct).length;

            const fonts = ['Comic Sans MS', 'Belle Allure GS', 'Comic Sans MS'];
            grid.forEach(item => {
                const btn = document.createElement('button');
                btn.className = 'option-btn';
                const font = fonts[Math.floor(Math.random() * fonts.length)];
                btn.style.fontFamily = `"${font}", sans-serif`;
                btn.style.fontSize = font === 'Belle Allure GS' ? '36px' : '28px'; // Taille réduite pour éviter le débordement
                btn.style.height = '70px';
                btn.style.padding = '0px';
                btn.style.display = 'flex';
                btn.style.alignItems = 'center';
                btn.style.justifyContent = 'center';
                btn.style.lineHeight = '1';
                btn.style.overflow = 'hidden';
                btn.innerText = item.val;
                btn.onclick = () => {
                    if (btn.disabled) return;
                    TTS.speak(item.val);
                    if (item.correct) {
                        btn.style.background = '#2E7D32';
                        btn.style.color = 'white';
                        btn.disabled = true;
                        foundCount++;
                        if (foundCount >= totalCorrect) {
                            setTimeout(() => this.handleAnswer(true, reconGrid), 600);
                        }
                    } else {
                        btn.style.background = '#B71C1C';
                        btn.style.color = 'white';
                        setTimeout(() => {
                            btn.style.background = '';
                            btn.style.color = '';
                        }, 700);
                        this.handleAnswer(false, btn);
                    }
                };
                reconGrid.appendChild(btn);
            });

        } else if (q.type_exercice === "lettre_dans_mot") {
            // ── Trouve la lettre dans un mot affiché ─────────────────────
            // Le mot s'affiche lettre par lettre — l'enfant clique sur les occurrences du son
            const cible = q.lettre.toLowerCase();
            const mot = (q.mot || '').toLowerCase();
            const instr = window.getGameInstruction("lettre_dans_mot", { cible: cible, mot: mot });
            uiElements.exerciseQuestion.innerText = instr.text;
            TTS.speak(instr.speech);

            const correctPositions = [];
            mot.split('').forEach((c, i) => { if (c === cible) correctPositions.push(i); });

            uiElements.exerciseOptions.innerHTML = `
                <div style="display:flex;flex-direction:column;align-items:center;gap:24px;width:100%;padding:16px;box-sizing:border-box;">
                    <div id="mot-tiles" style="display:flex;gap:6px;justify-content:center;flex-wrap:nowrap;width:100%;box-sizing:border-box;"></div>
                    <div style="font-size:13px;color:#0288D1;font-weight:bold;">${correctPositions.length} lettre(s) à trouver</div>
                </div>`;

            const tilesArea = document.getElementById('mot-tiles');
            let foundPos = new Set();

            mot.split('').forEach((c, i) => {
                const tile = document.createElement('button');
                tile.className = 'option-btn';
                tile.innerText = c;
                tile.style.fontSize = '44px';
                tile.style.flex = '1 1 0'; // S'adapte et rétrécit si nécessaire
                tile.style.maxWidth = '65px';
                tile.style.height = '75px';
                tile.style.padding = '4px';
                tile.style.fontFamily = "'Belle Allure GS', cursive";
                tile.onclick = () => {
                    if (tile.disabled) return;
                    TTS.speak(c);
                    if (correctPositions.includes(i)) {
                        tile.style.background = '#2E7D32';
                        tile.style.color = 'white';
                        tile.disabled = true;
                        foundPos.add(i);
                        if (foundPos.size >= correctPositions.length) {
                            setTimeout(() => this.handleAnswer(true, tilesArea), 700);
                        }
                    } else {
                        tile.style.background = '#B71C1C';
                        tile.style.color = 'white';
                        setTimeout(() => { tile.style.background = ''; tile.style.color = ''; }, 700);
                        this.handleAnswer(false, tile);
                    }
                };
                tilesArea.appendChild(tile);
            });

        } else if (q.type_exercice === "placement_lettre") {
            // ── Place la lettre au bon endroit dans le mot ───────────────
            // Le narrateur dit un mot — l'enfant voit le mot avec un "_" et choisit la bonne lettre
            const mot = (q.mot || '').toLowerCase();
            const cible = q.lettre.toLowerCase();
            const emoji = q.emoji || '';

            // Trouver la première occurrence du son dans le mot pour créer le blanc
            const pos = mot.indexOf(cible);
            const motTrous = pos >= 0
                ? mot.substring(0, pos) + '_' + mot.substring(pos + cible.length)
                : mot + '_';

            const instr = window.getGameInstruction("placement_lettre");
            uiElements.exerciseQuestion.innerText = instr.text;

            // TTS lit le mot 2 fois
            TTS.speak(mot);
            setTimeout(() => TTS.speak(mot), 1400);

            // Distracteurs : lettres visuellement proches
            const allLetters = 'abcdefghijlmnoprstuvéèouàâ'.split('');
            const distractors = allLetters
                .filter(l => l !== cible)
                .sort(() => Math.random() - 0.5)
                .slice(0, 3);
            const options = [cible, ...distractors].sort(() => Math.random() - 0.5);

            uiElements.exerciseOptions.innerHTML = `
                <div style="display:flex;flex-direction:column;align-items:center;gap:20px;width:100%;padding:12px;">
                    <div style="font-size:64px;">${emoji}</div>
                    <div id="mot-trous-display" style="font-size:54px;font-weight:bold;color:#FFF176;font-family:'Belle Allure GS',cursive;letter-spacing:6px;">${motTrous}</div>
                    <div style="font-size:13px;color:#90CAF9;">Quelle lettre manque ?</div>
                    <div id="place-opts" style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap;"></div>
                </div>`;

            const optsArea = document.getElementById('place-opts');
            options.forEach(opt => {
                const btn = document.createElement('button');
                btn.className = 'option-btn';
                btn.innerText = opt;
                btn.style.fontSize = '42px';
                btn.style.width = '80px';
                btn.style.height = '80px';
                btn.onclick = () => {
                    TTS.speak(opt);
                    if (opt === cible) {
                        // Révéler le mot complet
                        document.getElementById('mot-trous-display').innerText = mot;
                        btn.style.background = '#2E7D32';
                        btn.style.color = 'white';
                        setTimeout(() => this.handleAnswer(true, btn), 900);
                    } else {
                        btn.style.background = '#B71C1C';
                        btn.style.color = 'white';
                        setTimeout(() => { btn.style.background = ''; btn.style.color = ''; }, 700);
                        this.handleAnswer(false, btn);
                    }
                };
                optsArea.appendChild(btn);
            });

        } else if (q.type_exercice === "fluence_chrono") {
            const text = q.texte;
            const words = text.split(/\s+/);
            uiElements.exerciseQuestion.innerText = "Chrono-lecture : lis le texte le plus vite possible !";
            TTS.speak("Chrono-lecture. Lis le texte le plus vite possible !");

            const wordsHtml = words.map((w, idx) => `<span class="fluence-word" data-idx="${idx}" style="font-size: 24px; font-family: 'Comic Sans MS'; cursor: pointer; padding: 2px 4px; border-radius: 4px; display: inline-block; transition: all 0.2s;">${w}</span>`).join(' ');

            uiElements.exerciseOptions.innerHTML = `
                <div style="display: flex; flex-direction: column; align-items: center; gap: 20px; width: 100%; box-sizing: border-box; padding: 10px;">
                    <div id="fluence-text-area" style="background: rgba(255, 255, 255, 0.08); border-radius: 12px; padding: 20px; line-height: 1.6; text-align: left; width: 100%; box-sizing: border-box; filter: blur(5px); pointer-events: none; transition: filter 0.3s; color: white;">
                        ${wordsHtml}
                    </div>
                    <div style="display: flex; align-items: center; gap: 20px; justify-content: center; width: 100%;">
                        <div id="fluence-timer" style="font-size: 24px; font-weight: bold; color: #FFD54F; background: rgba(0, 0, 0, 0.3); border-radius: 50%; width: 60px; height: 60px; display: flex; align-items: center; justify-content: center; border: 3px solid #FFD54F;"></div>
                        <button id="btn-start-fluence" class="option-btn" style="min-width: 200px; margin: 0; background: linear-gradient(180deg, #4FC3F7, #0288D1);">Démarrer le chrono ⏱️</button>
                    </div>
                    <div id="fluence-feedback" style="color: #4FC3F7; font-weight: 700; font-size: 16px; min-height: 24px;"></div>
                </div>
            `;

            const btnStart = document.getElementById('btn-start-fluence');
            const textArea = document.getElementById('fluence-text-area');
            const timerEl = document.getElementById('fluence-timer');
            const feedbackEl = document.getElementById('fluence-feedback');

            let timeLeft = window.ulisModeActive ? 40 : 30;
            timerEl.innerText = timeLeft;
            let timerInterval = null;
            let clickedWordIdx = -1;
            let isRunning = false;
            let hasFinished = false;

            const updateWordHighlights = (lastIdx) => {
                const wordSpans = textArea.querySelectorAll('.fluence-word');
                wordSpans.forEach(span => {
                    const idx = parseInt(span.dataset.idx);
                    if (idx <= lastIdx) {
                        span.style.background = "rgba(79, 195, 247, 0.3)";
                        span.style.borderColor = "#4FC3F7";
                    } else {
                        span.style.background = "transparent";
                        span.style.borderColor = "transparent";
                    }
                });
            };

            const enableWordClicks = () => {
                const wordSpans = textArea.querySelectorAll('.fluence-word');
                wordSpans.forEach(span => {
                    span.onclick = () => {
                        if (!isRunning || hasFinished) return;
                        clickedWordIdx = parseInt(span.dataset.idx);
                        updateWordHighlights(clickedWordIdx);
                        const count = clickedWordIdx + 1;
                        feedbackEl.innerText = `${count} mot(s) lu(s).`;
                    };
                });
            };

            enableWordClicks();

            const finishFluence = () => {
                clearInterval(timerInterval);
                isRunning = false;
                hasFinished = true;
                textArea.style.filter = "none";
                textArea.style.pointerEvents = "auto";

                const maxTime = window.ulisModeActive ? 40 : 30;
                const elapsed = maxTime - timeLeft;
                const actualElapsed = elapsed <= 0 ? maxTime : elapsed;

                if (clickedWordIdx === -1) {
                    feedbackEl.innerText = "Sélectionne le dernier mot lu pour calculer ton score.";
                }

                btnStart.innerText = "Valider 🏆";
                btnStart.style.background = "linear-gradient(180deg, #81C784, #388E3C)";
                btnStart.onclick = () => {
                    if (clickedWordIdx === -1) {
                        feedbackEl.innerText = "Clique sur le dernier mot lu avant de valider !";
                        return;
                    }
                    const wordsRead = clickedWordIdx + 1;
                    const wcpm = Math.round(wordsRead * (60 / actualElapsed));
                    feedbackEl.innerText = `Bravo ! Tu as lu ${wordsRead} mots en ${actualElapsed}s (${wcpm} mots/min) ! 🚀`;

                    btnStart.disabled = true;
                    setTimeout(() => {
                        this.handleAnswer(true, btnStart);
                    }, 2000);
                };
            };

            btnStart.onclick = () => {
                if (!isRunning && !hasFinished) {
                    isRunning = true;
                    textArea.style.filter = "none";
                    textArea.style.pointerEvents = "auto";
                    btnStart.innerText = "J'ai fini ! 🏁";
                    btnStart.style.background = "linear-gradient(180deg, #E57373, #D32F2F)";

                    timerInterval = setInterval(() => {
                        timeLeft--;
                        timerEl.innerText = timeLeft;
                        if (timeLeft <= 0) {
                            finishFluence();
                        }
                    }, 1000);
                } else if (isRunning) {
                    finishFluence();
                }
            };

        } else if (q.type_exercice === "lecture_comprehension") {
            uiElements.exerciseQuestion.innerText = "Compréhension : lis le texte puis réponds à la question.";
            TTS.speak("Compréhension. Lis le texte puis réponds à la question.");

            uiElements.exerciseOptions.innerHTML = `
                <div class="comprehension-container" style="display: flex; gap: 20px; width: 100%; box-sizing: border-box; padding: 10px;">
                    <div class="glass-ui" style="flex: 1; background: rgba(255, 255, 255, 0.05); border-radius: 12px; padding: 20px; box-sizing: border-box; text-align: left; line-height: 1.6; font-size: 20px; color: white; border: 1px solid rgba(255, 255, 255, 0.1); max-height: 350px; overflow-y: auto;">
                        ${q.texte}
                    </div>
                    <div style="flex: 1; display: flex; flex-direction: column; gap: 15px; justify-content: center; box-sizing: border-box;">
                        <div style="font-size: 18px; font-weight: bold; color: #FFF176; margin-bottom: 5px; text-align: center;">
                            ${q.question}
                        </div>
                        <div id="comp-options" style="display: flex; flex-direction: column; gap: 10px;"></div>
                    </div>
                </div>
            `;

            const optContainer = document.getElementById('comp-options');
            q.options.forEach(opt => {
                const btn = document.createElement('button');
                btn.className = 'option-btn glass-ui';
                btn.style.width = '100%';
                btn.style.fontSize = '16px';
                btn.style.padding = '12px';
                btn.innerText = opt;

                makeOptionSelectable(btn, opt, () => {
                    this.handleAnswer(opt === q.correct, btn);
                });
                optContainer.appendChild(btn);
            });

        } else if (q.type_exercice === "info") {
            uiElements.exerciseQuestion.innerText = q.text;
            TTS.speak(q.text);
            uiElements.exerciseOptions.innerHTML = '<button id="btn-info-next" class="option-btn glass-ui" style="min-width: 200px;">JE SUIS PRÊT !</button>';
            document.getElementById('btn-info-next').onclick = (e) => this.handleAnswer(true, e.target);
        } else {
            // Fallback for other exercises
            uiElements.exerciseQuestion.innerText = "Réponds à la question :";
            uiElements.exerciseOptions.innerHTML = '<button class="option-btn">Continuer</button>';
            uiElements.exerciseOptions.firstChild.onclick = (e) => this.handleAnswer(true, e.target);
        }
    },

    // Messages d'encouragement variés pour éviter la répétition
    _bravo: [
        "Super ! Tu as bien fait ! 🌟",
        "Bravo ! Tu es fantastique ! 🎉",
        "Excellent ! Continue comme ça ! ⭐",
        "Parfait ! Tu y arrives très bien ! 🏆",
        "Magnifique ! Tu es en train d'apprendre ! 🌈",
        "Parfait ! C'est ça ! Bien joué ! 🎊",
        "Génial ! Tu fais des progrès ! 🚀"
    ],
    _retry: [
        "Oups ! Ce n'est pas grave, recommence ! 💪",
        "Presque ! Essaie encore, tu vas y arriver ! 🌟",
        "Ce n'est pas ça, mais c'est pas grave ! Réessaie ! 😊",
        "Hmm, regarde bien et essaie à nouveau ! 👀",
        "On y est presque ! Un autre essai ! ✨",
        "Ce n'est pas grave du tout ! On recommence ! 💫",
        "Tu apprends ! Essaie encore une fois ! 🌱"
    ],

    trackEvaluationResult(question, isCorrect) {
        if (!this.isEvaluationMode) return;
        if (!State.evaluationGrades) {
            State.evaluationGrades = {};
        }

        let skillId = "lect_phono"; // Valeur par défaut
        const type = question.type_exercice;

        if (type === "trace_lettre") {
            skillId = "ecri_cursive";
        } else if (type === "lecture_phrase" || type === "completion_phrase") {
            skillId = "lang_phrase";
        } else if (type === "completion_mot" || type === "anagramme" || type === "lecture_logatome") {
            skillId = "lect_combinatoire";
        } else if (type === "discrimination_syllabique") {
            skillId = "lect_combinatoire";
        } else if (type === "vrai_faux_sonore" || type === "chasse_aux_lettres" || type === "imagier_images") {
            skillId = "lect_phono";
        } else if (type === "fluence_chrono") {
            skillId = "oral_voix_haute";
        } else if (type === "lecture_comprehension") {
            skillId = "lect_comprehension";
        } else if (type === "identification_grammaire") {
            skillId = "lang_classes";
        }

        if (!State.evaluationGrades[skillId]) {
            State.evaluationGrades[skillId] = { correct: 0, total: 0 };
        }
        State.evaluationGrades[skillId].total++;
        if (isCorrect) {
            State.evaluationGrades[skillId].correct++;
        }
        ProgressionManager.save();
    },

    handleAnswer(isCorrect, btnElement) {
        const q = this.questionsSequence[this.currentQuestionIndex];
        if (this.isAnimating) return;
        this.isAnimating = true;

        // Enregistrer le résultat pour le bilan didactique
        this.trackEvaluationResult(q, isCorrect);

        if (isCorrect) {
            // ── BONNE RÉPONSE ─────────────────────────────────────────
            if (btnElement && btnElement.style) btnElement.style.background = "#2E7D32";

            // Message de félicitation aléatoire
            const bravo = this._bravo[Math.floor(Math.random() * this._bravo.length)];
            UIManager.showDialogue(bravo);
            TTS.speak(bravo);

            // Avancer la barre de progression (ennemi) uniquement hors découverte
            if (!q.isDiscovery) {
                this.enemyHP = Math.max(0, this.enemyHP - 1);
            }

            this.currentQuestionIndex++;

        } else {
            // ── ERREUR : BIENVEILLANT & SANS PUNITION ────────────────
            if (btnElement && btnElement.style) btnElement.style.background = "#B71C1C";

            // Message d'encouragement aléatoire
            const retry = this._retry[Math.floor(Math.random() * this._retry.length)];
            UIManager.showDialogue(retry);
            TTS.speak(retry);

            if (this.isEvaluationMode) {
                // En évaluation, l'élève perd un cœur et passe immédiatement à la question suivante (sans répétition)
                this.playerHP = Math.max(0, this.playerHP - 1);
            } else {
                // Répétition espacée en entraînement : la question revient en fin de file
                this.questionsSequence.push({ ...q, isRetry: true });
            }

            // On avance
            this.currentQuestionIndex++;
        }

        this.updateHPBars();

        const delay = isCorrect ? 1200 : 1800;
        setTimeout(() => {
            this.isAnimating = false;
            if (this.isEvaluationMode && this.playerHP <= 0) {
                this.loseBattle();
            } else {
                this.loadQuestion();
            }
        }, delay);
    },

    updateHPBars() {
        if (this.isEvaluationMode) {
            if (uiElements.playerHeartsContainer) {
                let html = '';
                for (let h = 0; h < 3; h++) {
                    const isLost = h >= this.playerHP;
                    html += `<span class="heart-icon${isLost ? ' lost' : ''}">❤️</span>`;
                }
                uiElements.playerHeartsContainer.innerHTML = html;
            }
        } else {
            if (uiElements.playerHpBar) {
                uiElements.playerHpBar.style.width = (this.playerHP / this.maxPlayerHP * 100) + "%";
            }
        }
        if (uiElements.enemyHpBar) {
            uiElements.enemyHpBar.style.width = (this.enemyHP / this.maxEnemyHP * 100) + "%";
        }
    },

    winBattle() {
        this.isAnimating = true;
        const fanfare = "Félicitations ! Tu as triomphé !";
        UIManager.showDialogue(fanfare);
        TTS.speak(fanfare);

        // Effet de flash de victoire
        const overlay = document.createElement('div');
        overlay.style.position = 'absolute';
        overlay.style.top = '0'; overlay.style.left = '0';
        overlay.style.width = '100%'; overlay.style.height = '100%';
        overlay.style.background = 'white';
        overlay.style.opacity = '0';
        overlay.style.zIndex = '1000';
        overlay.style.pointerEvents = 'none';
        overlay.style.transition = 'opacity 0.5s';
        document.getElementById('game-wrapper').appendChild(overlay);

        setTimeout(() => overlay.style.opacity = '0.5', 100);
        setTimeout(() => overlay.style.opacity = '0', 600);

        // Texte XP flottant
        const xpText = document.createElement('div');
        xpText.innerText = "+100 XP";
        xpText.style.position = 'absolute';
        xpText.style.top = '50%'; xpText.style.left = '50%';
        xpText.style.transform = 'translate(-50%, -50%)';
        xpText.style.fontFamily = "'Comic Sans MS', sans-serif";
        xpText.style.fontWeight = "900";
        xpText.style.fontSize = "40px";
        xpText.style.color = "#FFD54F";
        xpText.style.textShadow = "4px 4px 0 #000";
        xpText.style.zIndex = "1100";
        xpText.style.animation = "slideUp 2s ease-out forwards";
        document.getElementById('game-wrapper').appendChild(xpText);

        if (this.isEvaluationMode) {
            if (this.activeSon) ProgressionManager.markSoundAsMastered(this.activeSon);
            setTimeout(() => {
                overlay.remove();
                xpText.remove();
                uiElements.battleUI.classList.add('hidden');
                State.mode = 'MENU';
                uiElements.backBtn.classList.remove('hidden');
                UIManager.hideDialogue();
                this.isAnimating = false;
            }, 4000);
        } else {
            // Fin de l'Entraînement -> Transition automatique vers l'Évaluation
            const transitionMsg = "Entraînement réussi ! Place à l'évaluation !";
            setTimeout(() => {
                UIManager.showDialogue(transitionMsg);
                TTS.speak(transitionMsg);
            }, 1500);

            setTimeout(() => {
                overlay.remove();
                xpText.remove();
                uiElements.battleUI.classList.add('hidden');
                UIManager.hideDialogue();
                this.isAnimating = false;
                this.startBattle(this.currentEnemy, true); // Lance l'évaluation (isEvaluation = true)
            }, 4000);
        }
    },

    loseBattle() {
        UIManager.showDialogue("Essaie encore !");
        uiElements.battleUI.classList.add('hidden');
        setTimeout(() => {
            State.mode = 'MENU';
            uiElements.backBtn.classList.remove('hidden');
            UIManager.hideDialogue();
        }, 2000);
    },

    update() { }
};

// --- MOTEUR DE RENDU (RENDERER) ---
const Renderer = {
    drawHierarchicalMenu(time) {
        const nodes = [];
        let yOffset = 200;

        CONTINENTS.forEach((c, cIdx) => {
            c.periods.forEach(p => {
                const angle = nodes.length * 0.8;
                const x = CONFIG.width / 2 + Math.sin(angle) * 300;
                nodes.push({ ...p, x, y: yOffset, color: c.color, beach: c.beach, periode: cIdx + 1 });
                yOffset += 320;
            });
            yOffset += 240;
        });

        let activeNode = nodes.find((n, i) => !State.masteredSounds.includes(n.id.toLowerCase()) && (i === 0 || State.masteredSounds.includes(nodes[i - 1].id.toLowerCase())));
        if (!activeNode && nodes.length > 0) {
            activeNode = nodes[nodes.length - 1];
        }

        // Initialiser la position du joueur si indéfinie
        if (State.playerMapX === undefined && activeNode) {
            State.playerMapX = activeNode.x;
            State.playerMapY = activeNode.y;
        }

        // Interpoler le déplacement fluide sur la carte
        if (State.playerMapTargetX !== undefined && State.playerMapTargetY !== undefined) {
            const dx = State.playerMapTargetX - State.playerMapX;
            const dy = State.playerMapTargetY - State.playerMapY;
            const dist = Math.hypot(dx, dy);
            if (dist > 8) {
                State.playerMapX += (dx / dist) * 18;
                State.playerMapY += (dy / dist) * 18;
                Engine.player.isMoving = true;
            } else {
                State.playerMapX = State.playerMapTargetX;
                State.playerMapY = State.playerMapTargetY;
                Engine.player.isMoving = false;
                State.playerMapTargetX = undefined;
                State.playerMapTargetY = undefined;

                if (State.targetNode) {
                    const node = State.targetNode;
                    State.targetNode = null;
                    State.selectedPeriod = node;
                    if (typeof window.triggerQuestDialogue === 'function') {
                        window.triggerQuestDialogue(node);
                    } else if (typeof window.openLessonModeSelector === 'function') {
                        window.openLessonModeSelector(node);
                    } else {
                        BattleManager.startBattle({ son: node.id, name: node.name });
                    }
                }
            }
        }

        // Centrer la caméra sur le joueur (en mode normal, sauf en exploration libre)
        if (State.playerMapX !== undefined && !State.freeExploreMode) {
            State.targetMenuScrollY = State.playerMapY - CONFIG.height / 2;
            const maxScroll = Math.max(0, yOffset - CONFIG.height);
            State.targetMenuScrollY = Math.max(0, Math.min(maxScroll, State.targetMenuScrollY));
        }

        State.menuScrollY += (State.targetMenuScrollY - State.menuScrollY) * 0.1;

        ctx.save();
        ctx.translate(0, -State.menuScrollY);

        // --- DESSIN DES ÉLÉMENTS GRAPHIQUES DE JEU D'AVENTURE ---
        const drawAdventureMountain = (mx, my, scale) => {
            ctx.save();
            ctx.translate(mx, my);
            ctx.scale(scale, scale);

            // Ombre au sol
            ctx.fillStyle = "rgba(0,0,0,0.25)";
            ctx.beginPath(); ctx.ellipse(0, 18, 55, 20, 0, 0, Math.PI * 2); ctx.fill();

            // Roche sombre (Silhouette craggy)
            ctx.fillStyle = "#3e2723";
            ctx.beginPath();
            ctx.moveTo(-45, 15);
            ctx.quadraticCurveTo(-20, -32, 0, -36);
            ctx.quadraticCurveTo(20, -32, 45, 15);
            ctx.closePath(); ctx.fill();

            // Crêtes et facettes éclairées (FF6 Style)
            ctx.fillStyle = "#5d4037";
            ctx.beginPath();
            ctx.moveTo(0, -36);
            ctx.lineTo(12, -12);
            ctx.lineTo(0, 15);
            ctx.lineTo(-18, 4);
            ctx.closePath(); ctx.fill();

            ctx.fillStyle = "#8d6e63";
            ctx.beginPath();
            ctx.moveTo(0, -36);
            ctx.lineTo(8, -22);
            ctx.lineTo(2, -8);
            ctx.closePath(); ctx.fill();

            // Sommet enneigé (Snow cap) pour les montagnes supérieures
            if (my > 1200) {
                ctx.fillStyle = "#ffffff";
                ctx.beginPath();
                ctx.moveTo(0, -36);
                ctx.lineTo(10, -16);
                ctx.lineTo(-10, -16);
                ctx.closePath(); ctx.fill();
            }

            // Petits sapins à la base pour habiller la montagne
            ctx.fillStyle = "#1b5e20";
            for (let sx = -30; sx <= 30; sx += 15) {
                ctx.beginPath();
                ctx.moveTo(sx, 8);
                ctx.lineTo(sx - 5, 18);
                ctx.lineTo(sx + 5, 18);
                ctx.closePath(); ctx.fill();
            }

            ctx.restore();
        };

        const drawAdventureTown = (tx, ty) => {
            ctx.save();
            ctx.translate(tx, ty);

            // Ombre
            ctx.fillStyle = "rgba(0,0,0,0.18)";
            ctx.fillRect(-22, -4, 44, 18);

            const houses = [
                { x: -13, y: -7, w: 13, h: 13, c: "#B0BEC5", r: "#E53935" }, // Rouge
                { x: 3, y: -11, w: 15, h: 15, c: "#CFD8DC", r: "#1E88E5" },  // Bleu
                { x: -4, y: 3, w: 11, h: 11, c: "#ECEFF1", r: "#F4511E" }   // Orange
            ];

            houses.forEach(h => {
                ctx.fillStyle = h.c;
                ctx.fillRect(h.x, h.y, h.w, h.h);
                ctx.fillStyle = h.r;
                ctx.beginPath();
                ctx.moveTo(h.x - 2, h.y);
                ctx.lineTo(h.x + h.w / 2, h.y - 7);
                ctx.lineTo(h.x + h.w + 2, h.y);
                ctx.closePath(); ctx.fill();

                // Porte
                ctx.fillStyle = "#37474F";
                ctx.fillRect(h.x + h.w / 2 - 2, h.y + h.h - 4, 3, 4);

                // Fenêtres allumées chaleureuses (Yellow light)
                ctx.fillStyle = "#FFF59D";
                ctx.fillRect(h.x + 2, h.y + 3, 2, 3);
                ctx.fillRect(h.x + h.w - 4, h.y + 3, 2, 3);
            });

            // Fumée de cheminée animée
            ctx.fillStyle = "rgba(180, 180, 180, 0.35)";
            const smokeOffset = (time * 8) % 18;
            ctx.beginPath();
            ctx.arc(10, -15 - smokeOffset, 4 - smokeOffset * 0.15, 0, Math.PI * 2);
            ctx.arc(6, -11 - smokeOffset * 0.6, 3 - smokeOffset * 0.1, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();
        };



        // --- FOND AVEC TEXTURE DE TERRAIN ---
        // 1. Fond général (dégradé pour les périodes 2 à 5)
        const bgGrad = ctx.createLinearGradient(0, 0, 0, yOffset);
        bgGrad.addColorStop(0, '#0a230d');    // Forêt Profonde (FFT style)
        bgGrad.addColorStop(0.3, '#143f1b');  // Forêt Claire
        bgGrad.addColorStop(0.45, '#F9A825'); // Plaines Ensoleillées
        bgGrad.addColorStop(0.65, '#b83b06'); // Plaines Rouges
        bgGrad.addColorStop(0.75, '#1e282d'); // Marais Mystique
        bgGrad.addColorStop(0.9, '#283593');  // Contreforts des Sommets
        bgGrad.addColorStop(1, '#0a0d3a');    // Sommets Cosmiques
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, -2000, CONFIG.width, yOffset + 4000);

        // 2. Parquet de la Chambre pour la Période 1 (y < 4100)
        ctx.fillStyle = "#F5EFEB"; // Sol crème de la chambre
        ctx.fillRect(0, -2000, CONFIG.width, 6100);

        // Lignes de parquet verticales
        ctx.strokeStyle = "#E6DDD8";
        ctx.lineWidth = 3;
        for (let px = 80; px < CONFIG.width; px += 160) {
            ctx.beginPath();
            ctx.moveTo(px, -2000);
            ctx.lineTo(px, 4100);
            ctx.stroke();
        }

        // 2.5 Sol Labo d'Inventions pour la Période 2 (y de 4100 à 7500)
        ctx.fillStyle = "#ECEFF1"; // Sol métallique gris clair
        ctx.fillRect(0, 4100, CONFIG.width, 3400);

        // Lignes de plaques de métal
        ctx.strokeStyle = "#B0BEC5";
        ctx.lineWidth = 4;
        for (let gx = 160; gx < CONFIG.width; gx += 320) {
            ctx.beginPath();
            ctx.moveTo(gx, 4100);
            ctx.lineTo(gx, 7500);
            ctx.stroke();
        }
        for (let gy = 4100; gy < 7500; gy += 240) {
            ctx.beginPath();
            ctx.moveTo(0, gy);
            ctx.lineTo(CONFIG.width, gy);
            ctx.stroke();
        }
        // Petits rivets dans les angles
        ctx.fillStyle = "#90A4AE";
        for (let gx = 160; gx < CONFIG.width; gx += 320) {
            for (let gy = 4100; gy < 7500; gy += 240) {
                ctx.beginPath();
                ctx.arc(gx - 8, gy - 8, 4, 0, Math.PI * 2);
                ctx.arc(gx + 8, gy - 8, 4, 0, Math.PI * 2);
                ctx.arc(gx - 8, gy + 8, 4, 0, Math.PI * 2);
                ctx.arc(gx + 8, gy + 8, 4, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // 2.7 Sol Zoo pour la Période 3 (y de 7500 à 10000)
        ctx.fillStyle = "#A5D6A7"; // Vert pelouse du zoo
        ctx.fillRect(0, 7500, CONFIG.width, 2500);

        // Enclos en sable pour les animaux
        ctx.fillStyle = "#FFE082";
        // Enclos 1 (Gauche)
        ctx.beginPath(); ctx.roundRect(100, 7800, 240, 180, 15); ctx.fill();
        ctx.strokeStyle = "#D7CCC8"; ctx.lineWidth = 3; ctx.stroke();
        // Enclos 2 (Droite)
        ctx.beginPath(); ctx.roundRect(CONFIG.width - 340, 8400, 240, 180, 15); ctx.fill();
        ctx.stroke();
        // Enclos 3 (Gauche)
        ctx.beginPath(); ctx.roundRect(100, 9000, 240, 180, 15); ctx.fill();
        ctx.stroke();

        // 2.9 Sol Labo de Robotique pour la Période 4 (y de 10000 à 12500)
        ctx.fillStyle = "#B0BEC5"; // Sol acier bleuté
        ctx.fillRect(0, 10000, CONFIG.width, 2500);

        // Lignes de plaques de métal
        ctx.strokeStyle = "#78909C";
        ctx.lineWidth = 4;
        for (let gx = 160; gx < CONFIG.width; gx += 320) {
            ctx.beginPath();
            ctx.moveTo(gx, 10000);
            ctx.lineTo(gx, 12500);
            ctx.stroke();
        }
        for (let gy = 10000; gy < 12500; gy += 240) {
            ctx.beginPath();
            ctx.moveTo(0, gy);
            ctx.lineTo(CONFIG.width, gy);
            ctx.stroke();
        }
        // Bandes de sécurité jaunes/noires sur les côtés
        ctx.fillStyle = "#FFD54F";
        ctx.fillRect(0, 10000, 40, 2500);
        ctx.fillRect(CONFIG.width - 40, 10000, 40, 2500);
        ctx.fillStyle = "#263238";
        for (let sy = 10000; sy < 12500; sy += 60) {
            ctx.beginPath();
            ctx.moveTo(0, sy);
            ctx.lineTo(40, sy + 30);
            ctx.lineTo(40, sy + 60);
            ctx.lineTo(0, sy + 30);
            ctx.closePath(); ctx.fill();

            ctx.beginPath();
            ctx.moveTo(CONFIG.width - 40, sy);
            ctx.lineTo(CONFIG.width, sy + 30);
            ctx.lineTo(CONFIG.width, sy + 60);
            ctx.lineTo(CONFIG.width - 40, sy + 30);
            ctx.closePath(); ctx.fill();
        }

        // 2.95 Sol Musée du Louvre pour la Période 5 (y de 12500 à 14500)
        ctx.fillStyle = "#EFEBE9"; // Dalles de la cour Napoléon (crème clair)
        ctx.fillRect(0, 12500, CONFIG.width, 2000);

        // Lignes de dalles
        ctx.strokeStyle = "#D7CCC8";
        ctx.lineWidth = 3.5;
        for (let gx = 100; gx < CONFIG.width; gx += 200) {
            ctx.beginPath();
            ctx.moveTo(gx, 12500);
            ctx.lineTo(gx, 14500);
            ctx.stroke();
        }
        for (let gy = 12500; gy < 14500; gy += 150) {
            ctx.beginPath();
            ctx.moveTo(0, gy);
            ctx.lineTo(CONFIG.width, gy);
            ctx.stroke();
        }

        // Dessiner des crayons de couleur éparpillés au sol
        const drawCrayon = (cx, cy, rotation, color) => {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(rotation);
            // Ombre portée du crayon
            ctx.fillStyle = "rgba(0,0,0,0.06)";
            ctx.fillRect(-2, 3, 28, 6);

            // Corps du crayon
            ctx.fillStyle = color;
            ctx.fillRect(0, 0, 20, 5);
            // Bois taillé (beige)
            ctx.fillStyle = "#E0C097";
            ctx.beginPath();
            ctx.moveTo(20, 0);
            ctx.lineTo(24, 2.5);
            ctx.lineTo(20, 5);
            ctx.closePath();
            ctx.fill();
            // Mine de couleur
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.moveTo(22, 1.5);
            ctx.lineTo(24, 2.5);
            ctx.lineTo(22, 3.5);
            ctx.closePath();
            ctx.fill();

            // Contour
            ctx.strokeStyle = "#2C3E50";
            ctx.lineWidth = 1.2;
            ctx.strokeRect(0, 0, 20, 5);
            ctx.beginPath();
            ctx.moveTo(20, 0); ctx.lineTo(24, 2.5); ctx.lineTo(20, 5);
            ctx.stroke();
            ctx.restore();
        };

        // Dessiner des feuilles de papier avec des dessins d'enfants
        const drawPaperDrawing = (px, py, rotation, drawType) => {
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(rotation);

            // Ombre de la feuille
            ctx.fillStyle = "rgba(0,0,0,0.05)";
            ctx.beginPath();
            ctx.roundRect(-42, -32, 84, 64, 4);
            ctx.fill();

            // Feuille blanche
            ctx.fillStyle = "#FFF";
            ctx.strokeStyle = "#1A1A1A";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.roundRect(-40, -30, 80, 60, 3);
            ctx.fill();
            ctx.stroke();

            // Dessin sur la feuille
            ctx.strokeStyle = "#37474F";
            ctx.lineWidth = 1.8;
            if (drawType === 0) {
                // Robot Timini dessiné par un enfant (très schématique)
                ctx.strokeStyle = "#0288D1"; // Bleu Timini
                ctx.strokeRect(-12, -8, 24, 20);
                ctx.strokeRect(-8, -20, 16, 12);
                ctx.beginPath();
                ctx.arc(-4, -14, 1.5, 0, Math.PI * 2);
                ctx.arc(4, -14, 1.5, 0, Math.PI * 2);
                ctx.stroke();
                ctx.beginPath(); ctx.moveTo(-3, -11); ctx.lineTo(3, -11); ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(-4, -20); ctx.lineTo(-7, -26);
                ctx.moveTo(4, -20); ctx.lineTo(7, -26);
                ctx.stroke();
                ctx.strokeStyle = "#37474F";
                ctx.beginPath();
                ctx.ellipse(0, 14, 14, 4, 0, 0, Math.PI * 2);
                ctx.stroke();
                ctx.fillStyle = "#E53935";
                ctx.beginPath();
                ctx.moveTo(18, -12);
                ctx.bezierCurveTo(18, -15, 14, -15, 14, -12);
                ctx.bezierCurveTo(14, -8, 18, -5, 18, -3);
                ctx.bezierCurveTo(18, -5, 22, -8, 22, -12);
                ctx.bezierCurveTo(22, -15, 18, -15, 18, -12);
                ctx.fill();
            } else if (drawType === 1) {
                // Téo et Timini se tenant par la main
                ctx.strokeStyle = "#FFB300"; // Téo
                ctx.beginPath();
                ctx.arc(-14, -12, 7, 0, Math.PI * 2);
                ctx.moveTo(-14, -5); ctx.lineTo(-14, 10);
                ctx.moveTo(-22, 2); ctx.lineTo(-6, 2);
                ctx.moveTo(-14, 10); ctx.lineTo(-20, 22);
                ctx.moveTo(-14, 10); ctx.lineTo(-8, 22);
                ctx.stroke();

                ctx.strokeStyle = "#0288D1"; // Timini
                ctx.strokeRect(-4, -6, 16, 14);
                ctx.strokeRect(0, -14, 8, 8);
                ctx.beginPath();
                ctx.moveTo(12, 2); ctx.lineTo(20, 2);
                ctx.moveTo(-4, 2); ctx.lineTo(-6, 2);
                ctx.moveTo(1, 8); ctx.lineTo(1, 16);
                ctx.moveTo(7, 8); ctx.lineTo(7, 16);
                ctx.stroke();

                ctx.strokeStyle = "#FF8F00";
                ctx.beginPath();
                ctx.arc(28, -18, 5, 0, Math.PI * 2);
                ctx.stroke();
                for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
                    ctx.beginPath();
                    ctx.moveTo(28 + Math.cos(a) * 7, -18 + Math.sin(a) * 7);
                    ctx.lineTo(28 + Math.cos(a) * 10, -18 + Math.sin(a) * 10);
                    ctx.stroke();
                }
            } else {
                ctx.strokeStyle = "#4CAF50"; // Fleur
                ctx.beginPath();
                ctx.moveTo(-20, 20); ctx.lineTo(-20, 0);
                ctx.stroke();
                ctx.fillStyle = "#FF80AB";
                ctx.beginPath(); ctx.arc(-20, 0, 5, 0, Math.PI * 2); ctx.fill();

                ctx.strokeStyle = "#E53935"; // Maison
                ctx.strokeRect(2, 0, 22, 20);
                ctx.beginPath();
                ctx.moveTo(0, 0); ctx.lineTo(13, -11); ctx.lineTo(26, 0); ctx.closePath();
                ctx.stroke();
            }

            ctx.restore();
        };

        const drawFloorScribble = (sx, sy, rotation, color, type) => {
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(rotation);
            ctx.strokeStyle = color;
            ctx.lineWidth = 2.2;
            ctx.lineCap = "round";
            ctx.lineJoin = "round";

            if (type === 0) {
                ctx.beginPath();
                ctx.moveTo(0, -18);
                ctx.lineTo(5, -5);
                ctx.lineTo(18, -5);
                ctx.lineTo(8, 3);
                ctx.lineTo(12, 16);
                ctx.lineTo(0, 8);
                ctx.lineTo(-12, 16);
                ctx.lineTo(-8, 3);
                ctx.lineTo(-18, -5);
                ctx.lineTo(-5, -5);
                ctx.closePath();
                ctx.stroke();
            } else if (type === 1) {
                ctx.strokeRect(-8, -8, 16, 16);
                ctx.strokeRect(-5, -16, 10, 8);
                ctx.beginPath();
                ctx.moveTo(-2, -12); ctx.lineTo(-1, -12);
                ctx.moveTo(2, -12); ctx.lineTo(3, -12);
                ctx.moveTo(-2, -10); ctx.quadraticCurveTo(0, -8, 2, -10);
                ctx.moveTo(-4, 8); ctx.lineTo(-6, 14); ctx.lineTo(-2, 18);
                ctx.moveTo(4, 8); ctx.lineTo(2, 14); ctx.lineTo(6, 18);
                ctx.stroke();
            } else {
                ctx.beginPath();
                ctx.arc(-10, 0, 8, Math.PI * 0.5, Math.PI * 1.5);
                ctx.arc(0, -6, 10, Math.PI, Math.PI * 2);
                ctx.arc(10, 0, 8, Math.PI * 1.5, Math.PI * 0.5);
                ctx.closePath();
                ctx.stroke();
            }
            ctx.restore();
        };

        // Dessiner les crayons éparpillés
        drawCrayon(340, 620, 0.4, "#FF1744");
        drawCrayon(360, 640, -0.6, "#29B6F6");
        drawCrayon(CONFIG.width - 320, 520, 1.2, "#FFCA28");
        drawCrayon(CONFIG.width - 340, 545, 0.2, "#66BB6A");
        drawCrayon(680, 1320, -0.8, "#AB47BC");
        drawCrayon(1250, 780, 0.5, "#FF7043");

        // Dessiner les dessins sur papier
        drawPaperDrawing(420, 800, 0.15, 0);
        drawPaperDrawing(CONFIG.width - 450, 1250, -0.1, 1);
        drawPaperDrawing(820, 1550, 0.05, 2);

        // Dessiner les gribouillages au sol
        drawFloorScribble(150, 680, -0.2, "rgba(224, 64, 251, 0.25)", 0);
        drawFloorScribble(CONFIG.width - 150, 720, 0.3, "rgba(3, 169, 244, 0.25)", 1);
        drawFloorScribble(520, 1150, 0.1, "rgba(255, 152, 0, 0.25)", 2);
        drawFloorScribble(1180, 1420, -0.3, "rgba(76, 175, 80, 0.25)", 0);

        // Tapis de la soirée pyjama (Bleu avec gélules blanches) sous les nœuds de P1
        nodes.forEach((n, idx) => {
            if (n.periode === 1 && idx % 2 === 0) {
                ctx.save();
                ctx.translate(n.x, n.y + 40);

                // Ombre du tapis
                ctx.fillStyle = "rgba(0, 0, 0, 0.08)";
                ctx.beginPath();
                ctx.ellipse(0, 8, 335, 170, 0, 0, Math.PI * 2);
                ctx.fill();

                // Tapis bleu
                ctx.fillStyle = "#0D47A1";
                ctx.beginPath();
                ctx.ellipse(0, 0, 330, 160, 0, 0, Math.PI * 2);
                ctx.fill();

                // Contour pointillé jaune/blanc
                ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
                ctx.lineWidth = 4;
                ctx.setLineDash([12, 10]);
                ctx.beginPath();
                ctx.ellipse(0, 0, 310, 145, 0, 0, Math.PI * 2);
                ctx.stroke();
                ctx.setLineDash([]);

                // Capsules blanches du tapis de la chambre
                ctx.fillStyle = "#FFFFFF";
                for (let rx = -270; rx <= 270; rx += 90) {
                    for (let ry = -110; ry <= 110; ry += 55) {
                        if (Math.hypot(rx / 2.2, ry) < 110) {
                            const shiftX = (Math.abs(ry) % 110 === 0) ? 25 : -25;
                            ctx.beginPath();
                            ctx.roundRect(rx + shiftX - 12, ry - 6, 24, 12, 6);
                            ctx.fill();
                        }
                    }
                }
                ctx.restore();
            }
        });

        // --- GÉNÉRATION D'UN GRAIN DE TEXTURE PROCEDURAL HAUTE DÉFINITION ---
        if (!Renderer.noisePattern && ctx) {
            const canvas = document.createElement('canvas');
            canvas.width = 128; canvas.height = 128;
            const c = canvas.getContext('2d');
            c.clearRect(0, 0, 128, 128);
            const imgData = c.createImageData(128, 128);
            for (let i = 0; i < imgData.data.length; i += 4) {
                const val = Math.random() * 255;
                imgData.data[i] = val;
                imgData.data[i + 1] = val;
                imgData.data[i + 2] = val;
                imgData.data[i + 3] = 6; // ~2.5% d'opacité pour un effet de grain papier/toile discret
            }
            c.putImageData(imgData, 0, 0);
            Renderer.noisePattern = ctx.createPattern(canvas, 'repeat');
        }
        if (Renderer.noisePattern) {
            ctx.fillStyle = Renderer.noisePattern;
            ctx.fillRect(0, -2000, CONFIG.width, yOffset + 4000);
        }

        // --- RELIEF CÔTIER ET OCÉANS (FF6 WORLD MAP GRAPHICS) ---
        // Océan gauche
        ctx.fillStyle = "#160a3a";
        ctx.fillRect(0, 4100, 115, yOffset - 4100 + 4000);
        // Océan droit
        ctx.fillStyle = "#160a3a";
        ctx.fillRect(CONFIG.width - 115, 4100, 115, yOffset - 4100 + 4000);

        // Rive sablonneuse
        ctx.strokeStyle = "#e5d59e";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(115, 4100); ctx.lineTo(115, yOffset + 2000);
        ctx.moveTo(CONFIG.width - 115, 4100); ctx.lineTo(CONFIG.width - 115, yOffset + 2000);
        ctx.stroke();

        // Vagues côtières blanches animées
        ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
        ctx.lineWidth = 1.5;
        for (let waveY = 4100; waveY < yOffset + 2000; waveY += 100) {
            const offsetL = Math.sin(time * 1.2 + waveY * 0.01) * 12;
            const offsetR = Math.cos(time * 1.2 + waveY * 0.01) * 12;

            // Vague océan gauche
            ctx.beginPath();
            ctx.moveTo(20 + offsetL, waveY);
            ctx.lineTo(50 + offsetL, waveY);
            ctx.stroke();

            // Vague océan droit
            ctx.beginPath();
            ctx.moveTo(CONFIG.width - 50 + offsetR, waveY + 50);
            ctx.lineTo(CONFIG.width - 20 + offsetR, waveY + 50);
            ctx.stroke();
        }



        // --- DÉCORATIONS DE LA CHAMBRE (PÉRIODE 1) ---
        // 1. Guirlande triangulaire au plafond (y de -100 à 120)
        ctx.save();
        ctx.strokeStyle = "#37474F";
        ctx.lineWidth = 3.5;
        const sections = 4;
        const widthPerSection = CONFIG.width / sections;
        for (let s = 0; s < sections; s++) {
            const startX = s * widthPerSection;
            const endX = (s + 1) * widthPerSection;
            const midX = (startX + endX) / 2;
            const startY = 10;
            const endY = 10;
            const sagY = 80 + Math.sin(time * 0.8 + s) * 5; // Balancement doux

            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.quadraticCurveTo(midX, sagY, endX, endY);
            ctx.stroke();

            // Drapeaux triangulaires suspendus
            const numFlags = 7;
            for (let f = 0; f <= numFlags; f++) {
                const t = f / numFlags;
                const fx = (1 - t) * (1 - t) * startX + 2 * (1 - t) * t * midX + t * t * endX;
                const fy = (1 - t) * (1 - t) * startY + 2 * (1 - t) * t * sagY + t * t * endY;

                const dx = 2 * (1 - t) * (midX - startX) + 2 * t * (endX - midX);
                const dy = 2 * (1 - t) * (sagY - startY) + 2 * t * (endY - sagY);
                const angle = Math.atan2(dy, dx);

                ctx.save();
                ctx.translate(fx, fy);
                ctx.rotate(angle);

                const colors = ["#FF5252", "#FFD740", "#40C4FF", "#69F0AE", "#E040FB"];
                ctx.fillStyle = colors[(s * 7 + f) % colors.length];
                ctx.strokeStyle = "#1A1A1A";
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(-15, 0);
                ctx.lineTo(15, 0);
                ctx.lineTo(0, 32);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                ctx.restore();
            }
        }
        ctx.restore();

        // 2. Lit de Téo (x = 220, y = 450)
        ctx.save();
        ctx.translate(220, 450);
        ctx.fillStyle = "rgba(0,0,0,0.12)";
        ctx.beginPath();
        ctx.ellipse(0, 80, 80, 18, 0, 0, Math.PI * 2);
        ctx.fill();

        // Tête de lit en bois
        ctx.fillStyle = "#A76D43";
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.roundRect(-75, -80, 150, 60, 8);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = "#BD8D66";
        ctx.beginPath();
        ctx.roundRect(-60, -70, 120, 40, 5);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = "#8D5329";
        ctx.fillRect(-80, -90, 12, 110);
        ctx.strokeRect(-80, -90, 12, 110);
        ctx.fillRect(68, -90, 12, 110);
        ctx.strokeRect(68, -90, 12, 110);
        ctx.beginPath(); ctx.arc(-74, -95, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(74, -95, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.fillStyle = "#E0F2F1";
        ctx.beginPath();
        ctx.roundRect(-68, -25, 136, 95, 8);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = "#1E88E5";
        ctx.beginPath();
        ctx.roundRect(-68, -5, 136, 75, 6);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#64B5F6";
        ctx.beginPath();
        ctx.roundRect(-68, -5, 136, 20, 4);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = "#FFCA28";
        ctx.beginPath();
        ctx.roundRect(-50, -45, 100, 32, 10);
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#FFB300";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-35, -35); ctx.lineTo(-25, -25);
        ctx.moveTo(-20, -35); ctx.lineTo(-10, -25);
        ctx.moveTo(25, -35); ctx.lineTo(35, -25);
        ctx.moveTo(10, -35); ctx.lineTo(20, -25);
        ctx.stroke();

        ctx.fillStyle = "#A76D43";
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.roundRect(-75, 70, 150, 25, 6);
        ctx.fill(); ctx.stroke();
        ctx.fillRect(-75, 50, 10, 30); ctx.strokeRect(-75, 50, 10, 30);
        ctx.fillRect(65, 50, 10, 30); ctx.strokeRect(65, 50, 10, 30);

        ctx.save();
        ctx.translate(15, 20);
        ctx.rotate(-0.2);
        ctx.fillStyle = "#D7CCC8";
        ctx.beginPath(); ctx.arc(0, -6, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(-10, -14, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(10, -14, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, 8, 14, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#F5F5F5";
        ctx.beginPath(); ctx.arc(0, -3, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(-4, -8, 2, 0, Math.PI);
        ctx.arc(4, -8, 2, 0, Math.PI);
        ctx.stroke();
        ctx.restore();
        ctx.restore();

        // 3. Bibliothèque thématique (x = CONFIG.width - 240, y = 900)
        ctx.save();
        ctx.translate(CONFIG.width - 240, 900);
        ctx.fillStyle = "rgba(0,0,0,0.12)";
        ctx.beginPath();
        ctx.roundRect(-75, 75, 150, 20, 5);
        ctx.fill();

        ctx.fillStyle = "#8D5329";
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.roundRect(-70, -110, 140, 185, 6);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = "#70401B";
        ctx.fillRect(-62, -102, 124, 169);

        ctx.fillStyle = "#A76D43";
        ctx.fillRect(-65, -45, 130, 10);
        ctx.strokeRect(-65, -45, 130, 10);
        ctx.fillRect(-65, 15, 130, 10);
        ctx.strokeRect(-65, 15, 130, 10);

        ctx.fillStyle = "#FFD54F";
        ctx.beginPath();
        ctx.moveTo(-45, -55); ctx.lineTo(-25, -55); ctx.lineTo(-35, -45); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#80DEEA";
        ctx.beginPath(); ctx.arc(-35, -67, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#FF3D00";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(-35, -67, 18, 5, -0.3, 0, Math.PI * 2); ctx.stroke();

        ctx.fillStyle = "#FF7043";
        ctx.beginPath();
        ctx.moveTo(25, -45); ctx.lineTo(45, -45);
        ctx.lineTo(41, -60); ctx.lineTo(29, -60);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#4CAF50";
        ctx.beginPath();
        ctx.ellipse(30, -68, 6, 9, -0.4, 0, Math.PI * 2);
        ctx.ellipse(40, -68, 6, 9, 0.4, 0, Math.PI * 2);
        ctx.ellipse(35, -72, 7, 11, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        const booksMid = [
            { w: 10, h: 42, c: "#E53935", offset: -55 },
            { w: 12, h: 46, c: "#1E88E5", offset: -44 },
            { w: 8, h: 38, c: "#4CAF50", offset: -31 },
            { w: 14, h: 48, c: "#FFB300", offset: -22 }
        ];
        booksMid.forEach(b => {
            ctx.fillStyle = b.c;
            ctx.fillRect(b.offset, -45 - b.h, b.w, b.h);
            ctx.strokeRect(b.offset, -45 - b.h, b.w, b.h);
            ctx.strokeStyle = "rgba(255,255,255,0.3)";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(b.offset + b.w / 2, -45 - b.h + 5);
            ctx.lineTo(b.offset + b.w / 2, -45 - 5);
            ctx.stroke();
        });

        ctx.save();
        ctx.translate(20, -45);
        ctx.rotate(0.3);
        ctx.fillStyle = "#8E24AA";
        ctx.fillRect(-6, -42, 11, 42);
        ctx.strokeRect(-6, -42, 11, 42);
        ctx.restore();

        ctx.fillStyle = "#00ACC1";
        ctx.fillRect(-50, 15 - 12, 45, 12);
        ctx.strokeRect(-50, 15 - 12, 45, 12);
        ctx.fillStyle = "#FF7043";
        ctx.fillRect(-46, 15 - 22, 38, 10);
        ctx.strokeRect(-46, 15 - 22, 38, 10);

        ctx.fillStyle = "#43A047";
        ctx.fillRect(10, 15 - 46, 14, 46);
        ctx.strokeRect(10, 15 - 46, 14, 46);

        ctx.fillStyle = "#FFF9C4";
        ctx.beginPath();
        ctx.roundRect(28, 15 - 12, 28, 11, 5);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#E53935";
        ctx.fillRect(40, 15 - 12, 4, 11);

        ctx.fillStyle = "#A76D43";
        ctx.fillRect(-62, 29, 124, 43);
        ctx.strokeRect(-62, 29, 124, 43);
        ctx.fillStyle = "#37474F";
        ctx.beginPath();
        ctx.arc(-30, 50, 5, 0, Math.PI * 2);
        ctx.arc(30, 50, 5, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.restore();

        // 4. Desserte de l'inventeur (x = CONFIG.width - 250, y = 1500)
        ctx.save();
        ctx.translate(CONFIG.width - 250, 1500);
        ctx.fillStyle = "rgba(0,0,0,0.12)";
        ctx.beginPath();
        ctx.roundRect(-60, 60, 120, 20, 6);
        ctx.fill();

        ctx.strokeStyle = "#37474F";
        ctx.lineWidth = 3.5;
        ctx.fillStyle = "#263238";
        ctx.beginPath(); ctx.arc(-42, 60, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(42, 60, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.strokeStyle = "#78909C";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-45, -55); ctx.lineTo(-45, 52);
        ctx.moveTo(45, -55); ctx.lineTo(45, 52);
        ctx.stroke();

        ctx.fillStyle = "#CFD8DC";
        ctx.strokeStyle = "#37474F";
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.roundRect(-55, -60, 110, 12, 3); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(-55, 3, 110, 12, 3); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#78909C";
        ctx.beginPath();
        ctx.moveTo(-52, -55);
        ctx.bezierCurveTo(-68, -55, -68, -30, -52, -30);
        ctx.stroke();

        ctx.fillStyle = "rgba(156, 39, 176, 0.7)";
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-32, -60);
        ctx.lineTo(-42, -78);
        ctx.lineTo(-22, -78);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#E0F7FA";
        ctx.fillRect(-35, -88, 6, 11);
        ctx.strokeRect(-35, -88, 6, 11);
        ctx.fillStyle = "#FFEB3B";
        const bubbleY1 = -76 - (time * 12) % 11;
        ctx.beginPath(); ctx.arc(-33, bubbleY1, 2, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = "rgba(76, 175, 80, 0.7)";
        ctx.beginPath();
        ctx.arc(0, -70, 10, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#E0F7FA";
        ctx.fillRect(-3, -87, 6, 10);
        ctx.strokeRect(-3, -87, 6, 10);

        ctx.fillStyle = "rgba(33, 150, 243, 0.7)";
        ctx.fillRect(22, -80, 14, 20);
        ctx.strokeRect(22, -80, 14, 20);

        ctx.save();
        ctx.translate(-15, 3);
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#1A1A1A";
        ctx.fillStyle = "#81C784";
        ctx.beginPath();
        ctx.moveTo(-10, -22);
        ctx.lineTo(6, -22);
        ctx.lineTo(6, -5);
        ctx.lineTo(16, 0);
        ctx.lineTo(12, 5);
        ctx.lineTo(-10, 5);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#FF9800";
        ctx.beginPath();
        ctx.moveTo(-6, 7);
        ctx.quadraticCurveTo(-15, 12, -6, 16);
        ctx.quadraticCurveTo(5, 20, -4, 25);
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.translate(25, -2);
        ctx.rotate(0.65);
        ctx.fillStyle = "#EF5350";
        ctx.fillRect(-3, -20, 6, 20);
        ctx.strokeRect(-3, -20, 6, 20);
        ctx.fillStyle = "#B0BEC5";
        ctx.beginPath();
        ctx.arc(0, -20, 8, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#CFD8DC";
        ctx.beginPath();
        ctx.arc(0, -20, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.restore();

        // 5. Cadre dessin de robot/nounours (x = 180, y = 1100)
        ctx.save();
        ctx.translate(180, 1100);
        ctx.fillStyle = "rgba(0,0,0,0.12)";
        ctx.beginPath();
        ctx.ellipse(0, 48, 48, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#5D4037";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, -35);
        ctx.lineTo(18, 45);
        ctx.stroke();

        ctx.fillStyle = "#A76D43";
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.roundRect(-40, -40, 80, 80, 6);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = "#FFFDE7";
        ctx.fillRect(-30, -30, 60, 60);
        ctx.strokeRect(-30, -30, 60, 60);

        ctx.fillStyle = "#80DEEA";
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 2;
        ctx.fillRect(-15, -12, 30, 24);
        ctx.strokeRect(-15, -12, 30, 24);

        ctx.fillStyle = "#FF8A80";
        ctx.beginPath();
        ctx.arc(-8, 2, 3, 0, Math.PI * 2);
        ctx.arc(8, 2, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#263238";
        ctx.beginPath();
        ctx.arc(-6, -3, 2, 0, Math.PI * 2);
        ctx.arc(6, -3, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#263238";
        ctx.beginPath();
        ctx.moveTo(-5, 7);
        ctx.lineTo(5, 7);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-8, -12); ctx.lineTo(-12, -22);
        ctx.moveTo(8, -12); ctx.lineTo(12, -22);
        ctx.stroke();
        ctx.fillStyle = "#FFD54F";
        ctx.beginPath();
        ctx.arc(-12, -22, 3.5, 0, Math.PI * 2);
        ctx.arc(12, -22, 3.5, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        ctx.strokeStyle = "#5D4037";
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(-35, 30); ctx.lineTo(-30, 48);
        ctx.moveTo(35, 30); ctx.lineTo(30, 48);
        ctx.stroke();
        ctx.restore();

        // --- RELIEFS ROCKEUX & MINI-VILLES D'AVENTURE ---
        const drawGears = (gx, gy, size, rotSpeed) => {
            ctx.save();
            ctx.translate(gx, gy);
            ctx.rotate(time * rotSpeed);
            ctx.fillStyle = "#FFB300"; // Laiton doré
            ctx.strokeStyle = "#1A1A1A";
            ctx.lineWidth = 3.5;
            ctx.beginPath(); ctx.arc(0, 0, size, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            const numTeeth = 8;
            for (let t = 0; t < numTeeth; t++) {
                ctx.save();
                ctx.rotate(t * (Math.PI * 2 / numTeeth));
                ctx.fillRect(-size * 0.2, -size * 1.3, size * 0.4, size * 0.6);
                ctx.strokeRect(-size * 0.2, -size * 1.3, size * 0.4, size * 0.6);
                ctx.restore();
            }
            ctx.fillStyle = "#37474F";
            ctx.beginPath(); ctx.arc(0, 0, size * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.restore();
        };

        const drawToastLauncher = (tx, ty) => {
            ctx.save();
            ctx.translate(tx, ty);
            ctx.fillStyle = "rgba(0,0,0,0.15)";
            ctx.beginPath(); ctx.ellipse(0, 50, 60, 15, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#E53935"; // Rouge
            ctx.strokeStyle = "#1A1A1A";
            ctx.lineWidth = 4;
            ctx.beginPath(); ctx.roundRect(-40, -10, 80, 55, 10); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = "#78909C";
            ctx.lineWidth = 8;
            const springY = -15 + Math.sin(time * 8) * 8;
            ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(0, springY); ctx.stroke();
            ctx.save();
            ctx.translate(0, springY - 20);
            ctx.fillStyle = "#FFE082";
            ctx.beginPath(); ctx.roundRect(-20, -10, 40, 20, 4); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#FFB300";
            ctx.beginPath(); ctx.roundRect(-20, -10, 40, 5, 2); ctx.fill();
            ctx.restore();
            ctx.restore();
        };

        const drawBubbler = (bx, by) => {
            ctx.save();
            ctx.translate(bx, by);
            ctx.fillStyle = "rgba(0,0,0,0.15)";
            ctx.beginPath(); ctx.ellipse(0, 50, 50, 12, 0, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = "#1A1A1A";
            ctx.lineWidth = 4;
            ctx.fillStyle = "rgba(129, 212, 250, 0.4)";
            ctx.beginPath();
            ctx.moveTo(-15, -30); ctx.lineTo(15, -30); ctx.lineTo(15, -15);
            ctx.lineTo(35, 30); ctx.lineTo(-35, 30); ctx.lineTo(-15, -15);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#00E676"; // Potion verte
            ctx.beginPath();
            ctx.moveTo(-28, 15); ctx.lineTo(28, 15); ctx.lineTo(33, 28); ctx.lineTo(-33, 28);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = "#FFFFFF";
            for (let b = 0; b < 3; b++) {
                const bubbleY = 22 - ((time * 25 + b * 15) % 35);
                const bubbleX = Math.sin(time * 3 + b) * 12;
                if (bubbleY > -28 && bubbleY < 25) {
                    ctx.beginPath(); ctx.arc(bubbleX, bubbleY, 3 + (b % 2), 0, Math.PI * 2); ctx.fill();
                }
            }
            ctx.restore();
        };

        const drawRoboArm = (rx, ry) => {
            ctx.save();
            ctx.translate(rx, ry);
            ctx.fillStyle = "#37474F";
            ctx.strokeStyle = "#1A1A1A";
            ctx.lineWidth = 4;
            ctx.beginPath(); ctx.roundRect(-30, 30, 60, 20, 6); ctx.fill(); ctx.stroke();
            ctx.save();
            ctx.translate(0, 30);
            const angle1 = -0.6 + Math.sin(time * 2.5) * 0.25;
            ctx.rotate(angle1);
            ctx.strokeStyle = "#78909C";
            ctx.lineWidth = 10;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -60); ctx.stroke();
            ctx.fillStyle = "#FF9100";
            ctx.beginPath(); ctx.arc(0, -60, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.translate(0, -60);
            const angle2 = 1.2 + Math.cos(time * 2.5) * 0.3;
            ctx.rotate(angle2);
            ctx.strokeStyle = "#B0BEC5";
            ctx.lineWidth = 7;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -50); ctx.stroke();
            ctx.fillStyle = "#37474F";
            ctx.beginPath(); ctx.arc(-10, -5, 6, 0, Math.PI * 2); ctx.arc(10, -5, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.restore();
            ctx.restore();
        };

        const drawZooFence = (fx, fy) => {
            ctx.save();
            ctx.translate(fx, fy);
            ctx.strokeStyle = "#8D6E63"; // Bois
            ctx.lineWidth = 5;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(-50, 15); ctx.lineTo(-50, 50);
            ctx.moveTo(50, 15); ctx.lineTo(50, 50);
            ctx.stroke();
            ctx.strokeStyle = "#BCAAA4";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(-50, 22); ctx.lineTo(50, 22);
            ctx.moveTo(-50, 38); ctx.lineTo(50, 38);
            ctx.stroke();
            ctx.restore();
        };

        const drawZooGiraffe = (gx, gy) => {
            ctx.save();
            ctx.translate(gx, gy);
            ctx.fillStyle = "rgba(0,0,0,0.12)";
            ctx.beginPath(); ctx.ellipse(0, 42, 35, 8, 0, 0, Math.PI * 2); ctx.fill();
            // Jambes
            ctx.strokeStyle = "#1A1A1A";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.moveTo(-15, 20); ctx.lineTo(-15, 42);
            ctx.moveTo(-7, 20); ctx.lineTo(-7, 42);
            ctx.moveTo(7, 20); ctx.lineTo(7, 42);
            ctx.moveTo(13, 20); ctx.lineTo(13, 42);
            ctx.stroke();
            // Corps
            ctx.fillStyle = "#FFD54F";
            ctx.beginPath(); ctx.roundRect(-20, 5, 36, 20, 5); ctx.fill(); ctx.stroke();
            // Taches de girafe
            ctx.fillStyle = "#A76D43";
            ctx.fillRect(-10, 8, 5, 5);
            ctx.fillRect(2, 12, 6, 6);
            // Cou et Tête (qui oscille)
            ctx.save();
            ctx.translate(10, 8);
            ctx.rotate(Math.sin(time * 2.5) * 0.08);
            ctx.fillStyle = "#FFD54F";
            ctx.beginPath(); ctx.roundRect(-4, -40, 8, 40, 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.ellipse(4, -40, 11, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#A76D43";
            ctx.fillRect(-2, -25, 4, 4);
            ctx.restore();
            ctx.restore();
        };

        const drawZooElephant = (ex, ey) => {
            ctx.save();
            ctx.translate(ex, ey);
            ctx.fillStyle = "rgba(0,0,0,0.12)";
            ctx.beginPath(); ctx.ellipse(0, 42, 45, 10, 0, 0, Math.PI * 2); ctx.fill();

            // Queue (gauche)
            ctx.strokeStyle = "#1A1A1A";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(-30, 10);
            ctx.quadraticCurveTo(-38, 15, -36, 25);
            ctx.stroke();

            // Jambes
            ctx.strokeStyle = "#1A1A1A";
            ctx.lineWidth = 8;
            ctx.beginPath();
            ctx.moveTo(-18, 20); ctx.lineTo(-18, 42);
            ctx.moveTo(-8, 20); ctx.lineTo(-8, 42);
            ctx.moveTo(6, 20); ctx.lineTo(6, 42);
            ctx.moveTo(16, 20); ctx.lineTo(16, 42);
            ctx.stroke();
            ctx.strokeStyle = "#90A4AE";
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(-18, 20); ctx.lineTo(-18, 41);
            ctx.moveTo(-8, 20); ctx.lineTo(-8, 41);
            ctx.moveTo(6, 20); ctx.lineTo(6, 41);
            ctx.moveTo(16, 20); ctx.lineTo(16, 41);
            ctx.stroke();

            // Corps
            ctx.fillStyle = "#90A4AE";
            ctx.strokeStyle = "#1A1A1A";
            ctx.lineWidth = 3.5;
            ctx.beginPath(); ctx.roundRect(-30, -5, 50, 32, 8); ctx.fill(); ctx.stroke();

            // Tête (droite)
            ctx.beginPath(); ctx.arc(15, 0, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#1A1A1A";
            ctx.beginPath(); ctx.arc(18, -4, 2, 0, Math.PI * 2); ctx.fill();

            // Oreille
            ctx.fillStyle = "#B0BEC5";
            ctx.beginPath(); ctx.ellipse(5, 0, 10, 14, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

            // Trompe qui balance et gicle
            ctx.save();
            ctx.translate(24, 4);
            const trunkSwing = Math.sin(time * 3) * 0.15;
            ctx.rotate(0.4 + trunkSwing);
            ctx.strokeStyle = "#90A4AE";
            ctx.lineWidth = 7;
            ctx.lineCap = "round";
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, 15, 5, 25); ctx.stroke();
            ctx.strokeStyle = "#1A1A1A";
            ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, 15, 5, 25); ctx.stroke();
            ctx.fillStyle = "#29B6F6";
            for (let w = 0; w < 2; w++) {
                const dropY = 25 + ((time * 20 + w * 15) % 25);
                const dropX = 5 + Math.sin(time * 5 + w) * 8;
                ctx.beginPath(); ctx.arc(dropX, dropY, 2.5, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
            ctx.restore();
        };

        const drawZooPanda = (px, py) => {
            ctx.save();
            ctx.translate(px, py);
            const bounce = Math.abs(Math.sin(time * 3.5)) * 12;
            ctx.translate(0, -bounce);
            ctx.fillStyle = "rgba(0,0,0,0.12)";
            ctx.beginPath(); ctx.ellipse(0, 42 + bounce, 35, 8 - bounce * 0.08, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#FFFFFF";
            ctx.strokeStyle = "#1A1A1A";
            ctx.lineWidth = 3.5;
            ctx.beginPath(); ctx.roundRect(-24, 0, 48, 36, 10); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#263238";
            ctx.beginPath(); ctx.roundRect(-26, 8, 12, 30, 4); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.roundRect(14, 8, 12, 30, 4); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath(); ctx.ellipse(0, -8, 20, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#263238";
            ctx.beginPath(); ctx.arc(-13, -20, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.arc(13, -20, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.ellipse(-7, -8, 5, 7, 0.2, 0, Math.PI * 2); ctx.fill();
            ctx.ellipse(7, -8, 5, 7, -0.2, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath(); ctx.arc(-7, -8, 2, 0, Math.PI * 2); ctx.arc(7, -8, 2, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        };

        nodes.forEach((n, idx) => {
            if (n.periode === 1) return; // Pas de montagnes/villages dans la chambre d'enfants
            const seed = n.id.charCodeAt(0) + idx;

            if (n.periode === 2) {
                // Labo d'inventions !
                if (idx % 3 === 0) {
                    drawRoboArm(n.x - 220, n.y);
                    drawGears(n.x + 220, n.y - 30, 24, 0.5);
                } else if (idx % 3 === 1) {
                    drawToastLauncher(n.x + 220, n.y);
                    drawGears(n.x - 220, n.y - 40, 18, -0.7);
                } else {
                    drawBubbler(n.x - 220, n.y);
                    drawGears(n.x + 220, n.y + 20, 20, 0.4);
                }
            } else if (n.periode === 3) {
                // Zoo !
                if (idx % 3 === 0) {
                    drawZooGiraffe(n.x - 220, n.y);
                    drawZooFence(n.x - 220, n.y);
                } else if (idx % 3 === 1) {
                    drawZooElephant(n.x + 220, n.y);
                    drawZooFence(n.x + 220, n.y);
                } else {
                    drawZooPanda(n.x - 220, n.y);
                    drawZooFence(n.x - 220, n.y);
                }
            } else if (n.periode === 4) {
                // Labo de robotique !
                const drawRoboComputer = (cx, cy) => {
                    ctx.save();
                    ctx.translate(cx, cy);
                    ctx.fillStyle = "rgba(0,0,0,0.15)";
                    ctx.beginPath(); ctx.ellipse(0, 40, 45, 10, 0, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = "#37474F";
                    ctx.strokeStyle = "#1A1A1A";
                    ctx.lineWidth = 3.5;
                    ctx.fillRect(-15, 20, 30, 20);
                    ctx.strokeRect(-15, 20, 30, 20);
                    ctx.fillRect(-25, 35, 50, 6);
                    ctx.strokeRect(-25, 35, 50, 6);
                    ctx.fillStyle = "#455A64";
                    ctx.beginPath(); ctx.roundRect(-40, -25, 80, 50, 6); ctx.fill(); ctx.stroke();
                    ctx.fillStyle = "#1B5E20";
                    ctx.beginPath(); ctx.roundRect(-34, -20, 68, 38, 4); ctx.fill();
                    ctx.strokeStyle = "#69F0AE";
                    ctx.lineWidth = 2.5;
                    ctx.beginPath();
                    for (let sx = -30; sx <= 30; sx += 3) {
                        const sy = Math.sin(time * 8 + sx * 0.2) * 10;
                        if (sx === -30) ctx.moveTo(sx, sy);
                        else ctx.lineTo(sx, sy);
                    }
                    ctx.stroke();
                    ctx.restore();
                };

                const drawRoboAssembly = (ax, ay) => {
                    ctx.save();
                    ctx.translate(ax, ay);
                    ctx.fillStyle = "rgba(0,0,0,0.15)";
                    ctx.beginPath(); ctx.ellipse(0, 50, 50, 12, 0, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = "#546E7A";
                    ctx.strokeStyle = "#1A1A1A";
                    ctx.lineWidth = 4;
                    ctx.beginPath(); ctx.roundRect(-30, 30, 60, 18, 4); ctx.fill(); ctx.stroke();
                    ctx.beginPath(); ctx.roundRect(-30, -50, 60, 15, 4); ctx.fill(); ctx.stroke();
                    ctx.fillStyle = "rgba(128, 222, 234, 0.25)";
                    ctx.fillRect(-25, -35, 50, 65);
                    ctx.strokeRect(-25, -35, 50, 65);
                    ctx.save();
                    ctx.translate(0, -10 + Math.sin(time * 3) * 6);
                    ctx.fillStyle = "#B0BEC5";
                    ctx.beginPath(); ctx.roundRect(-15, -15, 30, 24, 4); ctx.fill(); ctx.stroke();
                    ctx.fillStyle = "#FF1744";
                    ctx.beginPath(); ctx.arc(-6, -5, 2.5, 0, Math.PI * 2); ctx.arc(6, -5, 2.5, 0, Math.PI * 2); ctx.fill();
                    ctx.restore();
                    ctx.restore();
                };

                const drawRoboConveyor = (cx, cy) => {
                    ctx.save();
                    ctx.translate(cx, cy);
                    ctx.fillStyle = "#37474F";
                    ctx.strokeStyle = "#1A1A1A";
                    ctx.lineWidth = 4;
                    ctx.beginPath(); ctx.roundRect(-60, 20, 120, 15, 4); ctx.fill(); ctx.stroke();
                    ctx.strokeStyle = "#263238";
                    ctx.lineWidth = 3;
                    const treadOffset = (time * 40) % 30;
                    for (let tx = -50 + treadOffset; tx < 60; tx += 30) {
                        if (tx > -55 && tx < 55) {
                            ctx.beginPath(); ctx.moveTo(tx, 20); ctx.lineTo(tx - 5, 35); ctx.stroke();
                        }
                    }
                    ctx.save();
                    ctx.translate(((time * 30) % 90) - 45, 10);
                    ctx.fillStyle = "#CFD8DC";
                    ctx.strokeStyle = "#1A1A1A";
                    ctx.lineWidth = 3;
                    ctx.beginPath(); ctx.roundRect(-8, -15, 16, 25, 4); ctx.fill(); ctx.stroke();
                    ctx.fillStyle = "#FFB300";
                    ctx.beginPath(); ctx.arc(0, 10, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                    ctx.restore();
                    ctx.restore();
                };

                if (idx % 3 === 0) {
                    drawRoboComputer(n.x - 220, n.y);
                } else if (idx % 3 === 1) {
                    drawRoboAssembly(n.x + 220, n.y);
                } else {
                    drawRoboConveyor(n.x - 220, n.y);
                }
            } else if (n.periode === 5) {
                // Louvre et Égypte !
                const drawLouvrePyramid = (px, py, scale) => {
                    ctx.save();
                    ctx.translate(px, py);
                    ctx.scale(scale, scale);
                    ctx.fillStyle = "rgba(0,0,0,0.15)";
                    ctx.beginPath();
                    ctx.moveTo(-60, 40); ctx.lineTo(60, 40); ctx.lineTo(0, 55); ctx.closePath(); ctx.fill();
                    ctx.strokeStyle = "#1A1A1A";
                    ctx.lineWidth = 3.5;
                    ctx.fillStyle = "rgba(178, 235, 242, 0.35)";
                    ctx.beginPath();
                    ctx.moveTo(0, -60); ctx.lineTo(-50, 30); ctx.lineTo(0, 40);
                    ctx.closePath(); ctx.fill(); ctx.stroke();
                    ctx.fillStyle = "rgba(128, 222, 234, 0.45)";
                    ctx.beginPath();
                    ctx.moveTo(0, -60); ctx.lineTo(50, 30); ctx.lineTo(0, 40);
                    ctx.closePath(); ctx.fill(); ctx.stroke();
                    ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
                    ctx.lineWidth = 1.5;
                    for (let i = 1; i < 4; i++) {
                        const t = i / 4;
                        ctx.beginPath();
                        ctx.moveTo(-50 * t, 30 * t + (1 - t) * -60);
                        ctx.lineTo(0, 40 * t + (1 - t) * -60);
                        ctx.lineTo(50 * t, 30 * t + (1 - t) * -60);
                        ctx.stroke();
                    }
                    ctx.restore();
                };

                const drawLouvreEgypt = (ex, ey) => {
                    ctx.save();
                    ctx.translate(ex, ey);
                    ctx.fillStyle = "rgba(0,0,0,0.15)";
                    ctx.beginPath(); ctx.ellipse(0, 40, 50, 10, 0, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = "#FFC107";
                    ctx.strokeStyle = "#1A1A1A";
                    ctx.lineWidth = 4;
                    ctx.beginPath(); ctx.roundRect(-25, 10, 50, 30, 4); ctx.fill(); ctx.stroke();
                    ctx.fillStyle = "#FFE082";
                    ctx.beginPath();
                    ctx.moveTo(-20, 10);
                    ctx.quadraticCurveTo(-15, -15, 0, -25);
                    ctx.quadraticCurveTo(15, -15, 20, 10);
                    ctx.closePath(); ctx.fill(); ctx.stroke();
                    ctx.fillStyle = "#0D47A1";
                    ctx.fillRect(-12, -10, 5, 20);
                    ctx.fillRect(7, -10, 5, 20);
                    ctx.beginPath(); ctx.roundRect(-40, 20, 20, 20, 4); ctx.fill(); ctx.stroke();
                    ctx.restore();
                };

                if (idx % 2 === 0) {
                    drawLouvrePyramid(n.x - 220, n.y, 0.9);
                    drawLouvreEgypt(n.x + 220, n.y - 20);
                } else {
                    drawLouvrePyramid(n.x + 220, n.y, 0.9);
                    drawLouvreEgypt(n.x - 220, n.y - 20);
                }
            } else {
                // Autres périodes : montagnes et villes
                if (seed % 2 === 0) {
                    drawAdventureMountain(n.x - 230, n.y + 30, 0.85 + (seed % 3) * 0.1);
                } else {
                    drawAdventureTown(n.x + 230, n.y - 40);
                }
            }
        });

        // 1. MONTAGNES LOINTAINES AVEC EFFET PARALLAXE (Atmosphère JRPG 3D - Remaster)
        for (let m = 0; m < 3; m++) {
            const mSeed = m * 750;
            const scrollSpeed = 0.15 + m * 0.12;
            const yScroll = State.menuScrollY * scrollSpeed;
            ctx.save();
            ctx.translate(0, -yScroll);

            // Choix des couleurs rétro-HD JRPG atmosphériques
            if (m === 0) {
                // Montagnes lointaines (Violet brumeux)
                ctx.fillStyle = "rgba(74, 20, 140, 0.15)";
            } else if (m === 1) {
                // Montagnes moyennes (Bleu profond royal)
                ctx.fillStyle = "rgba(26, 35, 126, 0.2)";
            } else {
                // Montagnes proches (Vert-bleu sombre sylvestre)
                ctx.fillStyle = "rgba(13, 71, 161, 0.28)";
            }

            ctx.beginPath();
            ctx.moveTo(-100, yOffset - 200);

            // Algorithme de génération de pics escarpés avec facettes angulaires (FF6 Style)
            for (let mx = -50; mx <= CONFIG.width + 100; mx += 80) {
                const peakHeight = 220 - m * 50;
                const baseHeight = yOffset - 600 - m * 140;

                // Forme pointue rocheuse
                const noise = Math.abs(Math.sin(mx * 0.004 + mSeed)) * peakHeight +
                    Math.cos(mx * 0.015 + mSeed * 1.5) * 40;
                const my = baseHeight - noise;

                ctx.lineTo(mx, my);


            }

            ctx.lineTo(CONFIG.width + 200, yOffset + 2000);
            ctx.lineTo(-100, yOffset + 2000);
            ctx.closePath();
            ctx.fill();

            // Ajouter des lueurs de brume entre les couches de montagnes
            const mistGrad = ctx.createLinearGradient(0, yOffset - 800, 0, yOffset + 500);
            mistGrad.addColorStop(0, "rgba(106, 27, 154, 0.0)");
            mistGrad.addColorStop(0.5, `rgba(13, 14, 60, ${0.05 + m * 0.03})`);
            mistGrad.addColorStop(1, "rgba(0, 0, 10, 0.3)");
            ctx.fillStyle = mistGrad;
            ctx.fillRect(0, yOffset - 900, CONFIG.width, 2000);

            ctx.restore();
        }

        // 2. BRUME / NUAGES PROCEDURAUX EN MOUVEMENT (Look Haute Qualité)
        ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
        for (let c = 0; c < 6; c++) {
            const seed = c * 432.1;
            const cx = (seed + time * 12) % (CONFIG.width + 500) - 250;
            const cy = (seed * 1.5) % (yOffset + 400);
            ctx.beginPath();
            ctx.ellipse(cx, cy, 160, 35, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        // --- DESSIN DES DIAGONALES DE GRASS / RIDGE (DÉTAILS FINS DE DÉCORS) ---
        ctx.strokeStyle = "rgba(255,255,255,0.03)";
        ctx.lineWidth = 2;
        for (let l = -1000; l < yOffset + 1000; l += 80) {
            ctx.beginPath();
            ctx.moveTo(0, l);
            ctx.lineTo(CONFIG.width, l + 200);
            ctx.stroke();
        }

        // --- DESSIN DE LA ROUTE PAVÉE ROYALE (COBBLESTONE - EFFET INDIVIDUEL ULTRA PREMIUM) ---
        const drawSmoothPath = () => {
            ctx.beginPath();
            ctx.moveTo(nodes[0].x, nodes[0].y);
            for (let ni = 1; ni < nodes.length - 1; ni++) {
                const mx = (nodes[ni].x + nodes[ni + 1].x) / 2;
                const my = (nodes[ni].y + nodes[ni + 1].y) / 2;
                ctx.quadraticCurveTo(nodes[ni].x, nodes[ni].y, mx, my);
            }
            const last = nodes[nodes.length - 1];
            ctx.lineTo(last.x, last.y);
        };

        // 1. Ombre profonde au sol (halo sombre pour le relief)
        ctx.strokeStyle = "rgba(0,0,0,0.5)";
        ctx.lineWidth = 66;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        drawSmoothPath();
        ctx.stroke();

        // 2. Base de terre battue et graviers (Brun terre chaud)
        ctx.strokeStyle = "#433422";
        ctx.lineWidth = 56;
        drawSmoothPath();
        ctx.stroke();

        // 3. Bordures sombres de la route (Look délimité rétro)
        ctx.strokeStyle = "#2b1c15";
        ctx.lineWidth = 50;
        drawSmoothPath();
        ctx.stroke();

        // 4. Pavés de base 1 (Gris Ardoise moyen) - pavés rectangulaires rétro
        ctx.strokeStyle = "#5a5e6b";
        ctx.lineWidth = 44;
        ctx.lineCap = "butt";
        ctx.setLineDash([16, 8]);
        drawSmoothPath();
        ctx.stroke();

        // 5. Pavés de base 2 (Gris granit clair) - décalés
        ctx.strokeStyle = "#808696";
        ctx.lineWidth = 38;
        ctx.lineDashOffset = 12;
        ctx.setLineDash([14, 10]);
        drawSmoothPath();
        ctx.stroke();

        // 6. Pavés de base 3 (Gris chaud ocre) - variété de couleur typique JRPG
        ctx.strokeStyle = "#6d6052";
        ctx.lineWidth = 32;
        ctx.lineDashOffset = 6;
        ctx.setLineDash([10, 14]);
        drawSmoothPath();
        ctx.stroke();

        // 7. Joints sombres inter-pavés
        ctx.strokeStyle = "#1b191c";
        ctx.lineWidth = 42;
        ctx.lineDashOffset = 4;
        ctx.setLineDash([2, 10]);
        drawSmoothPath();
        ctx.stroke();

        // 8. Mousse forestière dans les joints (Touches de vert)
        ctx.strokeStyle = "rgba(46, 125, 50, 0.4)";
        ctx.lineWidth = 44;
        ctx.lineCap = "round";
        ctx.lineDashOffset = 8;
        ctx.setLineDash([4, 20]);
        drawSmoothPath();
        ctx.stroke();

        // 9. Éclats de lumière discrets sur les arêtes des pierres
        ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
        ctx.lineWidth = 26;
        ctx.lineCap = "butt";
        ctx.lineDashOffset = 15;
        ctx.setLineDash([2, 22]);
        drawSmoothPath();
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.lineDashOffset = 0;
        ctx.lineCap = "butt";

        // 10. EFFET PARTICULAIRE : LUCIOLES ET POUSSIÈRE LUMINEUSE
        ctx.save();
        ctx.fillStyle = "rgba(255, 235, 59, 0.55)";
        for (let p = 0; p < 18; p++) {
            const pSeed = p * 133.7;
            const px = (pSeed + time * 12) % (CONFIG.width - 240) + 120;
            const py = (pSeed * 2.7 + Math.sin(time * 0.7 + pSeed) * 40) % (yOffset + 200);
            const size = 1.5 + Math.sin(time * 2.5 + pSeed) * 1.0;
            if (size > 0.4) {
                ctx.beginPath();
                ctx.arc(px, py, size, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        ctx.restore();


        // --- DÉCORS DE MAP ---
        this.drawMapDecorations(nodes, time);

        // --- DESSIN DES NOEUDS (ALTARS / MONUMENTS MAGIQUES) ---
        nodes.forEach((n, i) => {
            const isUnlocked = ProgressionManager.isSoundUnlocked(n.id);
            const isNext = !State.masteredSounds.includes(n.id.toLowerCase()) &&
                (i === 0 || State.masteredSounds.includes(nodes[i - 1].id.toLowerCase()));
            const isSelected = State.selectedPeriod && State.selectedPeriod.id === n.id;

            ctx.save();
            ctx.translate(n.x, n.y);

            // 1. Ombre portée diffuse au sol
            ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
            ctx.beginPath();
            ctx.ellipse(0, 24, 90, 38, 0, 0, Math.PI * 2);
            ctx.fill();

            // 2. Cercles rotatifs
            if (isUnlocked) {
                // Cercle externe (sens horaire)
                ctx.save();
                ctx.rotate(time * 0.25);
                ctx.strokeStyle = isNext ? "rgba(255, 215, 0, 0.55)" : "rgba(255, 255, 255, 0.22)";
                ctx.lineWidth = 1.8;
                ctx.setLineDash([20, 15, 5, 15]);
                ctx.beginPath(); ctx.arc(0, 0, 90, 0, Math.PI * 2); ctx.stroke();
                ctx.restore();

                // Cercle interne (sens anti-horaire)
                ctx.save();
                ctx.rotate(-time * 0.35);
                ctx.strokeStyle = isNext ? "rgba(255, 193, 7, 0.45)" : "rgba(255, 255, 255, 0.15)";
                ctx.lineWidth = 1.2;
                ctx.setLineDash([8, 12]);
                ctx.beginPath(); ctx.arc(0, 0, 80, 0, Math.PI * 2); ctx.stroke();
                ctx.restore();
            }

            // Faisceau de lumière volumétrique (God Ray)
            if (isNext) {
                const glowGrad = ctx.createLinearGradient(0, 0, 0, -280);
                const rayAlpha = 0.15 + Math.sin(time * 2.5) * 0.05;
                glowGrad.addColorStop(0, `rgba(255, 215, 0, ${rayAlpha})`);
                glowGrad.addColorStop(0.5, `rgba(255, 236, 179, ${rayAlpha * 0.6})`);
                glowGrad.addColorStop(1, `rgba(255, 255, 255, 0)`);

                ctx.fillStyle = glowGrad;
                ctx.beginPath();
                ctx.moveTo(-50, 0);
                ctx.lineTo(-28, -280);
                ctx.lineTo(28, -280);
                ctx.lineTo(50, 0);
                ctx.closePath();
                ctx.fill();
            }

            // 3. Dessin du Macaron Circulaire Géant (Style Mario Land 2)
            const radius = 62;
            const centerY = -16;

            // Ombre portée du macaron
            ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
            ctx.beginPath();
            ctx.arc(0, centerY + 8, radius, 0, Math.PI * 2);
            ctx.fill();

            // Bordure extérieure en or ou pierre sombre
            const borderGrad = ctx.createLinearGradient(0, centerY - radius, 0, centerY + radius);
            if (isUnlocked) {
                borderGrad.addColorStop(0, "#FFE082"); // Or clair
                borderGrad.addColorStop(0.5, "#FFB300"); // Or
                borderGrad.addColorStop(1, "#FF6F00"); // Bronze
            } else {
                borderGrad.addColorStop(0, "#CFD8DC"); // Gris pierre clair
                borderGrad.addColorStop(1, "#546E7A"); // Gris pierre foncé
            }
            ctx.fillStyle = borderGrad;
            ctx.beginPath();
            ctx.arc(0, centerY, radius, 0, Math.PI * 2);
            ctx.fill();

            // Cercle intérieur (Couleur Biome)
            const innerGrad = ctx.createRadialGradient(0, centerY, 10, 0, centerY, radius - 7);
            if (isUnlocked) {
                innerGrad.addColorStop(0, n.beach);
                innerGrad.addColorStop(1, n.color);
            } else {
                innerGrad.addColorStop(0, "#90A4AE");
                innerGrad.addColorStop(1, "#37474F");
            }
            ctx.fillStyle = innerGrad;
            ctx.beginPath();
            ctx.arc(0, centerY, radius - 7, 0, Math.PI * 2);
            ctx.fill();

            // Filet runique intérieur
            ctx.strokeStyle = isNext ? "#FFD54F" : "rgba(255,255,255,0.2)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, centerY, radius - 15, 0, Math.PI * 2);
            ctx.stroke();

            // 6. Affichage de la lettre / ID ou Cadenas (Très gros et lisible)
            ctx.fillStyle = isUnlocked ? "#FFFFFF" : "rgba(255,255,255,0.4)";
            ctx.shadowColor = "rgba(0, 0, 0, 0.7)";
            ctx.shadowBlur = 6;

            if (isUnlocked) {
                ctx.font = "bold 52px 'Comic Sans MS'";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText(n.id.toUpperCase(), 0, centerY - 2);
            } else {
                ctx.font = "bold 42px 'Comic Sans MS'";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText("🔒", 0, centerY - 2);
            }
            ctx.shadowBlur = 0; // Reset shadow

            // 7. Panneau de texte de la notion
            if (isNext || isSelected) {
                // Fond de bulle double bordure
                ctx.fillStyle = "rgba(10, 14, 40, 0.88)";
                ctx.strokeStyle = isNext ? "#FFD54F" : "rgba(255,255,255,0.45)";
                ctx.lineWidth = 2;

                const textWidth = ctx.measureText(n.name).width + 30;
                ctx.beginPath();
                ctx.roundRect(-textWidth / 2 - 15, -145, textWidth + 30, 36, 0);
                ctx.fill();
                ctx.stroke();

                ctx.strokeStyle = "#000000";
                ctx.lineWidth = 1;
                ctx.strokeRect(-textWidth / 2 - 12, -142, textWidth + 24, 30);

                // Texte de la notion
                ctx.fillStyle = isNext ? "#FFD54F" : "#FFFFFF";
                ctx.font = "bold 20px 'Comic Sans MS'";
                ctx.fillText(n.name, 0, -127);
            }

            // Le personnage n'est plus dessiné dans la boucle des nœuds mais à sa coordonnée fluide globale ci-dessous

            ctx.restore();
            n.worldX = n.x; n.worldY = n.y;
        });

        // Dessiner le personnage joueur à sa coordonnée fluide sur la carte
        if (State.playerMapX !== undefined) {
            ctx.save();
            ctx.translate(State.playerMapX, State.playerMapY - 100);
            ctx.scale(2.5, 2.5);
            Renderer.drawPlayer(0, 0, time, 'front');
            ctx.restore();
        }

        // --- PARTICULES FÉÉRIQUES FLOTTANTES (FINESSE & VIE) ---
        ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
        for (let p = 0; p < 25; p++) {
            const pSeed = p * 123.45;
            const px = (pSeed + time * 30) % CONFIG.width;
            const py = (pSeed * 1.7 + time * 15) % (yOffset + 500);

            const radius = 2 + Math.abs(Math.sin(time + pSeed)) * 3;
            const pulseGlow = ctx.createRadialGradient(px, py, 0, px, py, radius * 3);
            pulseGlow.addColorStop(0, "rgba(255, 253, 220, 0.8)");
            pulseGlow.addColorStop(0.4, "rgba(255, 215, 0, 0.3)");
            pulseGlow.addColorStop(1, "rgba(255, 215, 0, 0)");

            ctx.fillStyle = pulseGlow;
            ctx.beginPath();
            ctx.arc(px, py, radius * 3, 0, Math.PI * 2);
            ctx.fill();
        }



        ctx.restore();

        // --- EFFET DE VIGNETTAGE ATMOSPHÉRIQUE ---
        const vig = ctx.createRadialGradient(CONFIG.width / 2, CONFIG.height / 2, CONFIG.width * 0.3, CONFIG.width / 2, CONFIG.height / 2, CONFIG.width * 0.8);
        vig.addColorStop(0, "rgba(0,0,0,0)");
        vig.addColorStop(1, "rgba(0,0,0,0.5)");
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

        State.pathNodes = nodes;
    },

    drawMapDecorations(nodes, time) {
        if (!nodes || nodes.length < 2) return;

        // Algorithme géométrique pour éviter de placer des arbres, buissons ou ruines sur la route ou les autels
        const isCloseToRoad = (px, py) => {
            const checkDist = (x1, y1, x2, y2) => {
                const dx = x2 - x1;
                const dy = y2 - y1;
                if (dx === 0 && dy === 0) return Math.hypot(px - x1, py - y1);
                let t = ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy);
                t = Math.max(0, Math.min(1, t));
                const projX = x1 + t * dx;
                const projY = y1 + t * dy;
                return Math.hypot(px - projX, py - projY);
            };

            let currentX = nodes[0].x;
            let currentY = nodes[0].y;

            for (let ni = 1; ni < nodes.length - 1; ni++) {
                const mx = (nodes[ni].x + nodes[ni + 1].x) / 2;
                const my = (nodes[ni].y + nodes[ni + 1].y) / 2;

                const cx = nodes[ni].x;
                const cy = nodes[ni].y;

                let prevX = currentX;
                let prevY = currentY;
                // Échantillonner la courbe quadratique de Bézier en 5 segments
                for (let step = 1; step <= 5; step++) {
                    const t = step / 5;
                    const bx = (1 - t) * (1 - t) * currentX + 2 * (1 - t) * t * cx + t * t * mx;
                    const by = (1 - t) * (1 - t) * currentY + 2 * (1 - t) * t * cy + t * t * my;

                    if (checkDist(prevX, prevY, bx, by) < 55) {
                        return true;
                    }
                    prevX = bx;
                    prevY = by;
                }

                currentX = mx;
                currentY = my;
            }

            const last = nodes[nodes.length - 1];
            if (checkDist(currentX, currentY, last.x, last.y) < 55) {
                return true;
            }

            // Éviter d'apparaître directement sur les autels ou trop près d'eux
            for (let ni = 0; ni < nodes.length; ni++) {
                if (Math.hypot(px - nodes[ni].x, py - nodes[ni].y) < 75) {
                    return true;
                }
            }

            return false;
        };

        nodes.forEach((n, i) => {
            const seed = n.id.charCodeAt(0) + i;
            const decorCount = 8; // Augmenté pour plus de densité

            for (let j = 0; j < decorCount; j++) {
                const angle = (seed * (j + 1) * 1.45) % (Math.PI * 2);
                const dist = 140 + (seed * (j + 2) % 130);
                const dx = n.x + Math.cos(angle) * dist;
                const dy = n.y + Math.sin(angle) * dist;

                if (dx < 60 || dx > CONFIG.width - 60) continue;

                // Clear de la route pavée et des autels
                if (isCloseToRoad(dx, dy)) continue;

                ctx.save();
                ctx.translate(dx, dy);

                // Animation de balancement organique dans le vent
                const windSway = Math.sin(time * 1.6 + dx * 0.02 + dy * 0.01) * 0.07;
                ctx.rotate(windSway);

                // 1. Ombre de l'élément au sol
                ctx.fillStyle = "rgba(0,0,0,0.22)";
                ctx.beginPath();
                ctx.ellipse(0, 14, 22, 7, 0, 0, Math.PI * 2);
                ctx.fill();

                // 2. Dessin selon le biome
                if (n.periode === 1) { // Biome Chambre & Forêt de la Période 1
                    if (n.y < 1200) { // Jouets de la soirée pyjama
                        const toyType = (seed + j) % 6;
                        ctx.save();
                        if (toyType === 0) {
                            ctx.fillStyle = "#8D6E63";
                            ctx.beginPath(); ctx.arc(0, -5, 18, 0, Math.PI * 2); ctx.fill();
                            ctx.beginPath(); ctx.arc(-14, -18, 7, 0, Math.PI * 2); ctx.fill();
                            ctx.beginPath(); ctx.arc(14, -18, 7, 0, Math.PI * 2); ctx.fill();
                            ctx.fillStyle = "#FFCDD2";
                            ctx.beginPath(); ctx.arc(-14, -18, 4, 0, Math.PI * 2); ctx.fill();
                            ctx.beginPath(); ctx.arc(14, -18, 4, 0, Math.PI * 2); ctx.fill();
                            ctx.fillStyle = "#F5F5F5";
                            ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
                            ctx.fillStyle = "#212121";
                            ctx.beginPath(); ctx.arc(0, -2, 2.5, 0, Math.PI * 2); ctx.fill();
                            ctx.beginPath(); ctx.arc(-6, -8, 2, 0, Math.PI * 2); ctx.fill();
                            ctx.beginPath(); ctx.arc(6, -8, 2, 0, Math.PI * 2); ctx.fill();
                        } else if (toyType === 1) {
                            ctx.fillStyle = "#81C784";
                            ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill();
                            ctx.fillStyle = "#FFFFFF";
                            ctx.beginPath(); ctx.arc(-5, -5, 5, 0, Math.PI * 2); ctx.fill();
                        } else if (toyType === 2) {
                            ctx.fillStyle = "#E53935";
                            ctx.beginPath(); ctx.roundRect(-15, -12, 30, 24, 6); ctx.fill();
                            ctx.fillStyle = "#FFCA28";
                            ctx.beginPath(); ctx.arc(-7, 12, 6, 0, Math.PI * 2); ctx.arc(7, 12, 6, 0, Math.PI * 2); ctx.fill();
                        } else if (toyType === 3) {
                            ctx.fillStyle = "#E0E0E0";
                            ctx.fillRect(-18, -12, 36, 24);
                            ctx.fillStyle = "#FFFFFF";
                            ctx.fillRect(-16, -10, 15, 20); ctx.fillRect(1, -10, 15, 20);
                            ctx.fillStyle = "#E0E0E0";
                            ctx.fillRect(-1, -10, 2, 20);
                        } else if (toyType === 4) {
                            ctx.strokeStyle = "#78909C"; ctx.lineWidth = 3;
                            ctx.beginPath(); ctx.moveTo(-15, 10); ctx.bezierCurveTo(-5, -20, 5, 20, 15, -10); ctx.stroke();
                        } else {
                            ctx.fillStyle = "#FFF59D";
                            ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
                        }
                        ctx.restore();
                    } else if (n.y < 2800) { // Forêt dense (Sapins JRPG & Champignons)
                        ctx.fillStyle = "#3E2723";
                        ctx.fillRect(-3, 2, 6, 15);
                        ctx.fillStyle = "#5D4037";
                        ctx.fillRect(0, 2, 3, 15);
                        const layers = [
                            { h: 0, r: 28, c: "#1b431e", hc: "#2e6f34" },
                            { h: -9, r: 22, c: "#225a27", hc: "#3c8c43" },
                            { h: -18, r: 16, c: "#2e7d32", hc: "#4caf50" },
                            { h: -27, r: 10, c: "#4caf50", hc: "#81c784" }
                        ];
                        layers.forEach(layer => {
                            ctx.fillStyle = layer.c;
                            ctx.beginPath(); ctx.moveTo(0, layer.h - 24); ctx.lineTo(-layer.r, layer.h + 2); ctx.lineTo(0, layer.h + 2); ctx.closePath(); ctx.fill();
                            ctx.fillStyle = layer.hc;
                            ctx.beginPath(); ctx.moveTo(0, layer.h - 24); ctx.lineTo(layer.r, layer.h + 2); ctx.lineTo(0, layer.h + 2); ctx.closePath(); ctx.fill();
                        });
                        if ((seed + j) % 2 === 0) {
                            ctx.save(); ctx.translate(14, 8);
                            ctx.fillStyle = "#EFEBE9"; ctx.fillRect(-1.5, 0, 3, 6);
                            ctx.fillStyle = "#E53935"; ctx.beginPath(); ctx.arc(0, 0, 6, Math.PI, 0); ctx.fill();
                            ctx.restore();
                        }
                    } else { // Plaine ensoleillée (Buissons & fleurs)
                        const bushParts = [
                            { x: -10, y: 4, r: 12, c: "#2e7d32", hc: "#4caf50" },
                            { x: 10, y: 4, r: 12, c: "#388e3c", hc: "#66bb6a" },
                            { x: 0, y: -6, r: 15, c: "#43a047", hc: "#81c784" }
                        ];
                        bushParts.forEach(bp => {
                            ctx.fillStyle = bp.c; ctx.beginPath(); ctx.arc(bp.x, bp.y, bp.r, 0, Math.PI * 2); ctx.fill();
                            ctx.fillStyle = bp.hc; ctx.beginPath(); ctx.arc(bp.x - 2, bp.y - 2, bp.r * 0.75, 0, Math.PI * 2); ctx.fill();
                        });
                        if ((seed + j) % 3 === 0) {
                            ctx.save(); ctx.translate(-16, 6);
                            ctx.strokeStyle = "#4CAF50"; ctx.lineWidth = 1.5;
                            ctx.beginPath(); ctx.moveTo(0, 8); ctx.quadraticCurveTo(3, 2, 1, -6); ctx.stroke();
                            const pColor = (seed + j) % 2 === 0 ? "#FF4081" : "#FFD54F";
                            ctx.fillStyle = pColor;
                            for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
                                ctx.beginPath(); ctx.arc(1 + Math.cos(a) * 3, -6 + Math.sin(a) * 3, 2, 0, Math.PI * 2); ctx.fill();
                            }
                            ctx.fillStyle = "white"; ctx.beginPath(); ctx.arc(1, -6, 1.5, 0, Math.PI * 2); ctx.fill();
                            ctx.restore();
                        }
                    }
                } else if (n.periode === 2) {
                    // Labo d'inventions (micro-rouages, petites fioles)
                    const decType = (seed + j) % 3;
                    if (decType === 0) {
                        ctx.fillStyle = "#FFB300"; ctx.strokeStyle = "#1A1A1A"; ctx.lineWidth = 2.5;
                        ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                        ctx.fillStyle = "#37474F"; ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
                    } else if (decType === 1) {
                        ctx.fillStyle = "rgba(128, 222, 234, 0.4)"; ctx.strokeStyle = "#1A1A1A"; ctx.lineWidth = 2.5;
                        ctx.beginPath(); ctx.roundRect(-8, -12, 16, 24, 3); ctx.fill(); ctx.stroke();
                        ctx.fillStyle = "#E53935"; ctx.fillRect(-6, 2, 12, 8);
                    } else {
                        ctx.strokeStyle = "#78909C"; ctx.lineWidth = 4;
                        ctx.beginPath(); ctx.moveTo(-10, 10); ctx.lineTo(10, -10); ctx.stroke();
                    }
                } else if (n.periode === 3) {
                    // Zoo (Buissons propres de parc, petites fleurs blanches)
                    const bushParts = [
                        { x: -8, y: 4, r: 10, c: "#4caf50", hc: "#81c784" },
                        { x: 8, y: 4, r: 10, c: "#4caf50", hc: "#81c784" },
                        { x: 0, y: -4, r: 12, c: "#66bb6a", hc: "#a5d6a7" }
                    ];
                    bushParts.forEach(bp => {
                        ctx.fillStyle = bp.c; ctx.beginPath(); ctx.arc(bp.x, bp.y, bp.r, 0, Math.PI * 2); ctx.fill();
                        ctx.fillStyle = bp.hc; ctx.beginPath(); ctx.arc(bp.x - 1, bp.y - 1, bp.r * 0.75, 0, Math.PI * 2); ctx.fill();
                    });
                    if ((seed + j) % 2 === 0) {
                        ctx.save(); ctx.translate(12, 6);
                        ctx.fillStyle = "#FFD54F"; ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
                        ctx.fillStyle = "#FFFFFF";
                        for (let a = 0; a < Math.PI * 2; a += Math.PI / 3) {
                            ctx.beginPath(); ctx.arc(Math.cos(a) * 4, Math.sin(a) * 4, 1.5, 0, Math.PI * 2); ctx.fill();
                        }
                        ctx.restore();
                    }
                } else if (n.periode === 4) {
                    // Labo de robotique (composants, vis, câbles)
                    const decType = (seed + j) % 3;
                    if (decType === 0) {
                        ctx.fillStyle = "#1B5E20"; ctx.strokeStyle = "#1A1A1A"; ctx.lineWidth = 2.5;
                        ctx.beginPath(); ctx.roundRect(-10, -8, 20, 16, 2); ctx.fill(); ctx.stroke();
                        ctx.fillStyle = "#FFD54F"; ctx.fillRect(-6, -4, 12, 8);
                    } else if (decType === 1) {
                        ctx.fillStyle = "#CFD8DC"; ctx.strokeStyle = "#1A1A1A"; ctx.lineWidth = 2;
                        ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                        ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(4, 0); ctx.stroke();
                    } else {
                        ctx.strokeStyle = "#E53935"; ctx.lineWidth = 3;
                        ctx.beginPath(); ctx.moveTo(-12, 10); ctx.quadraticCurveTo(0, -10, 12, 8); ctx.stroke();
                    }
                } else if (n.periode === 5) {
                    // Louvre (blocs de grès, mini-chevalets propres)
                    const decType = (seed + j) % 3;
                    if (decType === 0) {
                        ctx.fillStyle = "#EFEBE9"; ctx.strokeStyle = "#1A1A1A"; ctx.lineWidth = 2.5;
                        ctx.beginPath(); ctx.roundRect(-10, -10, 20, 20, 2); ctx.fill(); ctx.stroke();
                    } else if (decType === 1) {
                        ctx.strokeStyle = "#8D6E63"; ctx.lineWidth = 3.5;
                        ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(-8, 12); ctx.moveTo(0, -12); ctx.lineTo(8, 12); ctx.stroke();
                    } else {
                        ctx.fillStyle = "#FFB300"; ctx.strokeStyle = "#1A1A1A"; ctx.lineWidth = 2.5;
                        ctx.beginPath(); ctx.ellipse(0, 0, 8, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                    }
                }

                ctx.restore();
            }

            // Touffes d'herbe
            if (i % 2 === 0) {
                ctx.fillStyle = "rgba(129, 199, 132, 0.4)";
                ctx.beginPath();
                ctx.arc(n.x + 55, n.y + 40, 7, 0, Math.PI * 2);
                ctx.arc(n.x - 70, n.y + 20, 5, 0, Math.PI * 2);
                ctx.fill();
            }
        });
    },

    drawIntro(time) {
        CinematicManager.draw(ctx, time);
    },

    drawAwakening(time) {
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
    },

    drawGear(cx, cy, radius, teeth, rotation, color, centerColor) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rotation);
        ctx.fillStyle = color;
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 3.5;

        // Core circle
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Draw teeth
        for (let i = 0; i < teeth; i++) {
            ctx.save();
            ctx.rotate((i * Math.PI * 2) / teeth);
            ctx.beginPath();
            ctx.rect(-radius * 0.15, -radius - radius * 0.15, radius * 0.3, radius * 0.3);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }

        // Inner circle hole
        ctx.fillStyle = centerColor;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    },

    drawWorkshopBackground(time) {
        const horizonY = CONFIG.height * 0.55;

        // 1. Wall (industrial gray-blue)
        ctx.fillStyle = "#ECEFF1";
        ctx.fillRect(0, 0, CONFIG.width, horizonY);

        // 2. Blueprint / Blueprint paper pinned to the wall (Center)
        ctx.fillStyle = "#0D47A1";
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(CONFIG.width * 0.35, 40, 360, 200, 4);
        ctx.fill(); ctx.stroke();

        // Blueprint details (grid lines & schematic circles)
        ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
        ctx.lineWidth = 1;
        for (let bx = CONFIG.width * 0.35 + 20; bx < CONFIG.width * 0.35 + 340; bx += 20) {
            ctx.beginPath(); ctx.moveTo(bx, 40); ctx.lineTo(bx, 240); ctx.stroke();
        }
        for (let by = 60; by < 240; by += 20) {
            ctx.beginPath(); ctx.moveTo(CONFIG.width * 0.35, by); ctx.lineTo(CONFIG.width * 0.35 + 360, by); ctx.stroke();
        }
        ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(CONFIG.width * 0.35 + 180, 140, 50, 0, Math.PI * 2);
        ctx.moveTo(CONFIG.width * 0.35 + 100, 140); ctx.lineTo(CONFIG.width * 0.35 + 260, 140);
        ctx.stroke();

        // 3. Rotating industrial gears
        // Gear 1 (large gold gear, left wall)
        Renderer.drawGear(200, 150, 75, 12, time * 0.5, "#FFD54F", "#ECEFF1");
        // Gear 2 (medium silver gear, meshing with gear 1)
        Renderer.drawGear(320, 220, 55, 10, -time * 0.68 + 0.3, "#B0BEC5", "#ECEFF1");

        // 4. Floor (concrete / workshop floor)
        ctx.fillStyle = "#CFD8DC";
        ctx.fillRect(0, horizonY, CONFIG.width, CONFIG.height - horizonY);

        // Floor tiles grid
        ctx.strokeStyle = "#B0BEC5";
        ctx.lineWidth = 3.5;
        for (let fx = -200; fx < CONFIG.width + 200; fx += 160) {
            ctx.beginPath();
            ctx.moveTo(fx, horizonY);
            ctx.lineTo(fx * 1.2 - 100, CONFIG.height);
            ctx.stroke();
        }
        // Baseboard (plinthe)
        ctx.fillStyle = "#90A4AE";
        ctx.fillRect(0, horizonY - 12, CONFIG.width, 12);
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, horizonY); ctx.lineTo(CONFIG.width, horizonY);
        ctx.moveTo(0, horizonY - 12); ctx.lineTo(CONFIG.width, horizonY - 12);
        ctx.stroke();

        // 5. Inventor workbench (wood table, right side)
        ctx.save();
        ctx.translate(CONFIG.width - 320, horizonY - 10);
        ctx.scale(3.0, 3.0);

        // Workbench Legs
        ctx.fillStyle = "#37474F";
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 1.5;
        ctx.fillRect(-45, 0, 8, 48); ctx.strokeRect(-45, 0, 8, 48);
        ctx.fillRect(35, 0, 8, 48); ctx.strokeRect(35, 0, 8, 48);

        // Workbench Top
        ctx.fillStyle = "#8D6E63";
        ctx.beginPath();
        ctx.roundRect(-55, -8, 110, 8, 2);
        ctx.fill(); ctx.stroke();

        // Tools on workbench (vice grip and tools)
        ctx.fillStyle = "#78909C";
        ctx.fillRect(-35, -18, 14, 10); ctx.strokeRect(-35, -18, 14, 10); // box
        ctx.fillStyle = "#FF7043";
        ctx.fillRect(-5, -14, 12, 6); ctx.strokeRect(-5, -14, 12, 6); // hammer handle
        ctx.fillStyle = "#78909C";
        ctx.fillRect(4, -18, 6, 6); ctx.strokeRect(4, -18, 6, 6); // hammer head

        ctx.restore();
    },

    drawBedroomBackground(time) {
        // --- CHILD'S BEDROOM BACKGROUND GETTING READY FOR SCHOOL ---
        const horizonY = CONFIG.height * 0.55;

        // Wall (soft morning blue)
        ctx.fillStyle = "#E8F0F8";
        ctx.fillRect(0, 0, CONFIG.width, horizonY);

        // Wall pattern (subtle vertical white stripes)
        ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
        for (let wx = 40; wx < CONFIG.width; wx += 80) {
            ctx.fillRect(wx, 0, 8, horizonY);
        }

        // Floor (warm parquet)
        ctx.fillStyle = "#D7CCC8"; // Base floor color
        ctx.fillRect(0, horizonY, CONFIG.width, CONFIG.height - horizonY);

        // Floor parquet lines (horizontal perspective lines)
        ctx.strokeStyle = "#BCAAA4";
        ctx.lineWidth = 3.5;
        for (let fx = -200; fx < CONFIG.width + 200; fx += 160) {
            ctx.beginPath();
            ctx.moveTo(fx, horizonY);
            ctx.lineTo(fx * 1.2 - 100, CONFIG.height);
            ctx.stroke();
        }
        // Baseboard (plinthe)
        ctx.fillStyle = "#A1887F";
        ctx.fillRect(0, horizonY - 12, CONFIG.width, 12);
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, horizonY); ctx.lineTo(CONFIG.width, horizonY);
        ctx.moveTo(0, horizonY - 12); ctx.lineTo(CONFIG.width, horizonY - 12);
        ctx.stroke();

        // 2. Window with Sunrise (Center-Right wall)
        ctx.save();
        ctx.translate(CONFIG.width * 0.62, 40);
        ctx.scale(2.6, 2.6);
        // Window shadow/frame outline
        ctx.fillStyle = "rgba(0,0,0,0.06)";
        ctx.fillRect(-105, -5, 210, 150);

        // Window frame
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.roundRect(-100, 0, 200, 140, 4);
        ctx.fill(); ctx.stroke();

        // Window panes (inside view - drawn cleanly without clipping to prevent canvas engine leaks)
        // Sunrise sky gradient (drawn exactly inside the pane area)
        const skyGrad = ctx.createLinearGradient(0, 8, 0, 124);
        skyGrad.addColorStop(0, "#FFD54F"); // sunrise gold
        skyGrad.addColorStop(0.6, "#FF8A80"); // pink
        skyGrad.addColorStop(1, "#80DEEA"); // sky blue
        ctx.fillStyle = skyGrad;
        ctx.fillRect(-92, 8, 184, 116);

        // Morning Sun (inside pane boundaries)
        ctx.fillStyle = "#FFFDE7";
        ctx.beginPath();
        ctx.arc(-20, 75, 28, 0, Math.PI * 2);
        ctx.fill();

        // Green hills outside (drawn as clean semi-circles anchored to the bottom window sill)
        ctx.fillStyle = "#81C784";
        ctx.beginPath();
        // Left hill (semi-circle on bottom line)
        ctx.arc(-50, 124, 45, Math.PI, 0);
        // Right hill (semi-circle meshing next to it)
        ctx.arc(38, 124, 55, Math.PI, 0);
        ctx.fill();

        // Window cross bars
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(0, 8); ctx.lineTo(0, 124);
        ctx.moveTo(-92, 70); ctx.lineTo(92, 70);
        ctx.stroke();
        ctx.restore(); // Restore scaling / translation

        // 3. Child's Desk and Chair with Backpack (Left side)
        ctx.save();
        ctx.translate(320, horizonY - 25);
        ctx.scale(3.2, 3.2);
        // Desk shadow
        ctx.fillStyle = "rgba(0,0,0,0.1)";
        ctx.beginPath(); ctx.roundRect(-60, 0, 120, 30, 8); ctx.fill();

        // Desk (wooden table)
        ctx.fillStyle = "#8D5329";
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 3.5;
        // Legs
        ctx.fillRect(-50, -40, 8, 48); ctx.strokeRect(-50, -40, 8, 48);
        ctx.fillRect(42, -40, 8, 48); ctx.strokeRect(42, -40, 8, 48);
        // Table top
        ctx.fillStyle = "#A76D43";
        ctx.beginPath(); ctx.roundRect(-58, -48, 116, 12, 3); ctx.fill(); ctx.stroke();

        // Desk lamp on table
        ctx.fillStyle = "#E53935"; // red lamp
        ctx.fillRect(-45, -62, 5, 14); ctx.strokeRect(-45, -62, 5, 14);
        ctx.beginPath();
        ctx.moveTo(-52, -62); ctx.lineTo(-34, -62); ctx.lineTo(-38, -72); ctx.lineTo(-48, -72); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Yellow light glow
        ctx.fillStyle = "rgba(255, 235, 59, 0.25)";
        ctx.beginPath();
        ctx.moveTo(-43, -62); ctx.lineTo(-65, -35); ctx.lineTo(-20, -35); ctx.closePath();
        ctx.fill();

        // Books on table
        ctx.fillStyle = "#29B6F6";
        ctx.fillRect(10, -56, 18, 8); ctx.strokeRect(10, -56, 18, 8);
        ctx.fillStyle = "#66BB6A";
        ctx.fillRect(14, -62, 12, 6); ctx.strokeRect(14, -62, 12, 6);

        // Chair
        ctx.translate(65, 15);
        ctx.fillStyle = "#8D5329";
        // Chair legs
        ctx.fillRect(-15, -15, 5, 20); ctx.strokeRect(-15, -15, 5, 20);
        ctx.fillRect(10, -15, 5, 20); ctx.strokeRect(10, -15, 5, 20);
        // Chair seat
        ctx.fillStyle = "#A76D43";
        ctx.fillRect(-18, -20, 36, 6); ctx.strokeRect(-18, -20, 36, 6);
        // Chair back
        ctx.fillStyle = "#8D5329";
        ctx.fillRect(-14, -45, 6, 25); ctx.strokeRect(-14, -45, 6, 25);
        ctx.fillRect(8, -45, 6, 25); ctx.strokeRect(8, -45, 6, 25);
        ctx.fillRect(-14, -45, 28, 6); ctx.strokeRect(-14, -45, 28, 6);

        // Open School Backpack sitting on the floor leaning against the chair
        ctx.translate(-30, 0);
        ctx.save();
        ctx.rotate(-0.08);
        ctx.fillStyle = "#AB47BC"; // purple backpack
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.roundRect(-15, -25, 30, 32, 6); ctx.fill(); ctx.stroke();
        // Front pocket
        ctx.fillStyle = "#BA68C8";
        ctx.beginPath(); ctx.roundRect(-11, -12, 22, 18, 4); ctx.fill(); ctx.stroke();
        // Straps
        ctx.strokeStyle = "#1A1A1A";
        ctx.beginPath();
        ctx.moveTo(-10, -25); ctx.quadraticCurveTo(-18, -12, -10, 2);
        ctx.moveTo(10, -25); ctx.quadraticCurveTo(18, -12, 10, 2);
        ctx.stroke();
        // Ruler/Notebook sticking out of backpack
        ctx.fillStyle = "#FFF9C4";
        ctx.fillRect(-8, -32, 10, 10); ctx.strokeRect(-8, -32, 10, 10);
        ctx.fillStyle = "#FF7043";
        ctx.beginPath(); ctx.moveTo(4, -25); ctx.lineTo(10, -36); ctx.lineTo(12, -34); ctx.lineTo(6, -23); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
        ctx.restore();

        // 4. Cozy Bed (Simpler & cleaner design)
        ctx.save();
        ctx.translate(CONFIG.width - 340, horizonY - 16);
        ctx.scale(3.2, 3.2);

        // Bed shadow
        ctx.fillStyle = "rgba(0,0,0,0.08)";
        ctx.beginPath(); ctx.roundRect(-68, 20, 136, 35, 6); ctx.fill();

        // Wooden Headboard (Very simple backboard)
        ctx.fillStyle = "#8D5329";
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.roundRect(-64, -38, 128, 40, 6); ctx.fill(); ctx.stroke();

        // Wooden Bed Legs (Assorted wood color)
        ctx.fillStyle = "#8D5329";
        // Left foot
        ctx.fillRect(-56, 65, 8, 12); ctx.strokeRect(-56, 65, 8, 12);
        // Right foot
        ctx.fillRect(48, 65, 8, 12); ctx.strokeRect(48, 65, 8, 12);

        // Mattress + Base (Simple single block)
        ctx.fillStyle = "#E0F2F1";
        ctx.beginPath(); ctx.roundRect(-60, -10, 120, 75, 4); ctx.fill(); ctx.stroke();

        // Blue Blanket (covers the lower 2/3 of the mattress)
        ctx.fillStyle = "#1E88E5";
        ctx.beginPath(); ctx.roundRect(-60, 20, 120, 45, [0, 0, 4, 4]); ctx.fill(); ctx.stroke();

        // Folded-down sheet (clean white strip at the top of the blanket)
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath(); ctx.roundRect(-60, 10, 120, 10, 2); ctx.fill(); ctx.stroke();

        // Simple Yellow Pillow (clean capsule shape)
        ctx.fillStyle = "#FFCA28";
        ctx.beginPath(); ctx.roundRect(-36, -20, 72, 22, 8); ctx.fill(); ctx.stroke();

        ctx.restore();
    },

    drawCharEditor(time) {
        Renderer.drawBedroomBackground(time);

        // 5. Soft round carpet under the player character
        ctx.save();
        ctx.translate(CONFIG.width / 2, CONFIG.height * 0.58);
        ctx.fillStyle = "rgba(0,0,0,0.08)"; // carpet shadow
        ctx.beginPath(); ctx.ellipse(0, 12, 145, 52, 0, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = "#3F51B5"; // Blue carpet
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.ellipse(0, 0, 140, 48, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Carpet inner design/fringe
        ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
        ctx.lineWidth = 3.5;
        ctx.setLineDash([12, 8]);
        ctx.beginPath(); ctx.ellipse(0, 0, 120, 38, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // 6. Draw the scaled character (7.0x instead of 5x)
        ctx.save();
        ctx.translate(CONFIG.width / 2, CONFIG.height * 0.33);
        ctx.scale(7, 7);
        Renderer.drawPlayer(0, 0, time, 'front');
        ctx.restore();
    },

    drawProfile(time) {
        Renderer.drawCharEditor(time);
    },

    drawClassroomBackground(time) {
        const horizonY = CONFIG.height * 0.55;

        // Wall (soft classroom yellow)
        ctx.fillStyle = "#FFF9C4";
        ctx.fillRect(0, 0, CONFIG.width, horizonY);

        // Wall stripes (subtle vertical lines)
        ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
        for (let wx = 40; wx < CONFIG.width; wx += 80) {
            ctx.fillRect(wx, 0, 8, horizonY);
        }

        // Floor (warm wood parquet)
        ctx.fillStyle = "#D7CCC8";
        ctx.fillRect(0, horizonY, CONFIG.width, CONFIG.height - horizonY);

        // Floor perspective lines
        ctx.strokeStyle = "#BCAAA4";
        ctx.lineWidth = 3.5;
        for (let fx = -200; fx < CONFIG.width + 200; fx += 160) {
            ctx.beginPath();
            ctx.moveTo(fx, horizonY);
            ctx.lineTo(fx * 1.2 - 100, CONFIG.height);
            ctx.stroke();
        }

        // Baseboard
        ctx.fillStyle = "#A1887F";
        ctx.fillRect(0, horizonY - 12, CONFIG.width, 12);
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, horizonY);
        ctx.lineTo(CONFIG.width, horizonY);
        ctx.moveTo(0, horizonY - 12);
        ctx.lineTo(CONFIG.width, horizonY - 12);
        ctx.stroke();

        // Horloge analogique et numérique au-dessus du tableau
        const now = new Date();
        const hours = now.getHours();
        const minutes = now.getMinutes();
        const seconds = now.getSeconds();
        const centerX = CONFIG.width / 2;

        ctx.save();
        // 1. Horloge analogique (cadran rond)
        const clockY = 48;
        const clockR = 32;
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(centerX, clockY, clockR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // Ticks des heures
        ctx.lineWidth = 2;
        for (let i = 0; i < 12; i++) {
            const angle = i * (Math.PI / 6);
            const tx1 = centerX + Math.cos(angle) * (clockR - 6);
            const ty1 = clockY + Math.sin(angle) * (clockR - 6);
            const tx2 = centerX + Math.cos(angle) * (clockR - 2);
            const ty2 = clockY + Math.sin(angle) * (clockR - 2);
            ctx.beginPath(); ctx.moveTo(tx1, ty1); ctx.lineTo(tx2, ty2); ctx.stroke();
        }

        // Aiguille des heures
        const hAngle = ((hours % 12) + minutes / 60) * (Math.PI / 6) - Math.PI / 2;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(centerX, clockY);
        ctx.lineTo(centerX + Math.cos(hAngle) * 16, clockY + Math.sin(hAngle) * 16);
        ctx.stroke();

        // Aiguille des minutes
        const mAngle = (minutes + seconds / 60) * (Math.PI / 30) - Math.PI / 2;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(centerX, clockY);
        ctx.lineTo(centerX + Math.cos(mAngle) * 24, clockY + Math.sin(mAngle) * 24);
        ctx.stroke();

        // Centre rouge de l'horloge
        ctx.fillStyle = "#E53935";
        ctx.beginPath(); ctx.arc(centerX, clockY, 3.5, 0, Math.PI * 2); ctx.fill();

        // 2. Cadran numérique sous l'horloge
        const digBoxW = 86;
        const digBoxH = 26;
        const digBoxX = centerX - digBoxW / 2;
        const digBoxY = 86;
        ctx.fillStyle = "#111111";
        ctx.strokeStyle = "#424242";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(digBoxX, digBoxY, digBoxW, digBoxH, 4); ctx.fill(); ctx.stroke();

        const timeStr = hours.toString().padStart(2, '0') + ':' + minutes.toString().padStart(2, '0');
        ctx.fillStyle = "#00E676"; // Vert LCD lumineux
        ctx.font = "bold 14px 'Press Start 2P', monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(timeStr, centerX, digBoxY + digBoxH / 2);
        ctx.restore();

        // giant chalkboard in center
        const boardWidth = CONFIG.width * 0.62;
        const boardHeight = horizonY * 0.65;
        const boardX = (CONFIG.width - boardWidth) / 2;
        const boardY = 130;

        // Wooden frame
        ctx.fillStyle = "#8D6E63";
        ctx.beginPath();
        ctx.roundRect(boardX - 8, boardY - 8, boardWidth + 16, boardHeight + 16, 6);
        ctx.fill();
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 3.5;
        ctx.stroke();

        // Green chalkboard surface
        ctx.fillStyle = "#1B5E20";
        ctx.beginPath();
        ctx.roundRect(boardX, boardY, boardWidth, boardHeight, 4);
        ctx.fill();
        ctx.stroke();

        // Date du jour à la craie (en haut à gauche du tableau)
        const dateStr = now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
        const formattedDate = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);
        ctx.save();
        ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
        ctx.font = "40px 'Marelle2', 'Belle Allure GS', 'Belle Allure', 'Dancing Script', 'Parisienne', 'Kalam', cursive";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const dateY = boardY + 45;
        ctx.fillText(formattedDate, CONFIG.width / 2, dateY);

        // Soulignement rouge à la craie sous la date
        const dateWidth = ctx.measureText(formattedDate).width;
        ctx.strokeStyle = "rgba(229, 57, 53, 0.85)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(CONFIG.width / 2 - dateWidth / 2, dateY + 25);
        ctx.lineTo(CONFIG.width / 2 + dateWidth / 2, dateY + 25);
        ctx.stroke();
        ctx.restore();

        // Dessiner le canvas de dessin de l'élève par-dessus le tableau vert
        if (State.chalkboardCanvas) {
            ctx.drawImage(State.chalkboardCanvas, boardX, boardY);
        }

        // Dessin des craies de couleurs et de l'effaceur sur le rebord du tableau
        ctx.save();
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 2;
        const ledgeY = boardY + boardHeight + 2;

        // Craie Blanche
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath(); ctx.roundRect(boardX + 50, ledgeY, 24, 8, 2); ctx.fill(); ctx.stroke();
        if (State.selectedChalk === 'white' || !State.selectedChalk) {
            ctx.strokeStyle = "#FFEB3B"; ctx.lineWidth = 2.5;
            ctx.strokeRect(boardX + 48, ledgeY - 2, 28, 12);
        }

        // Craie Rouge
        ctx.fillStyle = "#F44336"; ctx.strokeStyle = "#1A1A1A"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(boardX + 90, ledgeY, 24, 8, 2); ctx.fill(); ctx.stroke();
        if (State.selectedChalk === 'red') {
            ctx.strokeStyle = "#FFEB3B"; ctx.lineWidth = 2.5;
            ctx.strokeRect(boardX + 88, ledgeY - 2, 28, 12);
        }

        // Craie Jaune
        ctx.fillStyle = "#FFEB3B"; ctx.strokeStyle = "#1A1A1A"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(boardX + 130, ledgeY, 24, 8, 2); ctx.fill(); ctx.stroke();
        if (State.selectedChalk === 'yellow') {
            ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 2.5;
            ctx.strokeRect(boardX + 128, ledgeY - 2, 28, 12);
        }

        // Craie Bleue
        ctx.fillStyle = "#2196F3"; ctx.strokeStyle = "#1A1A1A"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(boardX + 170, ledgeY, 24, 8, 2); ctx.fill(); ctx.stroke();
        if (State.selectedChalk === 'blue') {
            ctx.strokeStyle = "#FFEB3B"; ctx.lineWidth = 2.5;
            ctx.strokeRect(boardX + 168, ledgeY - 2, 28, 12);
        }

        // Craie Verte
        ctx.fillStyle = "#8BC34A"; ctx.strokeStyle = "#1A1A1A"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(boardX + 210, ledgeY, 24, 8, 2); ctx.fill(); ctx.stroke();
        if (State.selectedChalk === 'green') {
            ctx.strokeStyle = "#FFEB3B"; ctx.lineWidth = 2.5;
            ctx.strokeRect(boardX + 208, ledgeY - 2, 28, 12);
        }

        // Brosse / Effaceur
        ctx.fillStyle = "#A1887F"; ctx.strokeStyle = "#1A1A1A"; ctx.lineWidth = 2; // dos en bois
        ctx.beginPath(); ctx.roundRect(boardX + 260, ledgeY - 2, 44, 10, 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#424242"; // feutre gris dessous
        ctx.beginPath(); ctx.roundRect(boardX + 260, ledgeY + 8, 44, 4, 1); ctx.fill(); ctx.stroke();
        if (State.selectedChalk === 'eraser') {
            ctx.strokeStyle = "#FFEB3B"; ctx.lineWidth = 2.5;
            ctx.strokeRect(boardX + 258, ledgeY - 4, 48, 18);
        }
        ctx.restore();




        // Chair Backrest function (drawn behind player)
        const drawChair = (cx, cy) => {
            ctx.save();
            ctx.translate(cx, cy);
            // Chair legs (going down to ground at cy + 230)
            ctx.strokeStyle = "#37474F";
            ctx.lineWidth = 7;
            ctx.beginPath();
            ctx.moveTo(-45, 0); ctx.lineTo(-45, 230);
            ctx.moveTo(45, 0); ctx.lineTo(45, 230);
            ctx.stroke();
            // Chair backrest wood panel
            ctx.fillStyle = "#A1887F";
            ctx.strokeStyle = "#1A1A1A";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.roundRect(-55, -60, 110, 55, 6);
            ctx.fill(); ctx.stroke();
            ctx.restore();
        };

        // Desk drawing function (drawn in front of player)
        const drawDesk = (dx, dy) => {
            ctx.save();
            ctx.translate(dx, dy);
            // Shadow (firmly on the ground at dy + 130)
            ctx.fillStyle = "rgba(0,0,0,0.18)";
            ctx.beginPath(); ctx.ellipse(0, 130, 140, 25, 0, 0, Math.PI * 2); ctx.fill();
            // Legs (going down to ground at dy + 130)
            ctx.strokeStyle = "#455A64";
            ctx.lineWidth = 8;
            ctx.beginPath();
            ctx.moveTo(-100, 10); ctx.lineTo(-100, 130);
            ctx.moveTo(100, 10); ctx.lineTo(100, 130);
            ctx.moveTo(-60, 10); ctx.lineTo(-60, 115);
            ctx.moveTo(60, 10); ctx.lineTo(60, 115);
            ctx.stroke();
            // Tabletop
            ctx.fillStyle = "#FFE082";
            ctx.strokeStyle = "#1A1A1A";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.roundRect(-130, -10, 260, 24, 6);
            ctx.fill(); ctx.stroke();
            // Drawer under desk
            ctx.fillStyle = "#FFCA28";
            ctx.beginPath();
            ctx.roundRect(-80, 14, 160, 28, 4);
            ctx.fill(); ctx.stroke();
            ctx.restore();
        };

        // --- BOY NPC (Left) ---
        const boyX = 350;
        const boyY = 830;
        const boyWaving = State.npcBoyWavingUntil && Date.now() < State.npcBoyWavingUntil;
        const npcBoy = {
            gender: "boy",
            hairStyle: 1,
            accessory: 0,
            costume: "stripes",
            colors: { cloth: "#4CAF50", shoes: "#2E7D32", skin: "#FFE0B2", hair: "#3E2723" }
        };

        drawChair(boyX, boyY + 20); // Chair behind

        ctx.save();
        ctx.translate(boyX, boyY);
        ctx.scale(6.5, 6.5);
        Renderer.drawPlayer(0, 0, time, 'front', boyWaving, npcBoy); // Player middle
        ctx.restore();

        drawDesk(boyX, boyY + 100); // Desk in front (dy = 820, legs end at 950)

        // --- GIRL NPC (Right) ---
        const girlX = 1570;
        const girlY = 830;
        const girlWaving = State.npcGirlWavingUntil && Date.now() < State.npcGirlWavingUntil;
        const npcGirl = {
            gender: "girl",
            hairStyle: 4,
            accessory: 1,
            costume: "jacket",
            colors: { cloth: "#EC407A", shoes: "#C2185B", skin: "#FFE0B2", hair: "#F57C00" }
        };

        drawChair(girlX, girlY + 20); // Chair behind

        ctx.save();
        ctx.translate(girlX, girlY);
        ctx.scale(6.5, 6.5);
        Renderer.drawPlayer(0, 0, time, 'front', girlWaving, npcGirl); // Player middle
        ctx.restore();

        drawDesk(girlX, girlY + 100); // Desk in front (dy = 820, legs end at 950)
    },

    drawBattle(time) {
        // Fond de combat statique et épuré (Ardoise scolaire moderne)
        const grad = ctx.createLinearGradient(0, 0, 0, CONFIG.height);
        grad.addColorStop(0, '#0f172a');
        grad.addColorStop(1, '#1e293b');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
    },

    drawPlayer(x, y, time, dir, isWaving, customPlayerObj) {
        const savedPlayer = Engine.player;
        if (customPlayerObj) {
            Engine.player = customPlayerObj;
        }
        try {
            const isWalking = Engine.player.isMoving;
            const gender = Engine.player.gender || 'boy';
            const hairStyle = Engine.player.hairStyle || 0;
            const accessory = Engine.player.accessory || 0;
            const costume = Engine.player.costume || 'casual';

            ctx.save();
            ctx.translate(x, y);
            // Mise à l'échelle pour correspondre à l'ancienne taille de boîte (64px)
            ctx.scale(0.35, 0.35);

            // Mouvements d'animation (Marche vs Idle)
            let bobY = 0;
            let walkSway = 0;
            let legSwing = 0;

            if (isWalking) {
                const walkCycle = time * 12;
                bobY = Math.abs(Math.sin(walkCycle)) * 5;
                walkSway = Math.sin(walkCycle) * 0.04;
                legSwing = Math.sin(walkCycle) * 7;
            } else {
                bobY = 0;
                walkSway = 0;
                legSwing = 0;
            }

            // Style de tracé BD (Nathan/Marygribouille style)
            ctx.strokeStyle = "#1A1A1A";
            ctx.lineWidth = 3.5;
            ctx.lineCap = "round";
            ctx.lineJoin = "round";

            // 1. OMBRE
            ctx.fillStyle = "rgba(0, 0, 0, 0.07)";
            ctx.beginPath();
            ctx.ellipse(0, 110, 42, 9, 0, 0, Math.PI * 2);
            ctx.fill();

            // Repère du tronc
            ctx.save();
            ctx.translate(0, 50 - bobY);
            ctx.rotate(walkSway);

            // 2. JAMBES & PIEDS (Soudées et articulées depuis la hanche)
            // Jambe Gauche
            ctx.save();
            ctx.translate(-9, 0);
            ctx.rotate(legSwing * 0.03);
            ctx.fillStyle = "#37474F"; // Pantalon
            ctx.beginPath(); ctx.roundRect(-5, 0, 10, 42, 4); ctx.fill(); ctx.stroke();
            ctx.fillStyle = Engine.player.colors.shoes || "#263238"; // Chaussure
            ctx.beginPath(); ctx.roundRect(-9, 36, 14, 10, 3); ctx.fill(); ctx.stroke();
            ctx.restore();

            // Jambe Droite
            ctx.save();
            ctx.translate(9, 0);
            ctx.rotate(-legSwing * 0.03);
            ctx.fillStyle = "#37474F";
            ctx.beginPath(); ctx.roundRect(-5, 0, 10, 42, 4); ctx.fill(); ctx.stroke();
            ctx.fillStyle = Engine.player.colors.shoes || "#263238";
            ctx.beginPath(); ctx.roundRect(-5, 36, 14, 10, 3); ctx.fill(); ctx.stroke();
            ctx.restore();

            // 3. TRONC (Dessin de la tenue / costume sélectionné)
            const clothColor = Engine.player.colors.cloth || "#1E88E5";
            if (costume === 'stripes') {
                // Tenue 2 : Marinière rayée standard
                ctx.fillStyle = "#FFFFFF";
                ctx.beginPath(); ctx.roundRect(-18, -48, 36, 52, [8, 8, 4, 4]); ctx.fill(); ctx.stroke();
                ctx.fillStyle = clothColor;
                ctx.fillRect(-18, -36, 36, 8);
                ctx.fillRect(-18, -20, 36, 8);
                ctx.beginPath(); ctx.roundRect(-18, -48, 36, 52, [8, 8, 4, 4]); ctx.stroke();
            } else if (costume === 'hoodie') {
                // Tenue 3 : Sweat à capuche confortable avec poche
                ctx.fillStyle = clothColor;
                ctx.beginPath(); ctx.roundRect(-18, -48, 36, 52, [8, 8, 4, 4]); ctx.fill(); ctx.stroke();
                ctx.fillStyle = "rgba(0, 0, 0, 0.08)";
                ctx.beginPath(); ctx.roundRect(-10, -22, 20, 14, 3); ctx.fill(); ctx.stroke();
            } else if (costume === 'jacket') {
                // Tenue 4 : Veste bicolore stylée
                ctx.fillStyle = "#37474F";
                ctx.beginPath(); ctx.roundRect(-18, -48, 36, 52, [8, 8, 4, 4]); ctx.fill(); ctx.stroke();
                ctx.fillStyle = clothColor;
                ctx.beginPath();
                ctx.roundRect(-18, -48, 9, 52, [8, 0, 0, 4]);
                ctx.roundRect(9, -48, 9, 52, [0, 8, 4, 0]);
                ctx.fill(); ctx.stroke();
            } else {
                // Tenue 1 (tshirt) : T-shirt simple uni
                ctx.fillStyle = clothColor;
                ctx.beginPath(); ctx.roundRect(-18, -48, 36, 52, [8, 8, 4, 4]); ctx.fill(); ctx.stroke();
            }

            // Col
            ctx.fillStyle = Engine.player.colors.skin || "#FFE0B2";
            ctx.beginPath(); ctx.arc(0, -48, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

            // 4. BRAS (Parfaitement attachés aux épaules)
            // Bras Gauche
            ctx.save();
            ctx.translate(-16, -42);
            ctx.rotate(Math.sin(time * 3.5) * 0.06);
            ctx.fillStyle = clothColor;
            ctx.beginPath(); ctx.roundRect(-4, 0, 8, 25, 4); ctx.fill(); ctx.stroke();
            ctx.fillStyle = Engine.player.colors.skin || "#FFE0B2";
            ctx.beginPath(); ctx.arc(0, 27, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.restore();

            // Bras Droit
            ctx.save();
            ctx.translate(16, -42);
            if (isWaving) {
                ctx.rotate(-Math.PI * 0.85 + Math.sin(time * 18) * 0.3);
            } else {
                ctx.rotate(-Math.sin(time * 3.5) * 0.06);
            }
            ctx.fillStyle = clothColor;
            ctx.beginPath(); ctx.roundRect(-4, 0, 8, 25, 4); ctx.fill(); ctx.stroke();
            ctx.fillStyle = Engine.player.colors.skin || "#FFE0B2";
            ctx.beginPath(); ctx.arc(0, 27, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.restore();

            // 5. TÊTE (Couches de dessin corrigées)
            ctx.save();
            ctx.translate(0, -74);
            ctx.rotate(Math.sin(time * 3 - 0.4) * 0.02);

            // ============================================================
            // COUCHE 0 : CHEVEUX ARRIÈRE (derrière la tête)
            // Tête : ellipse(0, 0, 25, 23) — sommet ~-23, bas ~+23
            // Seuls les styles avec du volume DERRIÈRE la tête dessinent ici
            // ============================================================
            ctx.fillStyle = Engine.player.colors.hair || "#FFD54F";

            if (hairStyle === 2 || hairStyle === 6) {
                // AFRO (garçon 3 / fille 3) — grosse masse ronde derrière
                ctx.beginPath();
                ctx.ellipse(0, -6, 32, 30, 0, 0, Math.PI * 2);
                ctx.fill(); ctx.stroke();
            } else if (hairStyle === 4) {
                // GIRL — couettes : les 2 mèches qui pendent derrière les oreilles
                // Couette gauche
                ctx.beginPath();
                ctx.moveTo(-22, -6);
                ctx.bezierCurveTo(-34, -4, -32, 16, -22, 22);
                ctx.bezierCurveTo(-16, 16, -16, 2, -22, -6);
                ctx.closePath(); ctx.fill(); ctx.stroke();
                // Couette droite
                ctx.beginPath();
                ctx.moveTo(22, -6);
                ctx.bezierCurveTo(34, -4, 32, 16, 22, 22);
                ctx.bezierCurveTo(16, 16, 16, 2, 22, -6);
                ctx.closePath(); ctx.fill(); ctx.stroke();
            } else if (hairStyle === 7) {
                // WOMAN — longs cheveux lisses tombant sur les côtés
                // Masse gauche
                ctx.beginPath();
                ctx.moveTo(-24, -6);
                ctx.bezierCurveTo(-28, 6, -28, 20, -24, 32);
                ctx.bezierCurveTo(-18, 32, -18, 16, -18, -6);
                ctx.closePath(); ctx.fill(); ctx.stroke();
                // Masse droite
                ctx.beginPath();
                ctx.moveTo(24, -6);
                ctx.bezierCurveTo(28, 6, 28, 20, 24, 32);
                ctx.bezierCurveTo(18, 32, 18, 16, 20, -6);
                ctx.closePath(); ctx.fill(); ctx.stroke();
            }

            // ============================================================
            // COUCHE 1 : TÊTE (masque les cheveux arrière au centre)
            // ============================================================
            ctx.fillStyle = Engine.player.colors.skin || "#FFE0B2";
            if (dir === 'front') {
                ctx.beginPath(); ctx.arc(-24, 0, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.beginPath(); ctx.arc(24, 0, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            }
            ctx.beginPath(); ctx.ellipse(0, 0, 25, 23, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

            // ============================================================
            // COUCHE 2 : VISAGE (de face uniquement)
            // ============================================================
            if (dir === 'front') {
                ctx.fillStyle = "#FFFFFF";
                ctx.beginPath(); ctx.arc(-9, -2, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.beginPath(); ctx.arc(9, -2, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.fillStyle = "#1A1A1A";
                ctx.beginPath(); ctx.arc(-8, -2, 2.5, 0, Math.PI * 2); ctx.fill();
                ctx.beginPath(); ctx.arc(10, -2, 2.5, 0, Math.PI * 2); ctx.fill();
                ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(2, 2); ctx.lineTo(-1, 3); ctx.stroke();
                ctx.beginPath(); ctx.arc(0, 7, 5, 0.1, Math.PI - 0.1); ctx.stroke();
                ctx.fillStyle = "rgba(244, 143, 177, 0.55)";
                ctx.beginPath(); ctx.arc(-16, 5, 5, 0, Math.PI * 2); ctx.fill();
                ctx.beginPath(); ctx.arc(16, 5, 5, 0, Math.PI * 2); ctx.fill();
            }

            // ============================================================
            // COUCHE 3 : CHEVEUX AVANT (par-dessus le visage)
            // Chaque coupe = une calotte/frange posée sur le haut du crâne
            // ============================================================
            ctx.fillStyle = Engine.player.colors.hair || "#FFD54F";

            if (hairStyle === 0) {
                // ---- BOY : calotte courte arrondie ----
                ctx.beginPath();
                ctx.moveTo(-24, -6);
                ctx.bezierCurveTo(-26, -18, -18, -29, 0, -29);
                ctx.bezierCurveTo(18, -29, 26, -18, 24, -6);
                ctx.bezierCurveTo(16, -12, -16, -12, -24, -6);
                ctx.closePath();
                ctx.fill(); ctx.stroke();

            } else if (hairStyle === 1) {
                // ---- YOUNG MAN : mèche balayée sur le côté ----
                ctx.beginPath();
                ctx.moveTo(-24, -6);
                ctx.bezierCurveTo(-26, -20, -15, -31, 2, -31);
                ctx.bezierCurveTo(15, -30, 25, -20, 24, -6);
                ctx.bezierCurveTo(12, -10, -5, -15, -24, -6);
                ctx.closePath();
                ctx.fill(); ctx.stroke();
                // Ligne de direction du balayage
                ctx.strokeStyle = "rgba(0,0,0,0.15)"; ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(-15, -22);
                ctx.quadraticCurveTo(2, -24, 15, -18);
                ctx.stroke();
                ctx.strokeStyle = "#1A1A1A"; ctx.lineWidth = 3.5;

            } else if (hairStyle === 2) {
                // ---- BOY AFRO : dessus visible ----
                ctx.beginPath();
                ctx.moveTo(-25, -6);
                ctx.bezierCurveTo(-28, -22, -20, -32, 0, -32);
                ctx.bezierCurveTo(20, -32, 28, -22, 25, -6);
                ctx.bezierCurveTo(15, -11, -15, -11, -25, -6);
                ctx.closePath();
                ctx.fill(); ctx.stroke();
                // Curls detail
                ctx.strokeStyle = "rgba(0,0,0,0.15)"; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.arc(-10, -18, 4, 0, Math.PI * 2); ctx.stroke();
                ctx.beginPath(); ctx.arc(10, -18, 4, 0, Math.PI * 2); ctx.stroke();
                ctx.beginPath(); ctx.arc(0, -22, 4, 0, Math.PI * 2); ctx.stroke();
                ctx.strokeStyle = "#1A1A1A"; ctx.lineWidth = 3.5;

            } else if (hairStyle === 3) {
                // ---- MAN : cheveux courts plaqués ----
                ctx.beginPath();
                ctx.moveTo(-24, -5);
                ctx.bezierCurveTo(-25, -15, -18, -26, 0, -26);
                ctx.bezierCurveTo(18, -26, 25, -15, 24, -5);
                ctx.bezierCurveTo(16, -10, -16, -10, -24, -5);
                ctx.closePath();
                ctx.fill(); ctx.stroke();
                // Texture lines
                ctx.strokeStyle = "rgba(0,0,0,0.15)"; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(-12, -15); ctx.quadraticCurveTo(0, -17, 12, -15); ctx.stroke();
                ctx.strokeStyle = "#1A1A1A"; ctx.lineWidth = 3.5;

            } else if (hairStyle === 4) {
                // ---- GIRL : calotte + raie au milieu ----
                ctx.beginPath();
                ctx.moveTo(-24, -6);
                ctx.bezierCurveTo(-26, -18, -18, -29, 0, -29);
                ctx.bezierCurveTo(18, -29, 26, -18, 24, -6);
                ctx.bezierCurveTo(14, -8, 8, -14, 0, -14);
                ctx.bezierCurveTo(-8, -14, -14, -8, -24, -6);
                ctx.closePath();
                ctx.fill(); ctx.stroke();
                // Raie au milieu
                ctx.beginPath();
                ctx.moveTo(0, -29);
                ctx.lineTo(0, -14);
                ctx.strokeStyle = "rgba(0,0,0,0.2)"; ctx.lineWidth = 2;
                ctx.stroke();
                ctx.strokeStyle = "#1A1A1A"; ctx.lineWidth = 3.5;

            } else if (hairStyle === 5) {
                // ---- SCHOOL GIRL : carré avec frange ----
                ctx.beginPath();
                ctx.moveTo(-25, 6);
                ctx.quadraticCurveTo(-26, -8, -23, -16);
                ctx.bezierCurveTo(-18, -30, 18, -30, 23, -16);
                ctx.quadraticCurveTo(26, -8, 25, 6);
                ctx.bezierCurveTo(21, 6, 21, 2, 21, -11);
                ctx.lineTo(-21, -11);
                ctx.bezierCurveTo(-21, 2, -22, 6, -25, 6);
                ctx.closePath();
                ctx.fill(); ctx.stroke();

            } else if (hairStyle === 6) {
                // ---- GIRL AFRO : dessus visible ----
                ctx.beginPath();
                ctx.moveTo(-25, -6);
                ctx.bezierCurveTo(-28, -22, -20, -32, 0, -32);
                ctx.bezierCurveTo(20, -32, 28, -22, 25, -6);
                ctx.bezierCurveTo(15, -11, -15, -11, -25, -6);
                ctx.closePath();
                ctx.fill(); ctx.stroke();
                // Headband
                ctx.strokeStyle = "#FF4081"; ctx.lineWidth = 4;
                ctx.beginPath(); ctx.arc(0, -10, 25, Math.PI + 0.3, Math.PI * 2 - 0.3); ctx.stroke();
                ctx.strokeStyle = "#1A1A1A"; ctx.lineWidth = 3.5;

            } else if (hairStyle === 7) {
                // ---- WOMAN : calotte avec raie côté ----
                ctx.beginPath();
                ctx.moveTo(-24, -6);
                ctx.bezierCurveTo(-26, -18, -18, -30, 0, -30);
                ctx.bezierCurveTo(18, -30, 25, -18, 24, -6);
                ctx.bezierCurveTo(14, -8, 6, -12, -8, -12);
                ctx.bezierCurveTo(-14, -12, -20, -8, -24, -6);
                ctx.closePath();
                ctx.fill(); ctx.stroke();
                // Parting line
                ctx.beginPath();
                ctx.moveTo(-8, -30);
                ctx.quadraticCurveTo(-9, -20, -8, -12);
                ctx.strokeStyle = "rgba(0,0,0,0.2)"; ctx.lineWidth = 2;
                ctx.stroke();
                ctx.strokeStyle = "#1A1A1A"; ctx.lineWidth = 3.5;
            }

            // Accessoire (Au premier plan)
            if (accessory > 0) {
                if (accessory === 1) {
                    // Ruban rouge
                    ctx.fillStyle = "#E53935";
                    ctx.beginPath(); ctx.arc(-16, -18, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                } else if (accessory === 2) {
                    // Étoile brillante
                    ctx.fillStyle = "#FFD54F";
                    ctx.font = "14px Arial";
                    ctx.fillText("⭐", 15, -18);
                } else if (accessory === 3) {
                    // Couronne dorée
                    ctx.fillStyle = "#FFD54F";
                    ctx.beginPath();
                    ctx.moveTo(-10, -24); ctx.lineTo(-14, -34); ctx.lineTo(-5, -28); ctx.lineTo(0, -38);
                    ctx.lineTo(5, -28); ctx.lineTo(14, -34); ctx.lineTo(10, -24);
                    ctx.closePath(); ctx.fill(); ctx.stroke();
                } else if (accessory === 4) {
                    // Lunettes (comme Fari)
                    ctx.strokeStyle = "#D32F2F"; ctx.lineWidth = 3.5;
                    ctx.beginPath(); ctx.arc(-9, -2, 9, 0, Math.PI * 2); ctx.stroke();
                    ctx.beginPath(); ctx.arc(9, -2, 9, 0, Math.PI * 2); ctx.stroke();
                    ctx.beginPath(); ctx.moveTo(-2, -2); ctx.lineTo(2, -2); ctx.stroke();
                    ctx.strokeStyle = "#1A1A1A"; ctx.lineWidth = 3.5;
                }
            }

            ctx.restore(); // Fin Tête
            ctx.restore(); // Fin Tronc
            ctx.restore(); // Fin Globale
        } finally {
            Engine.player = savedPlayer;
        }
    },
    getSoundColor(son) {
        if (!son) return "#FF4081";
        let hash = 0;
        for (let i = 0; i < son.length; i++) {
            hash = son.charCodeAt(i) + ((hash << 5) - hash);
        }
        const h = Math.abs(hash % 360);
        return `hsl(${h}, 75%, 55%)`;
    },

    drawMonster(x, y, time, son) {
        const u = 6;
        const color = this.getSoundColor(son);
        const theme = BattleManager.soundThemes[son] || "blob";

        ctx.save();
        ctx.translate(x, y);

        // Flottement dynamique
        const float = Math.sin(time * 3) * 12;
        const squash = 1 + Math.sin(time * 3) * 0.08;
        ctx.translate(0, float);
        ctx.scale(squash, 1 / squash);

        // Filtre JRPG rétro (Ombre de contour)
        ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
        ctx.shadowBlur = 10;

        const flyingThemes = ["oiseau", "lune", "étoile", "nuage", "fleur", "pluie", "avion", "papillon"];
        const insectThemes = ["araignée", "fourmi", "cactus"];
        const waterThemes = ["poisson", "dauphin"];

        const isFlying = flyingThemes.includes(theme);
        const isInsect = insectThemes.includes(theme);
        const isWater = waterThemes.includes(theme);
        const isBeast = !isFlying && !isInsect && !isWater && theme !== "blob";

        // 1. Ailes volantes animées améliorées
        if (isFlying) {
            ctx.fillStyle = "rgba(255,255,255,0.5)";
            const wingFlap = Math.sin(time * 12) * 18;
            // Aile Gauche
            ctx.save();
            ctx.rotate(wingFlap * Math.PI / 180);
            ctx.beginPath(); ctx.ellipse(-14 * u, -10 * u, 11 * u, 6 * u, -Math.PI / 4, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.stroke();
            ctx.restore();
            // Aile Droite
            ctx.save();
            ctx.rotate(-wingFlap * Math.PI / 180);
            ctx.beginPath(); ctx.ellipse(14 * u, -10 * u, 11 * u, 6 * u, Math.PI / 4, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.stroke();
            ctx.restore();
        }

        // 2. Pattes d'insectes articulées
        if (isInsect) {
            ctx.strokeStyle = color;
            ctx.lineWidth = 4;
            for (let i = 0; i < 3; i++) {
                const legMove = Math.sin(time * 8 + i) * 6;
                ctx.beginPath(); ctx.moveTo(-10 * u, -6 * u + i * 5 * u); ctx.lineTo(-21 * u, -9 * u + i * 5 * u + legMove); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(10 * u, -6 * u + i * 5 * u); ctx.lineTo(21 * u, -9 * u + i * 5 * u - legMove); ctx.stroke();
            }
        }

        // 3. Nageoires aquatiques
        if (isWater) {
            ctx.fillStyle = color;
            const tailSwing = Math.sin(time * 10) * 12;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(16 * u + tailSwing, -11 * u);
            ctx.lineTo(16 * u + tailSwing, 11 * u);
            ctx.closePath();
            ctx.fill();
        }

        // --- CORPS DE LA CRÉATURE ---
        // Gradient interne double-ton magnifique (FF6 Pixel Remaster style)
        const hVal = color.match(/\d+/)[0];
        const bodyGrad = ctx.createRadialGradient(-3 * u, -5 * u, 0, 0, 0, 16 * u);
        bodyGrad.addColorStop(0, `hsl(${hVal}, 80%, 65%)`); // Highlight
        bodyGrad.addColorStop(0.7, color);
        bodyGrad.addColorStop(1, `hsl(${hVal}, 75%, 25%)`); // Shadow

        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        const heightMult = isBeast ? 1.25 : 1.0;
        ctx.moveTo(-12 * u, 0);
        ctx.bezierCurveTo(-12 * u, -19 * u * heightMult, 12 * u, -19 * u * heightMult, 12 * u, 0);
        ctx.bezierCurveTo(12 * u, 5 * u, -12 * u, 5 * u, -12 * u, 0);
        ctx.fill();

        ctx.shadowBlur = 0; // Reset shadow for details

        // Contour extérieur
        ctx.strokeStyle = `hsl(${hVal}, 75%, 20%)`;
        ctx.lineWidth = 3.5;
        ctx.stroke();

        // --- ATTRIBUTS DE TÊTE ---
        if (isBeast) {
            ctx.fillStyle = color;
            const roundEarThemes = ["vache", "ours", "mouton", "cochon", "souris", "bébé", "éléphant"];
            const isRound = roundEarThemes.includes(theme);
            if (isRound) {
                ctx.beginPath(); ctx.arc(-9 * u, -17 * u, 5.5 * u, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.beginPath(); ctx.arc(9 * u, -17 * u, 5.5 * u, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            } else if (theme === "lapin") {
                ctx.beginPath(); ctx.ellipse(-8 * u, -25 * u, 4 * u, 12 * u, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.beginPath(); ctx.ellipse(8 * u, -25 * u, 4 * u, 12 * u, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            } else { // Cornes / Oreilles pointues
                ctx.beginPath(); ctx.moveTo(-9 * u, -15 * u); ctx.lineTo(-15 * u, -25 * u); ctx.lineTo(-4 * u, -18 * u); ctx.fill(); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(9 * u, -15 * u); ctx.lineTo(15 * u, -25 * u); ctx.lineTo(4 * u, -18 * u); ctx.fill(); ctx.stroke();
            }
        } else if (isInsect) {
            ctx.strokeStyle = "#1A1A1A";
            ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(-6 * u, -16 * u); ctx.quadraticCurveTo(-12 * u, -26 * u, -16 * u, -23 * u); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(6 * u, -16 * u); ctx.quadraticCurveTo(12 * u, -26 * u, 15 * u, -23 * u); ctx.stroke();
        }

        // --- VISAGE & YEUX EXPRESSIFS ---
        const eyeOffset = Math.sin(time * 1.5) * 2;
        ctx.fillStyle = "white";
        ctx.beginPath();
        ctx.arc((-4 * u) + eyeOffset, -8 * u, 3.8 * u, 0, Math.PI * 2);
        ctx.arc((4 * u) + eyeOffset, -8 * u, 3.8 * u, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#1A1A1A";
        ctx.beginPath();
        ctx.arc((-4 * u) + eyeOffset * 1.4, -8 * u, 2 * u, 0, Math.PI * 2);
        ctx.arc((4 * u) + eyeOffset * 1.4, -8 * u, 2 * u, 0, Math.PI * 2);
        ctx.fill();

        // Bouche
        ctx.strokeStyle = "#1A1A1A";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-3 * u, -4 * u);
        ctx.quadraticCurveTo(0, -1 * u, 3 * u, -4 * u);
        ctx.stroke();

        // --- MOUSTACHES ÉLÉGANTES ---
        if (theme === "souris" || theme === "chat") {
            ctx.strokeStyle = "#1A1A1A";
            ctx.lineWidth = 1.5;
            for (let i = 0; i < 3; i++) {
                const angle = -12 + i * 12;

                ctx.save();
                ctx.translate(-6 * u, -4 * u);
                ctx.rotate(angle * Math.PI / 180);
                ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-12 * u, 0); ctx.stroke();
                ctx.restore();

                ctx.save();
                ctx.translate(6 * u, -4 * u);
                ctx.rotate(-angle * Math.PI / 180);
                ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(12 * u, 0); ctx.stroke();
                ctx.restore();
            }
        }

        ctx.restore();
    },

    drawMalgrafus(img, x, y, time, scale = 1, isSilhouette = false) {
        const breath = Math.sin(time * 1.8) * 0.02;
        const hover = Math.cos(time * 1.5) * 8;
        const u = scale * 10.5; // Légèrement plus grand
        const C = {
            black: "#000", armorD: "#12121C", armorM: "#20203A", armorH: "#3A3A6A", // Plus sombre/froid
            capeD: "#400000", capeM: "#8B0000", capeH: "#C62828", // Rouge sang
            goldD: "#5D4037", goldM: "#8D6E63", goldH: "#D7CCC8", // Métal terne/usé (plus d'or clinquant)
            bladeD: "#37474F", bladeM: "#78909C", bladeH: "#CFD8DC",
            eye: "#FF0000", aura: "rgba(106, 27, 154, 0.4)" // Violet sombre
        };
        const R = (rx, ry, rw, rh, fill) => { ctx.fillStyle = C.black; ctx.fillRect(rx - 1, ry - 1, rw + 2, rh + 2); ctx.fillStyle = fill; ctx.fillRect(rx, ry, rw, rh); };
        const T = (pts, fill, outline = true) => {
            if (outline) { ctx.fillStyle = C.black; ctx.beginPath(); ctx.moveTo(pts[0][0] - 1, pts[0][1] + 1); ctx.lineTo(pts[1][0], pts[1][1] + 1); ctx.lineTo(pts[2][0] + 1, pts[2][1] + 1); ctx.closePath(); ctx.fill(); }
            ctx.fillStyle = fill; ctx.beginPath(); pts.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])); ctx.closePath(); ctx.fill();
        };

        ctx.save();
        ctx.translate(x, y + hover);
        ctx.scale(1 + breath, 1 + breath);
        if (isSilhouette) { ctx.filter = "brightness(0) blur(4px)"; }
        else { ctx.shadowColor = "#311B92"; ctx.shadowBlur = 30; } // Aura sombre

        // Aura au sol (remplace les étoiles mignonnes)
        if (!isSilhouette) {
            ctx.fillStyle = C.aura;
            ctx.beginPath(); ctx.ellipse(0, u * 10, u * 8 + Math.sin(time * 4) * u, u * 2.5 + Math.cos(time * 3) * u * 0.5, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "rgba(74, 20, 140, 0.6)";
            ctx.beginPath(); ctx.ellipse(0, u * 10, u * 5, u * 1.5, 0, 0, Math.PI * 2); ctx.fill();
        }

        // Ombre sol nette
        ctx.fillStyle = "rgba(0,0,0,0.6)"; ctx.beginPath(); ctx.ellipse(0, u * 10, u * 4.5, u * 1.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;

        // CAPE (Agressée, déchirée en bas)
        ctx.fillStyle = C.black; ctx.beginPath(); ctx.moveTo(-u * 5, u * 1); ctx.lineTo(-u * 8, u * 11); ctx.lineTo(u * 8, u * 11); ctx.lineTo(u * 5, u * 1); ctx.closePath(); ctx.fill();
        ctx.fillStyle = C.capeM; ctx.beginPath(); ctx.moveTo(-u * 4.5, u * 1.5); ctx.lineTo(-u * 7, u * 10.5); ctx.lineTo(-u * 5, u * 9); ctx.lineTo(-u * 3, u * 10.5); ctx.lineTo(0, u * 9); ctx.lineTo(u * 3, u * 10.5); ctx.lineTo(u * 5, u * 9); ctx.lineTo(u * 7, u * 10.5); ctx.lineTo(u * 4.5, u * 1.5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = C.capeH; ctx.beginPath(); ctx.moveTo(-u * 3.5, u * 1.5); ctx.lineTo(-u * 5, u * 8.5); ctx.lineTo(-u * 2, u * 8.5); ctx.lineTo(-u * 1.5, u * 1.5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = C.capeD; ctx.beginPath(); ctx.moveTo(u * 3.5, u * 1.5); ctx.lineTo(u * 6, u * 9.5); ctx.lineTo(u * 4.5, u * 8.5); ctx.lineTo(u * 2.5, u * 1.5); ctx.closePath(); ctx.fill();

        // JAMBES (Allongées)
        R(-u * 3, u * 6.5, u * 2.5, u * 3, C.armorM); R(-u * 3, u * 6.5, u * 2, u * 1, C.armorH);
        R(u * 0.5, u * 6.5, u * 2.5, u * 3, C.armorM); R(u * 0.5, u * 6.5, u * 2, u * 1, C.armorH);
        R(-u * 3.3, u * 9.5, u * 3, u * 2, C.armorD); R(u * 0.3, u * 9.5, u * 3, u * 2, C.armorD); // Bottes angulaires
        T([[-u * 4, u * 11.5], [-u * 2, u * 10.5], [-u * 1.5, u * 11.5]], C.goldM); // Pointes sur les bottes
        T([[u * 4, u * 11.5], [u * 2, u * 10.5], [u * 1.5, u * 11.5]], C.goldM);

        // TORSE (Plus élancé)
        R(-u * 3.5, u * 0, u * 7, u * 7, C.armorD);
        R(-u * 3, u * 0.5, u * 6, u * 6, C.armorM);
        R(-u * 3, u * 0.5, u * 1.5, u * 5.5, C.armorH);
        R(-u * 4, u * 0.5, u * 8, u * 1.5, C.armorD); // Col
        // Motif torse (Crâne / Ribcage abstrait)
        R(-u * 1, u * 2, u * 2, u * 4, C.goldM);
        R(-u * 2, u * 2.5, u * 4, u * 1, C.goldH); R(-u * 2, u * 4.5, u * 4, u * 1, C.goldH);

        // BRAS (Anguleux)
        R(-u * 6, u * 1.5, u * 2.5, u * 5.5, C.armorM); R(-u * 6.2, u * 1.5, u * 1, u * 5, C.armorH); R(-u * 6.5, u * 5.5, u * 3, u * 2.5, C.armorD); // Gant
        R(u * 3.5, u * 1.5, u * 2.5, u * 4.5, C.armorM); R(u * 5.5, u * 1.5, u * 1, u * 4, C.armorD); R(u * 3.5, u * 5, u * 3, u * 2.5, C.armorD); // Gant

        // ÉPAULIÈRES (Agressives, grosses pointes)
        const ep = (s) => {
            ctx.fillStyle = C.black; ctx.beginPath(); ctx.arc(s * u * 4.5, u * 0.5, u * 2.5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = C.armorM; ctx.beginPath(); ctx.arc(s * u * 4.5, u * 0.3, u * 2.2, 0, Math.PI * 2); ctx.fill();
            // Pointes acérées
            T([[s * u * 6.5, u * -3.5], [s * u * 4.5, u * 1], [s * u * 3.5, u * -2.5]], C.goldM);
            T([[s * u * 4.5, u * -4.5], [s * u * 3.5, u * 0.5], [s * u * 2.5, u * -3.5]], C.goldM);
        };
        ep(-1); ep(1);

        // CASQUE (Visage caché, intimidant)
        ctx.fillStyle = C.black; ctx.beginPath(); ctx.arc(0, u * -3.5, u * 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = C.armorM; ctx.beginPath(); ctx.arc(0, u * -3.7, u * 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = C.armorH; ctx.beginPath(); ctx.arc(-u * 1.5, u * -5, u * 1, 0, Math.PI * 2); ctx.fill();
        // Visière descendante
        R(-u * 2.5, u * -4.5, u * 5, u * 3, C.armorD);
        R(-u * 2, u * -4.3, u * 4, u * 2.5, "#03030A");
        // YEUX (Fentes agressives sans pupille)
        ctx.shadowColor = C.eye; ctx.shadowBlur = 15;
        T([[-u * 2, u * -4], [-u * 0.5, u * -3], [-u * 2, u * -2.5]], C.eye, false); // Fente gauche
        T([[u * 2, u * -4], [u * 0.5, u * -3], [u * 2, u * -2.5]], C.eye, false); // Fente droite
        ctx.shadowBlur = 0;
        // Grille buccale (masque)
        R(-u * 1.5, u * -2, u * 3, u * 1.5, C.goldM);
        R(-u * 0.8, u * -2, u * 0.2, u * 1.5, "#000"); R(u * 0.6, u * -2, u * 0.2, u * 1.5, "#000");

        // CORNES (Longues, fines, courbées)
        T([[-u * 2, u * -6], [-u * 7, u * -13], [-u * 0.5, u * -6]], C.capeD);
        ctx.fillStyle = C.capeM; ctx.beginPath(); ctx.moveTo(-u * 2.5, u * -6.5); ctx.lineTo(-u * 6, u * -12.5); ctx.lineTo(-u * 3.5, u * -11); ctx.closePath(); ctx.fill();
        T([[u * 2, u * -6], [u * 7, u * -13], [u * 0.5, u * -6]], C.capeD);
        ctx.fillStyle = C.capeM; ctx.beginPath(); ctx.moveTo(u * 2.5, u * -6.5); ctx.lineTo(u * 6, u * -12.5); ctx.lineTo(u * 3.5, u * -11); ctx.closePath(); ctx.fill();
        // Corne frontale
        T([[0, u * -7], [0, u * -14], [u * 1, u * -7]], C.goldM);
        ctx.fillStyle = C.goldH; ctx.beginPath(); ctx.moveTo(0, u * -7.5); ctx.lineTo(u * 0.2, u * -13.5); ctx.lineTo(u * 0.5, u * -8); ctx.closePath(); ctx.fill();

        // ÉPÉE (Massive, brutale, effilée)
        ctx.save();
        ctx.translate(u * 8, u * 3); ctx.rotate(0.2);
        R(-u * 1.5, u * 5, u * 3, u * 1.5, C.goldM); // Pommeau
        R(-u * 1, u * 1.5, u * 2, u * 3.5, C.armorD); // Poignée
        R(-u * 4, u * 0.5, u * 8, u * 1.5, C.goldM); // Garde agressive
        T([[-u * 4.5, u * 0], [-u * 3.5, u * 2], [-u * 2.5, u * 0]], C.goldH); // Pointes garde
        T([[u * 4.5, u * 0], [u * 3.5, u * 2], [u * 2.5, u * 0]], C.goldH);

        // Lame longue et crantée
        ctx.fillStyle = C.black; ctx.beginPath(); ctx.moveTo(-u * 1.5, u * 0.5); ctx.lineTo(-u * 0.5, u * -14); ctx.lineTo(u * 0.5, u * -14); ctx.lineTo(u * 1.5, u * 0.5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = C.bladeM; ctx.beginPath(); ctx.moveTo(-u * 1.2, u * 0.5); ctx.lineTo(-u * 0.2, u * -13.5); ctx.lineTo(u * 0.2, u * -13.5); ctx.lineTo(u * 1.2, u * 0.5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = C.bladeH; ctx.beginPath(); ctx.moveTo(-u * 0.2, u * 0.5); ctx.lineTo(-u * 0.1, u * -13.5); ctx.lineTo(u * 0.2, u * -13.5); ctx.lineTo(u * 0.4, u * 0.5); ctx.closePath(); ctx.fill();
        ctx.restore();

        ctx.restore();
        Engine.player = savedPlayer;
    },

};


// --- INPUTS ---
const InputManager = {
    isDragging: false,
    lastY: 0,
    init() {
        canvas.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            const rect = canvas.getBoundingClientRect();
            const scaleX = CONFIG.width / rect.width;
            const scaleY = CONFIG.height / rect.height;
            const clickX = (e.clientX - rect.left) * scaleX;
            const clickY = (e.clientY - rect.top) * scaleY;

            if (State.mode === 'MENU') {
                if (!uiElements.mainMenu.classList.contains('hidden')) {
                    // Initialisation paresseuse du canvas de dessin
                    if (!State.chalkboardCanvas) {
                        State.chalkboardCanvas = document.createElement('canvas');
                        State.chalkboardCanvas.width = 1190;
                        State.chalkboardCanvas.height = 386;
                        State.chalkboardCtx = State.chalkboardCanvas.getContext('2d');
                        State.chalkboardCtx.clearRect(0, 0, 1190, 386);
                        State.selectedChalk = 'white';
                    }

                    const boardWidth = CONFIG.width * 0.62;
                    const boardHeight = CONFIG.height * 0.55 * 0.65;
                    const boardX = (CONFIG.width - boardWidth) / 2;
                    const boardY = 130;

                    // Détection du clic sur les craies ou le chiffon
                    const ledgeY = boardY + boardHeight;
                    if (clickY >= ledgeY - 10 && clickY <= ledgeY + 25) {
                        const playClickSound = () => {
                            try {
                                if (typeof BardMusic !== 'undefined' && BardMusic.ctx) {
                                    const ctx = BardMusic.ctx;
                                    const now = ctx.currentTime;
                                    const o = ctx.createOscillator();
                                    const g = ctx.createGain();
                                    o.type = 'sine';
                                    o.frequency.setValueAtTime(800, now);
                                    g.gain.setValueAtTime(0.02, now);
                                    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
                                    o.connect(g);
                                    o.connect(BardMusic.masterGain || ctx.destination);
                                    o.start(now);
                                    o.stop(now + 0.05);
                                }
                            } catch (e) { }
                        };

                        if (clickX >= boardX + 45 && clickX <= boardX + 80) {
                            State.selectedChalk = 'white';
                            playClickSound();
                            return;
                        }
                        if (clickX >= boardX + 85 && clickX <= boardX + 120) {
                            State.selectedChalk = 'red';
                            playClickSound();
                            return;
                        }
                        if (clickX >= boardX + 125 && clickX <= boardX + 160) {
                            State.selectedChalk = 'yellow';
                            playClickSound();
                            return;
                        }
                        if (clickX >= boardX + 165 && clickX <= boardX + 200) {
                            State.selectedChalk = 'blue';
                            playClickSound();
                            return;
                        }
                        if (clickX >= boardX + 205 && clickX <= boardX + 240) {
                            State.selectedChalk = 'green';
                            playClickSound();
                            return;
                        }
                        if (clickX >= boardX + 255 && clickX <= boardX + 315) {
                            State.selectedChalk = 'eraser';
                            playClickSound();
                            return;
                        }
                    }

                    // Détection du dessin dans l'ardoise verte (surface utile)
                    if (clickX >= boardX + 15 && clickX <= boardX + boardWidth - 15 &&
                        clickY >= boardY + 15 && clickY <= boardY + boardHeight - 15) {

                        State.isDrawingOnBoard = true;
                        const localX = clickX - boardX;
                        const localY = clickY - boardY;
                        State.lastBoardX = localX;
                        State.lastBoardY = localY;

                        const ctxC = State.chalkboardCtx;
                        ctxC.save();
                        if (State.selectedChalk === 'eraser') {
                            ctxC.globalCompositeOperation = 'destination-out';
                            ctxC.beginPath();
                            ctxC.arc(localX, localY, 15, 0, Math.PI * 2);
                            ctxC.fill();
                        } else {
                            ctxC.globalCompositeOperation = 'source-over';
                            let col = "rgba(255,255,255,0.9)";
                            if (State.selectedChalk === 'red') col = "rgba(244,67,54,0.9)";
                            else if (State.selectedChalk === 'yellow') col = "rgba(255,235,59,0.9)";
                            else if (State.selectedChalk === 'blue') col = "rgba(33,150,243,0.9)";
                            else if (State.selectedChalk === 'green') col = "rgba(139,195,74,0.9)";
                            ctxC.fillStyle = col;
                            ctxC.beginPath();
                            ctxC.arc(localX, localY, 2.5, 0, Math.PI * 2);
                            ctxC.fill();
                        }
                        ctxC.restore();
                        return;
                    }

                    const playGiggleSound = () => {
                        try {
                            if (typeof BardMusic !== 'undefined' && BardMusic.ctx) {
                                const ctx = BardMusic.ctx;
                                const now = ctx.currentTime;
                                const playN = (f, start, dur) => {
                                    const o = ctx.createOscillator();
                                    const g = ctx.createGain();
                                    o.type = 'triangle';
                                    o.frequency.setValueAtTime(f, start);
                                    g.gain.setValueAtTime(0.04, start);
                                    g.gain.exponentialRampToValueAtTime(0.001, start + dur);
                                    o.connect(g);
                                    o.connect(BardMusic.masterGain || ctx.destination);
                                    o.start(start);
                                    o.stop(start + dur);
                                };
                                playN(600, now, 0.08);
                                playN(750, now + 0.06, 0.08);
                                playN(650, now + 0.12, 0.08);
                                playN(800, now + 0.18, 0.08);
                                playN(700, now + 0.24, 0.12);
                            }
                        } catch (e) { }
                    };

                    // P'tits personnages qui bougent
                    if (Math.hypot(clickX - 350, clickY - 600) < 130) {
                        State.npcBoyWavingUntil = Date.now() + 1500;
                        playGiggleSound();
                        return;
                    }
                    if (Math.hypot(clickX - 1570, clickY - 600) < 130) {
                        State.npcGirlWavingUntil = Date.now() + 1500;
                        playGiggleSound();
                        return;
                    }
                    return;
                }

                this.isDragging = true;
                this.startX = clickX;
                this.startY = clickY;
                this.lastY = e.clientY;
                this.hasDragged = false;
            }
        });

        canvas.addEventListener('pointermove', (e) => {
            e.preventDefault();
            const rect = canvas.getBoundingClientRect();
            const clickX = ((e.clientX - rect.left) / rect.width) * CONFIG.width;
            const clickY = ((e.clientY - rect.top) / rect.height) * CONFIG.height;

            if (State.isDrawingOnBoard && State.chalkboardCtx) {
                const boardWidth = CONFIG.width * 0.62;
                const boardX = (CONFIG.width - boardWidth) / 2;
                const boardY = 130;

                const localX = clickX - boardX;
                const localY = clickY - boardY;
                const ctxC = State.chalkboardCtx;

                ctxC.save();
                if (State.selectedChalk === 'eraser') {
                    ctxC.globalCompositeOperation = 'destination-out';
                    ctxC.strokeStyle = 'rgba(0,0,0,1)';
                    ctxC.lineWidth = 28;
                    ctxC.lineCap = 'round';
                    ctxC.lineJoin = 'round';
                } else {
                    ctxC.globalCompositeOperation = 'source-over';
                    let col = "rgba(255,255,255,0.9)";
                    if (State.selectedChalk === 'red') col = "rgba(244,67,54,0.9)";
                    else if (State.selectedChalk === 'yellow') col = "rgba(255,235,59,0.9)";
                    else if (State.selectedChalk === 'blue') col = "rgba(33,150,243,0.9)";
                    else if (State.selectedChalk === 'green') col = "rgba(139,195,74,0.9)";

                    ctxC.strokeStyle = col;
                    ctxC.lineWidth = 5;
                    ctxC.lineCap = 'round';
                    ctxC.lineJoin = 'round';
                }
                ctxC.beginPath();
                ctxC.moveTo(State.lastBoardX, State.lastBoardY);
                ctxC.lineTo(localX, localY);
                ctxC.stroke();
                ctxC.restore();

                State.lastBoardX = localX;
                State.lastBoardY = localY;
                return;
            }

            if (this.isDragging && State.mode === 'MENU') {
                if (Math.hypot(clickX - this.startX, clickY - this.startY) > 10) {
                    this.hasDragged = true;
                }

                if (State.freeExploreMode) {
                    const delta = e.clientY - this.lastY;
                    State.targetMenuScrollY -= delta * 1.5;
                    State.targetMenuScrollY = Math.max(0, State.targetMenuScrollY);
                }
                this.lastY = e.clientY;
            }
        });

        canvas.addEventListener('pointerup', (e) => {
            if (State.isDrawingOnBoard) {
                State.isDrawingOnBoard = false;
                return;
            }
            if (State.mode === 'MENU' && this.isDragging) {
                this.isDragging = false;
                if (!this.hasDragged) {
                    const rect = canvas.getBoundingClientRect();
                    const clickX = ((e.clientX - rect.left) / rect.width) * CONFIG.width;
                    const clickY = ((e.clientY - rect.top) / rect.height) * CONFIG.height;
                    const worldClickY = clickY + State.menuScrollY;

                    for (let n of State.pathNodes) {
                        if (Math.hypot(clickX - n.worldX, worldClickY - n.worldY) < 100) {
                            if (ProgressionManager.isSoundUnlocked(n.id)) {
                                if (State.playerMapX === undefined) {
                                    let activeNode = State.pathNodes.find((pn, i) => !State.masteredSounds.includes(pn.id.toLowerCase()) && (i === 0 || State.masteredSounds.includes(State.pathNodes[i - 1].id.toLowerCase())));
                                    State.playerMapX = activeNode ? activeNode.x : n.x;
                                    State.playerMapY = activeNode ? activeNode.y : n.y;
                                }
                                State.playerMapTargetX = n.x;
                                State.playerMapTargetY = n.y;
                                State.targetNode = n;
                                Engine.player.isMoving = true;
                            } else {
                                TTS.speak("Niveau verrouillé !");
                            }
                            break;
                        }
                    }
                }
            }
        });

        canvas.addEventListener('wheel', (e) => {
            if (State.mode === 'MENU') {
                if (State.freeExploreMode) {
                    State.targetMenuScrollY += e.deltaY;
                    State.targetMenuScrollY = Math.max(0, State.targetMenuScrollY);
                }
                e.preventDefault();
            }
        }, { passive: false });
    }
};

// --- UI ---
const UIManager = {
    activeSpeaker: null,
    dialogueLoopActive: false,

    showDialogue(text, speaker = null) {
        let cleanText = text;
        let detectedSpeaker = speaker;

        // Auto-détecter le locuteur s'il est au format "Nom : message"
        const match = text.match(/^([^:.\n]+)\s*[:.]\s*(.+)$/s);
        if (match) {
            const name = match[1].trim().toLowerCase();
            if (["lou", "fari", "éva", "eva", "téo", "teo", "timini", "teemeenee", "maman de teo", "maman de téo", "malgrafus", "élève", "mélina"].includes(name)) {
                detectedSpeaker = name;
                cleanText = match[2].trim();
            }
        }

        // Pendant l'introduction, nous masquons l'avatar pour laisser toute la place au dessin principal
        if (State.mode === 'INTRO') {
            detectedSpeaker = null;
        }

        this.activeSpeaker = detectedSpeaker;
        uiElements.dialogueText.innerHTML = cleanText;
        uiElements.dialogueBox.classList.remove('hidden');

        // Gérer visuellement le conteneur d'avatar en fonction du locuteur actif
        const container = document.getElementById('dialogue-avatar-container');
        if (container) {
            if (detectedSpeaker) {
                container.style.display = 'flex';
            } else {
                container.style.display = 'none';
            }
        }

        // Démarrer la boucle de rendu de l'avatar s'il y a un locuteur
        if (detectedSpeaker && !this.dialogueLoopActive) {
            this.dialogueLoopActive = true;
            this.renderAvatarLoop();
        }

        // Déclencher le TTS (Text-to-Speech)
        if (typeof TTS !== 'undefined' && TTS.speak) {
            // Nettoyer les caractères spéciaux et emojis pour la synthèse vocale
            const cleanSpokenText = cleanText.replace(/[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF]/g, "");
            TTS.speak(cleanSpokenText);
        }
    },

    hideDialogue() {
        uiElements.dialogueBox.classList.add('hidden');
        this.activeSpeaker = null;
        this.dialogueLoopActive = false;
        if (typeof TTS !== 'undefined' && typeof window.speechSynthesis !== 'undefined') {
            window.speechSynthesis.cancel();
        }
    },

    renderAvatarLoop() {
        if (!this.dialogueLoopActive) return;
        this.drawAvatar();
        requestAnimationFrame(() => this.renderAvatarLoop());
    },

    drawAvatar() {
        const container = document.getElementById('dialogue-avatar-container');
        if (State.mode === 'INTRO') {
            if (container) container.style.display = 'none';
            return;
        }
        const canvas = uiElements.dialogueAvatarCanvas;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const rawSpeaker = this.activeSpeaker ? this.activeSpeaker.toLowerCase() : null;
        const speaker = rawSpeaker ? rawSpeaker.replace(/é/g, 'e') : null;

        if (!speaker) {
            if (container) container.style.display = 'none';
            return;
        } else {
            if (container) container.style.display = 'flex';
        }

        const time = Date.now() / 1000;

        ctx.save();
        if (speaker === 'malgrafus') {
            const img = Data.images.intro_malgrafus;
            if (img) {
                const bounce = Math.sin(time * 3) * 3;
                ctx.drawImage(img, 10, 10 + bounce, 120, 120);
            }
        } else if (speaker === 'maman de teo') {
            const img = Data.images.intro_mage;
            if (img) {
                const bounce = Math.sin(time * 3) * 3;
                ctx.drawImage(img, 10, 10 + bounce, 120, 120);
            }
        } else if (speaker === 'timini' || speaker === 'teemeenee') {
            ctx.translate(70, 140);
            ctx.scale(1.7, 1.7);
            CinematicManager.draw2DRobot(ctx, time, true);
        } else if (['eva', 'lou', 'fari', 'teo'].includes(speaker)) {
            const colors = { eva: "#F06292", lou: "#FFD54F", fari: "#81C784", teo: "#4FC3F7" };
            const displayName = speaker.charAt(0).toUpperCase() + speaker.slice(1);
            ctx.translate(70, 115);
            ctx.scale(1.8, 1.8);
            CinematicManager.draw2DCharacter(ctx, speaker, displayName, colors[speaker], 0, 0, time, true, 1.0);
        } else if (speaker === 'eleve') {
            ctx.translate(70, 115);
            ctx.scale(1.8, 1.8);
            const p = Engine.player;
            CinematicManager.draw2DCharacter(ctx, p.gender === 'boy' ? 'teo' : 'eva', 'Joueur', p.colors.cloth, 0, 0, time, true, 1.0);
        }
        ctx.restore();
    }
};

// --- DEBUG MENU ---
window.DebugMenu = {
    init() {
        const select = document.getElementById('debug-sound-select');
        if (select) {
            ProgressionManager.ORDER.forEach(son => {
                const opt = document.createElement('option');
                opt.value = son;
                opt.innerText = son.toUpperCase();
                select.appendChild(opt);
            });
        }

        window.addEventListener('keydown', (e) => {
            if (e.key === 'F4') {
                e.preventDefault();
                this.toggle();
            }
        });

        const lvlInput = document.getElementById('debug-level');
        if (lvlInput) lvlInput.value = Engine.player.level;
    },

    toggle() {
        const ui = document.getElementById('debug-ui');
        if (ui) ui.classList.toggle('hidden');
        const lvlInput = document.getElementById('debug-level');
        if (lvlInput) lvlInput.value = Engine.player.level;
    },

    applyLevel() {
        const val = parseInt(document.getElementById('debug-level').value);
        if (val > 0) {
            Engine.player.level = val;
            Engine.player.xp = val * 100;
            ProgressionManager.save();
            if (State.mode === 'PROFILE') window.openProfile();
        }
    },

    unlockAll() {
        State.masteredSounds = [...ProgressionManager.ORDER];
        ProgressionManager.save();
        alert("Tous les sons débloqués ! (Rechargez le jeu si nécessaire)");
    },

    clearSave() {
        if (confirm("Êtes-vous sûr de vouloir effacer toute la progression ?")) {
            localStorage.removeItem('misquest_progression');
            location.reload();
        }
    },

    startBattle() {
        const son = document.getElementById('debug-sound-select').value;
        this.toggle();
        uiElements.mainMenu.classList.add('hidden');
        uiElements.profileUI.classList.add('hidden');
        uiElements.charEditorUI.classList.add('hidden');
        State.mode = 'EXERCISE';
        BattleManager.startBattle({ name: `Monstre [${son.toUpperCase()}]`, son: son, hp: 4 });
    },

    startTrial() {
        const son = document.getElementById('debug-sound-select').value;
        this.toggle();
        uiElements.mainMenu.classList.add('hidden');
        uiElements.profileUI.classList.add('hidden');
        uiElements.charEditorUI.classList.add('hidden');
        State.mode = 'EXERCISE';

        // Setup direct pour bypasser les règles standards et forcer l'épreuve boss
        BattleManager.currentEnemy = { name: `BOSS [${son.toUpperCase()}]`, son: son, hp: 8 };
        BattleManager.activeSon = son;
        BattleManager.questionsSequence = [];
        BattleManager.addTrialSteps(son);
        BattleManager.currentQuestionIndex = 0;
        const nonDiscoveryCount = BattleManager.questionsSequence.filter(q => !q.isDiscovery).length;
        BattleManager.maxEnemyHP = nonDiscoveryCount > 0 ? nonDiscoveryCount : 1;
        BattleManager.enemyHP = BattleManager.maxEnemyHP;
        BattleManager.playerHP = 3;
        BattleManager.maxPlayerHP = 3;

        uiElements.enemySpriteImg.classList.add('hidden');
        uiElements.backBtn.classList.add('hidden');
        uiElements.enemyName.innerText = BattleManager.currentEnemy.name;
        BattleManager.updateHPBars();
        uiElements.battleUI.classList.remove('hidden');
        BattleManager.loadQuestion();
    }
};

// --- ACTIONS ---
window.continueGame = () => {
    uiElements.mainMenu.classList.add('hidden');
    uiElements.backBtn.classList.remove('hidden');
    State.mode = 'MENU';
    ProgressionManager.load(window.activeSaveSlot || 1);

    // Guidage automatique vers le premier niveau si nouvelle partie
    if (!State.masteredSounds || State.masteredSounds.length === 0) {
        setTimeout(() => {
            if (State.pathNodes && State.pathNodes.length > 0) {
                const firstNode = State.pathNodes[0];
                if (firstNode) {
                    // Positionner d'abord le joueur un peu plus bas ou au point de départ
                    State.playerMapX = firstNode.x;
                    State.playerMapY = firstNode.y + 150;

                    // Déclencher le mouvement vers le premier nœud
                    State.playerMapTargetX = firstNode.x;
                    State.playerMapTargetY = firstNode.y;
                    State.targetNode = firstNode;
                    Engine.player.isMoving = true;

                    if (typeof TTS !== 'undefined') {
                        TTS.speak("C'est parti ! En route pour ta première aventure !");
                    }
                }
            }
        }, 800);
    }
};

window.startGame = () => {
    uiElements.mainMenu.classList.add('hidden');

    // Déblocage indispensable du moteur audio via l'interaction utilisateur
    if ('speechSynthesis' in window) {
        try {
            const unlockUtterance = new SpeechSynthesisUtterance(' ');
            unlockUtterance.volume = 0;
            window.speechSynthesis.speak(unlockUtterance);
        } catch (e) { }
    }

    // Lancer la musique de la taverne !
    try {
        BardMusic.playTheme();
    } catch (e) {
        console.error("Impossible de lancer la musique :", e);
    }

    CinematicManager.start();
};

const HAIR_COLORS = ["#FFD54F", "#795548", "#3E2723", "#000000", "#FF8A65", "#E0E0E0"];
const SKIN_COLORS = ["#FFE0B2", "#FFCCBC", "#F5CBA7", "#8D6E63", "#5D4037", "#3E2723"];
const CLOTH_COLORS = ["#1E88E5", "#E53935", "#43A047", "#FDD835", "#8E24AA", "#FB8C00"];
const COSTUMES_LIST = ["tshirt", "stripes", "hoodie", "jacket"];
const BOY_STYLES = [0, 1, 2, 3];
const GIRL_STYLES = [4, 5, 6, 7];

window.updateEditorUI = () => {
    // 1. Gender Selection Highlight
    const btnBoy = document.getElementById('gender-btn-boy');
    const btnGirl = document.getElementById('gender-btn-girl');
    if (btnBoy && btnGirl) {
        if (Engine.player.gender === 'boy') {
            btnBoy.style.border = '2.5px solid #FFD54F';
            btnBoy.style.transform = 'scale(1.05)';
            btnBoy.style.boxShadow = '0 0 10px rgba(255,213,79,0.6)';

            btnGirl.style.border = '2.5px solid #F48FB1';
            btnGirl.style.transform = 'scale(1)';
            btnGirl.style.boxShadow = 'none';
        } else {
            btnGirl.style.border = '2.5px solid #FFD54F';
            btnGirl.style.transform = 'scale(1.05)';
            btnGirl.style.boxShadow = '0 0 10px rgba(255,213,79,0.6)';

            btnBoy.style.border = '2.5px solid #90CAF9';
            btnBoy.style.transform = 'scale(1)';
            btnBoy.style.boxShadow = 'none';
        }
    }

    // 2. Hair Style
    const pHair = document.getElementById('preview-hair');
    if (pHair) {
        const isGirl = Engine.player.gender === 'girl';
        const styles = isGirl ? GIRL_STYLES : BOY_STYLES;
        const emojis = isGirl ? ['👧', '👩', '👩‍🦱', '👱‍♀️'] : ['👦', '👱', '🦱', '🧑‍🎤'];
        let idx = styles.indexOf(Engine.player.hairStyle);
        if (idx === -1) {
            Engine.player.hairStyle = styles[0];
            idx = 0;
        }
        pHair.innerText = emojis[idx];
    }

    // 3. Hair Color
    const pHairColor = document.getElementById('preview-hairColor');
    if (pHairColor) pHairColor.style.backgroundColor = Engine.player.colors.hair || HAIR_COLORS[0];

    // 4. Skin Color
    const pSkinColor = document.getElementById('preview-skinColor');
    if (pSkinColor) pSkinColor.style.backgroundColor = Engine.player.colors.skin || SKIN_COLORS[0];

    // 5. Costume
    const pCostume = document.getElementById('preview-costume');
    if (pCostume) {
        const idx = COSTUMES_LIST.indexOf(Engine.player.costume);
        pCostume.innerText = ['👕', '🧙', '🛡️', '🏹'][idx !== -1 ? idx : 0];
    }

    // 6. Cloth Color
    const pClothColor = document.getElementById('preview-clothColor');
    if (pClothColor) pClothColor.style.backgroundColor = Engine.player.colors.cloth || CLOTH_COLORS[0];

    // 7. Accessory
    const pAccessory = document.getElementById('preview-accessory');
    if (pAccessory) {
        pAccessory.innerText = ['✘', '🎀', '✨', '👑', '👓'][Engine.player.accessory || 0];
    }
};

window.selectGender = (gender) => {
    Engine.player.gender = gender;
    const styles = gender === 'girl' ? GIRL_STYLES : BOY_STYLES;
    if (!styles.includes(Engine.player.hairStyle)) {
        Engine.player.hairStyle = styles[0];
    }
    window.updateEditorUI();
};

window.changePlayerAttr = (attr, dir) => {
    if (attr === 'hair') {
        const styles = Engine.player.gender === 'girl' ? GIRL_STYLES : BOY_STYLES;
        let idx = styles.indexOf(Engine.player.hairStyle);
        if (idx === -1) idx = 0;
        idx = (idx + dir + styles.length) % styles.length;
        Engine.player.hairStyle = styles[idx];
    } else if (attr === 'hairColor') {
        let idx = HAIR_COLORS.indexOf(Engine.player.colors.hair);
        if (idx === -1) idx = 0;
        idx = (idx + dir + HAIR_COLORS.length) % HAIR_COLORS.length;
        Engine.player.colors.hair = HAIR_COLORS[idx];
    } else if (attr === 'skinColor') {
        let idx = SKIN_COLORS.indexOf(Engine.player.colors.skin);
        if (idx === -1) idx = 0;
        idx = (idx + dir + SKIN_COLORS.length) % SKIN_COLORS.length;
        Engine.player.colors.skin = SKIN_COLORS[idx];
    } else if (attr === 'costume') {
        let idx = COSTUMES_LIST.indexOf(Engine.player.costume);
        if (idx === -1) idx = 0;
        idx = (idx + dir + COSTUMES_LIST.length) % COSTUMES_LIST.length;
        Engine.player.costume = COSTUMES_LIST[idx];
    } else if (attr === 'clothColor') {
        let idx = CLOTH_COLORS.indexOf(Engine.player.colors.cloth);
        if (idx === -1) idx = 0;
        idx = (idx + dir + CLOTH_COLORS.length) % CLOTH_COLORS.length;
        Engine.player.colors.cloth = CLOTH_COLORS[idx];
    } else if (attr === 'accessory') {
        let val = Engine.player.accessory || 0;
        val = (val + dir + 5) % 5;
        Engine.player.accessory = val;
    }
    window.updateEditorUI();
};

function initCharacterEditor() {
    window.updateEditorUI();
    document.getElementById('confirm-char-btn').onclick = () => {
        uiElements.charEditorUI.classList.add('hidden');
        State.hasSeenIntro = true;
        ProgressionManager.save();
        window.continueGame();
    };
}

window.openProfile = () => {
    State.mode = 'PROFILE';
    uiElements.profileUI.classList.remove('hidden');
    uiElements.mainMenu.classList.add('hidden');
    uiElements.backBtn.classList.add('hidden');

    // --- INSIGNES / OBJECTIFS DU PROGRAMME CP ---
    const badgesContainer = document.getElementById('profile-badges');
    badgesContainer.innerHTML = '';

    const mastered = State.masteredSounds || [];
    const completedQuests = State.completedLessonsQuests || [];

    let badgeAdded = false;

    // 1. Badges de Leçons / Règles de grammaire validées
    const lessonBadgesList = [
        { key: 'maj', label: '👑 Majuscule', title: 'Règle de la Majuscule validée !' },
        { key: 'point', label: '🎯 Point', title: 'Règle du Point validée !' },
        { key: 'sujet', label: '👤 Sujet', title: 'Règle du Sujet validée !' },
        { key: 'verbe', label: '⚡ Verbe', title: 'Règle du Verbe validée !' }
    ];

    lessonBadgesList.forEach(lb => {
        const isUnlocked = completedQuests.some(q => q.startsWith(lb.key + '_'));
        if (isUnlocked) {
            badgesContainer.innerHTML += `
                <div style="background: linear-gradient(180deg, #9C27B0 0%, #673AB7 100%); border: 1.5px solid #E1BEE7; border-radius: 18px; height: 36px; padding: 0 12px; display: inline-flex; align-items: center; justify-content: center; font-size: 11px; font-weight: bold; color: white; box-shadow: 0 2px 4px rgba(0,0,0,0.15); white-space: nowrap;" title="${lb.title}">
                    ${lb.label}
                </div>
            `;
            badgeAdded = true;
        }
    });

    // 2. Badges des Sons validés (En plus gros !)
    mastered.forEach(s => {
        const displayS = s.replace("_", "/").toUpperCase();
        badgesContainer.innerHTML += `
            <div style="background: linear-gradient(180deg, #4CAF50 0%, #2E7D32 100%); border: 1.5px solid #81C784; border-radius: 50%; width: 36px; height: 36px; display: inline-flex; align-items: center; justify-content: center; font-size: 13px; font-weight: bold; color: white; box-shadow: 0 2px 4px rgba(0,0,0,0.15); flex-shrink: 0;" title="Son [${displayS}] validé !">
                ${displayS}
            </div>
        `;
        badgeAdded = true;
    });

    if (!badgeAdded) {
        badgesContainer.innerHTML = `<span style="font-size: 10px; color: #78909C; font-style: italic; text-align: center; width: 100%;">Aucun badge ni son validé pour le moment. Fais des exercices pour en gagner !</span>`;
    }

    // --- LEÇONS (Règles de Grammaire / Orthographe) ---
    const LessonsRules = [
        { id: "maj", title: "La Majuscule", text: "Chaque phrase commence par une lettre majuscule.", unlockLevel: 1 },
        { id: "point", title: "Le Point", text: "Chaque phrase se termine par un point.", unlockLevel: 1 },
        { id: "sujet", title: "Le Sujet", text: "Le sujet indique de qui ou de quoi on parle dans la phrase.", unlockLevel: 2 },
        { id: "verbe", title: "Le Verbe", text: "Le verbe exprime l'action ou l'état dans la phrase.", unlockLevel: 2 }
    ];

    const lessonsContainer = document.getElementById('profile-lessons');
    if (lessonsContainer) {
        lessonsContainer.innerHTML = '';
        LessonsRules.forEach(rule => {
            if (Engine.player.level >= rule.unlockLevel) {
                lessonsContainer.innerHTML += `
                    <div style="margin-bottom: 15px; border-bottom: 1px dashed rgba(255,255,255,0.3); padding-bottom: 10px;">
                        <span style="color: #E1BEE7; font-family: 'Comic Sans MS'; font-size: 16px; font-weight: bold; text-shadow: 1px 1px 2px #000;">✨ ${rule.title}</span><br>
                        <span style="font-size: 20px; line-height: 1.5; color: #FFF;">${rule.text}</span>
                    </div>
                `;
            }
        });

        if (lessonsContainer.innerHTML === '') {
            lessonsContainer.innerHTML = '<span style="color: #aaa; font-family: \'Comic Sans MS\'; font-size: 14px; font-style: italic;">Tes leçons sont vides... Monte de niveau pour révéler les secrets de la grammaire !</span>';
        }
    }
};

window.closeProfile = () => {
    State.mode = 'MENU';
    uiElements.profileUI.classList.add('hidden');
    uiElements.backBtn.classList.remove('hidden');
};

window.openCharEditorFromProfile = () => {
    uiElements.profileUI.classList.add('hidden');
    State.mode = 'CHAR_EDITOR';
    uiElements.charEditorUI.classList.remove('hidden');
    if (!window.editorInitialized) {
        initCharacterEditor();
        window.editorInitialized = true;
    }
};

document.getElementById('back-btn').onclick = () => {
    if (State.mode === 'MENU') {
        State.mode = 'MAIN_MENU';
        uiElements.mainMenu.classList.remove('hidden');
        uiElements.backBtn.classList.add('hidden');

        // Reset explore mode
        State.freeExploreMode = false;
        const btn = document.getElementById('debug-explore-btn');
        if (btn) {
            btn.style.background = "linear-gradient(180deg, #E53935 0%, #C62828 100%)";
            btn.style.borderColor = "#FF8A80";
            btn.innerText = "🛠️ DEBUG EXPLORATION";
            btn.classList.add('hidden');
        }
    } else {
        State.mode = 'MENU';
    }
};

// ==========================================
// LEÇONS ÉVOLUTIVES INTERACTIF SYSTEM
// ==========================================
window.activeLessonsLesson = 'maj';
window.activeLessonsLevel = 'cp';
window.lessonsViewMode = 'lesson';
window.selectedLessonsTokens = new Set();

const LESSONS_LOCKS = {
    "maj": null,
    "point": "l",
    "sujet": "l",
    "verbe": "r",
    "cod": "f",
    "lieu": "p",
    "adj": "m",
    "neg": "m",
    "coi": "j",
    "genre": "eu_oeu",
    "pluriel": "er_ez",
    "pluriel_x": "x",
    "homophones": "h_w",
    "nom": "ch",
    "det": "on",
    "pronom": "ou",
    "conjugaison": "in_un"
};

const LESSONS_DETAILS = {
    "maj": { name: "La Majuscule", icon: "👑" },
    "point": { name: "Le Point", icon: "🛑" },
    "sujet": { name: "Le Sujet", icon: "👤" },
    "verbe": { name: "Le Verbe", icon: "🏃" },
    "cod": { name: "Le C.O.D.", icon: "📦" },
    "lieu": { name: "Le Lieu", icon: "📍" },
    "adj": { name: "L'Adjectif", icon: "✏️" },
    "neg": { name: "La Négation", icon: "❌" },
    "coi": { name: "Le C.O.I.", icon: "✉️" },
    "genre": { name: "Le Genre", icon: "🚻" },
    "pluriel": { name: "Pluriel en s", icon: "👥" },
    "pluriel_x": { name: "Pluriel en x", icon: "💎" },
    "homophones": { name: "Homophones", icon: "🔤" },
    "nom": { name: "Le Nom", icon: "🏷️" },
    "det": { name: "Déterminant", icon: "📦" },
    "pronom": { name: "Le Pronom", icon: "👤" },
    "conjugaison": { name: "Le Présent", icon: "⏰" }
};

window.isLessonsLessonUnlocked = (lessonId) => {
    const requiredSound = LESSONS_LOCKS[lessonId];
    if (!requiredSound) return true;
    return ProgressionManager.isSoundUnlocked(requiredSound);
};

window.renderLessonsTabs = () => {
    const container = document.getElementById('lessons-tabs-container');
    if (!container) return;

    container.innerHTML = '';
    Object.entries(LESSONS_DETAILS).forEach(([lessonId, info]) => {
        const isUnlocked = window.isLessonsLessonUnlocked(lessonId);
        const btn = document.createElement('button');
        btn.id = `lessons-tab-${lessonId}`;
        btn.className = 'menu-btn';
        btn.style.fontSize = '11px';
        btn.style.padding = '8px';
        btn.style.minWidth = '110px';
        btn.style.display = 'inline-flex';
        btn.style.alignItems = 'center';
        btn.style.justifyContent = 'center';
        btn.style.gap = '5px';
        btn.style.flexShrink = '0';

        if (!isUnlocked) {
            btn.innerHTML = `🔒 ${info.name}`;
            btn.style.opacity = '0.5';
            btn.style.cursor = 'not-allowed';
            btn.style.background = 'rgba(255,255,255,0.05)';
            btn.style.borderColor = 'rgba(255,255,255,0.1)';
        } else {
            btn.innerHTML = `${info.icon} ${info.name.toUpperCase()}`;
            btn.classList.toggle('active', lessonId === window.activeLessonsLesson);
        }

        btn.onclick = () => {
            if (!isUnlocked) {
                if (typeof TTS !== 'undefined' && TTS.speak) {
                    TTS.speak("Leçon verrouillée. Débloque plus de sons dans ton aventure pour l'ouvrir !");
                }
                return;
            }
            window.selectLessonsLesson(lessonId);
        };

        container.appendChild(btn);
    });
};

window.openLessons = () => {
    State.mode = 'LESSONS';
    uiElements.profileUI.classList.add('hidden');
    document.getElementById('lessons-ui').classList.remove('hidden');

    // Niveau automatique bloqué sur CP
    window.activeLessonsLevel = 'cp';
    window.activeLessonsLesson = 'maj';

    // Masquer la classe CE1 sur le livre
    const lessonbook = document.getElementById('lessonbook');
    lessonbook.classList.remove('mode-ce1');

    // Initialiser le mode d'affichage à 'Leçon'
    window.setLessonsViewMode('lesson');

    // Générer et afficher les onglets
    window.renderLessonsTabs();

    // Activer l'onglet initial
    window.selectLessonsLesson('maj');
};

window.closeLessons = () => {
    State.mode = 'PROFILE';
    document.getElementById('lessons-ui').classList.add('hidden');
    uiElements.profileUI.classList.remove('hidden');

    // Arrêter immédiatement la synthèse vocale
    if (typeof window.speechSynthesis !== 'undefined') {
        window.speechSynthesis.cancel();
    }
};

window.setLessonsLevel = (level) => {
    if (window.activeLessonsLevel === level) return;
    window.activeLessonsLevel = level;
    State.activeLessonsQuestIndex = 0; // RESET ACTIVE QUEST ON LEVEL SWITCH!

    document.getElementById('lessons-btn-cp').classList.toggle('active', level === 'cp');
    document.getElementById('lessons-btn-ce1').classList.toggle('active', level === 'ce1');

    const lessonbook = document.getElementById('lessonbook');
    if (level === 'ce1') {
        lessonbook.classList.add('mode-ce1');
    } else {
        lessonbook.classList.remove('mode-ce1');
    }

    window.triggerLessonsSparkles();
    window.updateLessonsView();
};

window.setLessonsViewMode = (mode) => {
    window.lessonsViewMode = mode;

    const lessonBtn = document.getElementById('lessons-btn-view-lesson');
    const practiceBtn = document.getElementById('lessons-btn-view-practice');
    const lessonPage = document.getElementById('lessons-page-lesson');
    const practicePage = document.getElementById('lessons-page-practice');

    if (mode === 'lesson') {
        if (lessonBtn) lessonBtn.classList.add('active');
        if (practiceBtn) practiceBtn.classList.remove('active');
        if (lessonPage) lessonPage.classList.remove('hidden');
        if (practicePage) practicePage.classList.add('hidden');

        // Lire automatiquement la leçon à voix haute pour les non-lecteurs
        setTimeout(() => {
            if (typeof window.speakLessonsLesson === 'function') {
                window.speakLessonsLesson();
            }
        }, 150);
    } else {
        if (lessonBtn) lessonBtn.classList.remove('active');
        if (practiceBtn) practiceBtn.classList.add('active');
        if (lessonPage) lessonPage.classList.add('hidden');
        if (practicePage) practicePage.classList.remove('hidden');

        // Arrêter la lecture si on passe à l'épreuve/entraînement
        if (typeof window.speechSynthesis !== 'undefined') {
            window.speechSynthesis.cancel();
        }
    }

    try {
        window.triggerLessonsSparkles();
    } catch (e) { }
};

window.speakLessonsLesson = () => {
    const data = window.LessonsData[window.activeLessonsLesson][window.activeLessonsLevel];
    if (!data) return;

    // Fonction utilitaire locale pour supprimer les balises HTML proprement
    const stripHtml = (html) => {
        const tmp = document.createElement("div");
        tmp.innerHTML = html;
        return tmp.textContent || tmp.innerText || "";
    };

    try {
        const rawTitle = window.activeLessonsLevel === 'cp' ? data.titleCp : data.titleCe1;
        // Supprimer les émojis du titre pour éviter de faire lire des caractères bizarres
        const cleanTitle = stripHtml(rawTitle).replace(/[👑🛡ï¸ ⚡🛑]/g, '').trim();
        const cleanRule = stripHtml(data.ruleDesc).replace(/[👑🛡ï¸ ⚡🛑]/g, '').trim();
        const cleanFormula = stripHtml(data.formula).trim();

        // Dire le titre, puis la leçon, et enfin la formule magique
        const speechText = `${cleanTitle}. ${cleanRule}. La règle orthographique est : ${cleanFormula}`;

        if (typeof TTS !== 'undefined' && typeof TTS.speak === 'function') {
            TTS.speak(speechText);
        }
    } catch (e) {
        console.error("[MisQuest] Error in speakLessonsLesson:", e);
    }
};

window.selectLessonsLesson = (lessonId) => {
    if (!window.isLessonsLessonUnlocked(lessonId)) return;
    window.activeLessonsLesson = lessonId;
    State.activeLessonsQuestIndex = 0; // RESET ACTIVE QUEST ON LESSON SWITCH!

    // Gérer les onglets actifs
    Object.keys(LESSONS_LOCKS).forEach(tabId => {
        const tabEl = document.getElementById(`lessons-tab-${tabId}`);
        if (tabEl) {
            tabEl.classList.toggle('active', tabId === lessonId);
        }
    });

    window.triggerLessonsSparkles();
    window.updateLessonsView();
};

window.selectLessonsQuest = (index) => {
    State.activeLessonsQuestIndex = index;
    window.selectedLessonsTokens.clear();

    // Petit son de switch de quête
    try {
        if (typeof BardMusic !== 'undefined' && BardMusic.ctx) {
            const ctx = BardMusic.ctx;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(400 + index * 100, ctx.currentTime);
            gain.gain.setValueAtTime(0.04, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
            osc.connect(gain);
            gain.connect(BardMusic.masterGain || ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.16);
        }
    } catch (e) { }

    window.updateLessonsView();
};

window.updateLessonsView = () => {
    const data = window.LessonsData[window.activeLessonsLesson][window.activeLessonsLevel];
    if (!data) return;

    // Réinitialiser la sélection
    window.selectedLessonsTokens.clear();

    // Mettre à jour la page gauche
    const titleEl = document.getElementById('lessons-title');
    const subtitleHero = document.getElementById('lessons-subtitle-hero-ce1');
    const ruleDesc = document.getElementById('lessons-rule-desc');
    const formulaText = document.getElementById('lessons-formula-text');
    const exampleDisplay = document.getElementById('lessons-example-sentence-display');
    const footer = document.getElementById('lessons-evolution-footer');

    // Page droite (Terrain)
    const instruction = document.getElementById('lessons-playground-instruction');
    const teacherSpeech = document.getElementById('lessons-teacher-speech-bubble');
    const teacherIcon = document.getElementById('lessons-teacher-icon');

    // Obtenir la quête active
    const activeQuestIdx = State.activeLessonsQuestIndex || 0;
    const currentQuest = data.quests[activeQuestIdx];

    // Injecter/Mettre à jour le sélecteur de quêtes
    const practicePage = document.getElementById('lessons-page-practice');
    if (practicePage) {
        let questSelector = document.getElementById('lessons-quest-selector');
        if (!questSelector) {
            // Créer le sélecteur de quêtes
            questSelector = document.createElement('div');
            questSelector.id = 'lessons-quest-selector';
            questSelector.className = 'quest-selector-container';
            // L'insérer au tout début de la page droite d'entraînement, juste sous le header de la page droite
            const board = practicePage.querySelector('.interactive-board');
            if (board) {
                board.insertBefore(questSelector, board.firstChild);
            }
        }

        // Remplir le sélecteur avec les boutons des 3 quêtes
        questSelector.innerHTML = '';
        data.quests.forEach((quest, index) => {
            const btn = document.createElement('button');
            btn.className = `quest-tab-btn ${index === activeQuestIdx ? 'active' : ''}`;
            const questId = `${window.activeLessonsLesson}_${window.activeLessonsLevel}_${index}`;
            if (State.completedLessonsQuests && State.completedLessonsQuests.includes(questId)) {
                btn.classList.add('completed');
            }
            // Nom court pour l'onglet : Quête I, II, III
            const shortName = `Quête ${index === 0 ? 'I' : index === 1 ? 'II' : 'III'}`;
            btn.innerText = shortName;
            btn.title = quest.name; // Nom complet au survol
            btn.addEventListener('click', () => {
                window.selectLessonsQuest(index);
            });
            questSelector.appendChild(btn);
        });
    }

    // Fade out rapide
    const animElements = [titleEl, subtitleHero, ruleDesc, formulaText, exampleDisplay, footer, instruction, teacherSpeech];
    animElements.forEach(el => {
        if (el) {
            el.style.opacity = '0';
            el.style.transform = 'translateY(5px)';
        }
    });

    setTimeout(() => {
        if (titleEl) {
            titleEl.innerHTML = window.activeLessonsLevel === 'cp' ? data.titleCp : data.titleCe1;
        }

        if (subtitleHero) {
            if (window.activeLessonsLevel === 'ce1') {
                subtitleHero.innerHTML = data.subtitleCe1 || '';
                subtitleHero.style.display = 'block';
            } else {
                subtitleHero.style.display = 'none';
            }
        }

        ruleDesc.innerHTML = data.ruleDesc;
        formulaText.innerHTML = data.formula;
        exampleDisplay.innerHTML = data.example;
        footer.innerHTML = data.footer;

        // Pour la page droite, utiliser les consignes de la quête active
        if (currentQuest) {
            instruction.innerHTML = `<strong style="color: #ffb74d; font-family: 'Comic Sans MS', sans-serif;">${currentQuest.name}</strong><br>${currentQuest.instruction}`;
            teacherSpeech.innerHTML = currentQuest.wizard;
        } else {
            instruction.innerHTML = data.instruction || '';
            teacherSpeech.innerHTML = data.wizard || '';
        }
        teacherIcon.innerText = '🧙‍♂️';

        // Construire la phrase d'épreuve
        window.buildLessonsSentence();

        // Fade in
        animElements.forEach(el => {
            if (el) {
                // Pour le sous-titre, seulement s'il est actif
                if (el === subtitleHero && window.activeLessonsLevel !== 'ce1') {
                    return;
                }
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
            }
        });

        // Lire automatiquement la leçon à voix haute pour les non-lecteurs (seulement en mode leçon)
        setTimeout(() => {
            if (window.lessonsViewMode === 'lesson') {
                window.speakLessonsLesson();
            }
        }, 300);
    }, 150);
};

window.buildLessonsSentence = () => {
    const container = document.getElementById('lessons-sentence-container');
    if (!container) return;
    container.innerHTML = '';

    const data = window.LessonsData[window.activeLessonsLesson][window.activeLessonsLevel];
    if (!data) return;

    const activeQuestIdx = State.activeLessonsQuestIndex || 0;
    const currentQuest = data.quests[activeQuestIdx];
    const sentenceSource = currentQuest ? currentQuest.sentence : (data.sentence || []);

    sentenceSource.forEach((word, idx) => {
        const token = document.createElement('span');
        token.className = 'word-token';
        token.innerText = word;
        token.dataset.index = idx;

        token.addEventListener('click', () => {
            window.toggleLessonsToken(idx, token);
        });

        container.appendChild(token);
    });
};

window.toggleLessonsToken = (idx, token) => {
    if (window.selectedLessonsTokens.has(idx)) {
        window.selectedLessonsTokens.delete(idx);
        token.classList.remove('selected');
    } else {
        window.selectedLessonsTokens.add(idx);
        token.classList.add('selected');
    }

    // Petit bip
    try {
        if (typeof BardMusic !== 'undefined' && BardMusic.ctx) {
            const ctx = BardMusic.ctx;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(600 + Math.random() * 200, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(1000, ctx.currentTime + 0.1);
            gain.gain.setValueAtTime(0.05, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
            osc.connect(gain);
            gain.connect(BardMusic.masterGain || ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.11);
        }
    } catch (e) { }
};

window.validateLessonsExercise = () => {
    const data = window.LessonsData[window.activeLessonsLesson][window.activeLessonsLevel];
    if (!data) return;

    const activeQuestIdx = State.activeLessonsQuestIndex || 0;
    const currentQuest = data.quests[activeQuestIdx];
    const correctIndices = currentQuest ? currentQuest.correctIndices : data.correctIndices;

    let isCorrect = true;
    if (window.selectedLessonsTokens.size !== correctIndices.length) {
        isCorrect = false;
    } else {
        for (let idx of correctIndices) {
            if (!window.selectedLessonsTokens.has(idx)) {
                isCorrect = false;
            }
        }
    }

    const teacherSpeech = document.getElementById('lessons-teacher-speech-bubble');
    const teacherIcon = document.getElementById('lessons-teacher-icon');

    if (isCorrect) {
        teacherIcon.innerText = '🧙‍♂️✨';
        window.triggerLessonsConfetti();

        // Jouer son de succès
        try {
            if (typeof BardMusic !== 'undefined' && BardMusic.ctx) {
                const ctx = BardMusic.ctx;
                const now = ctx.currentTime;
                const playN = (f, s, d) => {
                    const o = ctx.createOscillator();
                    const g = ctx.createGain();
                    o.type = 'sine';
                    o.frequency.setValueAtTime(f, s);
                    g.gain.setValueAtTime(0.08, s);
                    g.gain.exponentialRampToValueAtTime(0.001, s + d);
                    o.connect(g);
                    o.connect(BardMusic.masterGain || ctx.destination);
                    o.start(s);
                    o.stop(s + d);
                };
                playN(523.25, now, 0.1);
                playN(659.25, now + 0.08, 0.1);
                playN(783.99, now + 0.16, 0.1);
                playN(1046.50, now + 0.24, 0.3);
            }
        } catch (e) { }

        // ENREGISTRER LA RÉUSSITE DE LA QUÊTE !
        const questId = `${window.activeLessonsLesson}_${window.activeLessonsLevel}_${activeQuestIdx}`;
        if (!State.completedLessonsQuests.includes(questId)) {
            State.completedLessonsQuests.push(questId);
            ProgressionManager.save();
        }

        // Mettre à jour l'affichage pour montrer le ✔ doré sur l'onglet de quête
        const btn = document.querySelectorAll('.quest-tab-btn')[activeQuestIdx];
        if (btn) {
            btn.classList.add('completed');
        }

        teacherSpeech.innerHTML = `<strong style='color: #4caf50;'>Merveilleux !</strong> Tu as accompli la quête : <span style="color: #FFD54F;">${currentQuest ? currentQuest.name : 'Épreuve'}</span> !`;
    } else {
        teacherIcon.innerText = '🧙‍♂️💤';

        // Jouer son d'erreur
        try {
            if (typeof BardMusic !== 'undefined' && BardMusic.ctx) {
                const ctx = BardMusic.ctx;
                const o = ctx.createOscillator();
                const g = ctx.createGain();
                o.type = 'sawtooth';
                o.frequency.setValueAtTime(200, ctx.currentTime);
                o.frequency.linearRampToValueAtTime(100, ctx.currentTime + 0.2);
                g.gain.setValueAtTime(0.08, ctx.currentTime);
                g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
                o.connect(g);
                o.connect(BardMusic.masterGain || ctx.destination);
                o.start();
                o.stop(ctx.currentTime + 0.25);
            }
        } catch (e) { }

        teacherSpeech.innerHTML = `<strong style='color: #f44336;'>Presque !</strong> Relis bien la formule de gauche et réessaie.`;
    }
};

window.triggerLessonsSparkles = () => {
    for (let i = 0; i < 10; i++) {
        const sparkle = document.createElement('div');
        sparkle.className = 'sparkle';
        sparkle.innerText = ['✨', '⭐', '⚡', '🌟'][Math.floor(Math.random() * 4)];

        const controller = document.querySelector('.progression-controller');
        if (!controller) return;
        const rect = controller.getBoundingClientRect();
        sparkle.style.left = `${rect.left + rect.width / 2 + (Math.random() - 0.5) * 150}px`;
        sparkle.style.top = `${rect.top + rect.height / 2 + (Math.random() - 0.5) * 40}px`;

        document.body.appendChild(sparkle);

        setTimeout(() => {
            sparkle.style.opacity = '1';
            sparkle.style.transform = `translate(${(Math.random() - 0.5) * 80}px, ${(Math.random() - 0.5) * 80}px) scale(${Math.random() * 1.2 + 0.5})`;
        }, 30);

        setTimeout(() => {
            sparkle.style.opacity = '0';
            setTimeout(() => sparkle.remove(), 300);
        }, 400);
    }
};

window.triggerLessonsConfetti = () => {
    for (let i = 0; i < 20; i++) {
        const sparkle = document.createElement('div');
        sparkle.className = 'sparkle';
        sparkle.innerText = ['✨', '🌸', '💫', '⚡'][Math.floor(Math.random() * 4)];

        const board = document.getElementById('lessons-sentence-container');
        if (!board) return;
        const rect = board.getBoundingClientRect();
        sparkle.style.left = `${rect.left + rect.width / 2 + (Math.random() - 0.5) * 100}px`;
        sparkle.style.top = `${rect.top + rect.height / 2 + (Math.random() - 0.5) * 30}px`;

        document.body.appendChild(sparkle);

        setTimeout(() => {
            sparkle.style.opacity = '1';
            sparkle.style.transform = `translate(${(Math.random() - 0.5) * 200}px, ${(Math.random() - 0.5) * 120 - 60}px) rotate(${Math.random() * 360}deg) scale(${Math.random() * 1.4 + 0.5})`;
        }, 30);

        setTimeout(() => {
            sparkle.style.opacity = '0';
            setTimeout(() => sparkle.remove(), 300);
        }, 600);
    }
};

// ========================================================
window.triggerQuestDialogue = (node) => {
    console.log("[Timini] triggerQuestDialogue for:", node.id);
    const characters = ["Lou", "Fari", "Éva", "Téo"];
    const idx = ProgressionManager.ORDER.indexOf(node.id.toLowerCase()) % characters.length;
    const charName = characters[idx >= 0 ? idx : 0];

    const dialogue = `${charName} : Oh non ! Le son [${node.id.toUpperCase()}] a été perdu ! Aide-moi à le restaurer en réussissant cette épreuve !`;

    UIManager.showDialogue(dialogue);

    const proceed = (e) => {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        uiElements.dialogueBox.removeEventListener('click', proceed);
        canvas.removeEventListener('pointerdown', proceed);
        UIManager.hideDialogue();
        window.currentSelectedNode = node;
        if (typeof window.openLessonDiscovery === 'function') {
            window.openLessonDiscovery(node.id);
        } else {
            BattleManager.startBattle({ son: node.id, name: node.name });
        }
    };

    setTimeout(() => {
        uiElements.dialogueBox.addEventListener('click', proceed);
        canvas.addEventListener('pointerdown', proceed);
    }, 200);
};

// SÉLECTEUR DE MODE DE LEÇON TRIPARTITE & DÉCOUVERTE DE SON
// ========================================================
window.openLessonModeSelector = (node) => {
    console.log("[MisQuest] openLessonModeSelector for:", node.id);
    State.mode = 'LESSON_SELECTOR';
    window.currentSelectedNode = node;

    // Désactiver le bouton retour général pendant la modale
    uiElements.backBtn.classList.add('hidden');

    const title = document.getElementById('selector-title');
    if (title) title.innerText = `Son [${node.id.toUpperCase()}]`;

    const modal = document.getElementById('lesson-mode-selector-ui');
    if (modal) modal.classList.remove('hidden');
};

window.closeLessonModeSelector = () => {
    State.mode = 'MENU';
    const modal = document.getElementById('lesson-mode-selector-ui');
    if (modal) modal.classList.add('hidden');
    uiElements.backBtn.classList.remove('hidden');
};

window.openLessonDiscovery = (soundId) => {
    console.log("[MisQuest] openLessonDiscovery for:", soundId);
    window.closeLessonModeSelector();
    State.mode = 'LESSON_DISCOVERY';

    // Charger les mots de l'imagier depuis l'ImageDictionary
    let diapoWords = [];
    if (typeof ImageDictionary !== 'undefined' && ImageDictionary[soundId.toLowerCase()]) {
        diapoWords = ImageDictionary[soundId.toLowerCase()].slice(0, 3);
    }
    if (diapoWords.length === 0) {
        diapoWords = [
            { mot: soundId, emoji: "✏️" }
        ];
    }

    // État de la découverte multi-phases
    window._discoveryState = {
        soundId: soundId,
        phase: 0, // 0=diapo, 1=ecritures, 2=demo_cursive, 3=trace_cursive, 4=summary
        diapoIndex: 0,
        diapoWords: diapoWords,
        tracesCompleted: 0,
        tracesRequired: 3
    };

    const title = document.getElementById('discovery-title');
    const imagierSec = document.getElementById('discovery-imagier-section');
    const lettersSec = document.getElementById('discovery-letters-section');
    const tracingSection = document.getElementById('discovery-tracing-section');
    const summarySection = document.getElementById('discovery-summary-section');
    const speakBtn = document.getElementById('discovery-speak-btn');

    if (title) title.innerText = `Apprendre le son [${soundId.toUpperCase()}]`;
    if (imagierSec) imagierSec.classList.add('hidden');
    if (lettersSec) lettersSec.classList.add('hidden');
    if (tracingSection) tracingSection.classList.add('hidden');
    if (summarySection) summarySection.classList.add('hidden');
    if (speakBtn) speakBtn.classList.add('hidden');

    // Trouver la règle et les exemples (pour la phase résumé)
    let ruleText = `Le son [${soundId.toUpperCase()}] s'écrit avec la lettre '${soundId}'.`;
    let examplesArray = [];
    if (typeof Data !== 'undefined' && Data.questions) {
        const q = Data.questions.find(item => item.son === soundId && item.regle);
        if (q) {
            ruleText = q.regle;
            examplesArray = q.exemples || [];
        }
    }
    window._discoveryState.ruleText = ruleText;
    window._discoveryState.examplesArray = examplesArray;

    const modal = document.getElementById('lesson-discovery-ui');
    if (modal) modal.classList.remove('hidden');

    // Démarrer Phase 0 : Diapositives Imagier
    window._startDiscoveryPhase(0);
};

// Explications explicites didactiques pour chaque lettre en CP
const CursiveExplanations = {
    'a': "Pour faire le 'a', on trace un rond en tournant vers la gauche, puis on descend avec une étrécie pour faire la canne.",
    'b': "Pour le 'b', on monte avec une grande boucle, on descend tout droit, puis on remonte avec une étrécie et un petit plateau.",
    'c': "Pour le 'c', on tourne vers la gauche pour tracer un rond ouvert.",
    'd': "Pour le 'd', on fait un rond en tournant vers la gauche, puis on fait une grande étrécie qui descend tout droit.",
    'e': "Pour le 'e', on trace une petite boucle.",
    'f': "Pour le 'f', on monte avec une grande boucle, on descend tout droit très bas, puis on remonte avec une boucle à l'envers et on fait un nœud.",
    'g': "Pour le 'g', on fait un rond vers la gauche, puis on descend tout droit pour faire un jambage bouclé.",
    'h': "Pour le 'h', on monte avec une grande boucle, on descend tout droit, puis on fait un pont.",
    'i': "Pour le 'i', on fait une étrécie, puis on pose un point au-dessus.",
    'j': "Pour le 'j', on fait une étrécie, on descend tout droit sous la ligne pour faire un jambage bouclé, puis on pose un point.",
    'k': "Pour le 'k', on monte avec une grande boucle, on descend tout droit, puis on remonte pour faire un nœud et un pont.",
    'l': "Pour le 'l', on monte très haut pour faire une grande boucle, et on redescend tout droit.",
    'm': "Pour le 'm', on enchaîne un pont, un deuxième pont et un troisième pont.",
    'n': "Pour le 'n', on enchaîne un pont et un deuxième pont.",
    'o': "Pour le 'o', on trace un rond vers la gauche, puis on fait une petite boucle en haut pour l'attacher.",
    'p': "Pour le 'p', on monte de biais, on descend tout droit pour faire un jambage vertical, puis on ajoute un pont.",
    'q': "Pour le 'q', on trace un rond vers la gauche, puis on descend tout droit pour faire un jambage vertical.",
    'r': "Pour le 'r', on fait une étrécie, un petit plateau horizontal, puis on descend.",
    's': "Pour le 's', on monte de biais, puis on fait un arrondi vers la droite.",
    't': "Pour le 't', on fait une grande étrécie, puis on ajoute une petite barre couchée.",
    'u': "Pour le 'u', on fait une étrécie, puis une deuxième étrécie.",
    'v': "Pour le 'v', on fait un pont, un creux qui remonte, puis un petit plateau.",
    'w': "Pour le 'w', on fait un pont, deux creux qui remontent, puis un petit plateau.",
    'x': "Pour le 'x', on trace un rond ouvert vers la droite, puis un rond ouvert vers la gauche.",
    'y': "Pour le 'y', on fait un pont, un creux, puis on descend tout droit sous la ligne pour faire un jambage bouclé.",
    'z': "Pour le 'z', on fait un pont, un petit plateau, puis on descend sous la ligne pour faire un jambage bouclé."
};

// Explications didactiques pour les majuscules d'imprimerie (bâton) en CP
const BatonExplanations = {
    'a': "Pour faire le 'A', on monte de biais vers la gauche, on descend de biais vers la droite, et on fait un trait couché au milieu.",
    'b': "Pour faire le 'B', on trace un grand trait debout qui descend, puis on fait deux petits ponts arrondis sur la droite.",
    'c': "Pour faire le 'C', on commence en haut à droite et on tourne vers la gauche pour faire un grand arrondi ouvert.",
    'd': "Pour faire le 'D', on trace un trait debout qui descend, puis on fait un grand ventre arrondi vers la droite.",
    'e': "Pour faire le 'E', on trace un trait debout qui descend, et trois petits traits couchés vers la droite : un en haut, un au milieu et un en bas.",
    'f': "Pour faire le 'F', on trace un trait debout qui descend, et deux traits couchés vers la droite : un en haut et un au milieu.",
    'g': "Pour faire le 'G', on fait un grand arrondi comme pour le 'C', puis on dessine un petit trait couché vers l'intérieur.",
    'h': "Pour faire le 'H', on trace deux grands traits debout parallèles, puis on les relie par un trait couché au milieu.",
    'i': "Pour faire le 'I', on trace simplement un grand trait debout qui descend.",
    'j': "Pour faire le 'J', on trace un trait debout qui descend et tourne vers la gauche tout en bas pour faire un crochet.",
    'k': "Pour faire le 'K', on trace un grand trait debout, puis un trait penché qui descend vers le milieu, et un autre trait penché qui descend jusqu'en bas.",
    'l': "Pour faire le 'L', on trace un trait debout qui descend, puis un trait couché vers la droite en bas.",
    'm': "Pour faire le 'M', on monte tout droit, on descend de biais, on remonte de biais, et on redescend tout droit.",
    'n': "Pour faire le 'N', on monte tout droit, on descend de biais vers la droite, et on remonte tout droit.",
    'o': "Pour faire le 'O', on trace un grand rond bien fermé en tournant vers la gauche.",
    'p': "Pour faire le 'P', on trace un trait debout qui descend, puis un petit pont arrondi en haut vers la droite.",
    'q': "Pour faire le 'Q', on fait un grand rond comme pour le 'O', puis on ajoute une petite patte penchée en bas à droite.",
    'r': "Pour faire le 'R', on trace un trait debout, on fait un petit pont arrondi en haut à droite, puis on descend un trait oblique jusqu'au sol.",
    's': "Pour faire le 'S', on tourne vers la gauche, puis vers la droite, et encore vers la gauche pour dessiner un joli serpent.",
    't': "Pour faire le 'T', on trace un trait debout qui descend, puis un trait couché tout en haut.",
    'u': "Pour faire le 'U', on descend tout droit, on arrondit en bas pour former un creux, et on remonte tout droit.",
    'v': "Pour faire le 'V', on descend de biais, puis on remonte de biais vers la droite.",
    'w': "Pour faire le 'W', on descend de biais, on remonte de biais, on redescend de biais et on remonte de biais.",
    'x': "Pour faire le 'X', on dessine deux grands traits penchés qui se croisent au milieu.",
    'y': "Pour faire le 'Y', on dessine un petit V en haut, puis un trait debout qui descend depuis le milieu.",
    'z': "Pour faire le 'Z', on fait un trait couché en haut, un grand trait penché qui descend vers la gauche, puis un trait couché en bas."
};

const getLetterExplanation = (letter, style) => {
    const isBaton = (style === 'baton');
    const dict = isBaton ? BatonExplanations : CursiveExplanations;
    const key = letter.toLowerCase();

    if (dict[key]) {
        return dict[key];
    }
    if (key.length > 1) {
        // Digraphes
        const lead = key[0];
        const tail = key.slice(1);
        if (isBaton) {
            return `Pour écrire "${letter.toUpperCase()}", on trace la lettre ${lead.toUpperCase()} puis la lettre ${tail.toUpperCase()}.`;
        } else {
            return `Pour écrire "${letter}", on enchaîne d'abord la lettre ${lead.toUpperCase()} puis la lettre ${tail.toUpperCase()}.`;
        }
    }
    return `Regarde bien comment on trace la lettre ${letter.toUpperCase()}.`;
};

// Récupère la lettre à tracer pour un son donné
window._getDiscoveryLetter = (soundId) => {
    // Le TracingGame gère les digraphes (ou, ch...) et le split '_' (br_bl → br)
    return soundId;
};

window._runDiapo = () => {
    const ds = window._discoveryState;
    if (!ds || !ds.diapoWords || ds.diapoWords.length === 0) return;
    const current = ds.diapoWords[ds.diapoIndex];
    if (!current) return;

    const emojiEl = document.getElementById('diapo-emoji');
    const wordEl = document.getElementById('diapo-word');
    const indEl = document.getElementById('diapo-indicator');
    const statusEl = document.getElementById('diapo-status');
    const nextBtn = document.getElementById('diapo-next-btn');
    const speakBtn = document.getElementById('diapo-speak-btn');

    if (emojiEl) emojiEl.innerText = current.emoji || "✏️";
    if (wordEl) {
        const escaped = ds.soundId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const highlighted = current.mot.replace(new RegExp(`(${escaped})`, 'gi'),
            '<span style="color: var(--primary);">$1</span>');
        wordEl.innerHTML = highlighted;
    }
    if (indEl) indEl.innerText = `Mot ${ds.diapoIndex + 1} sur ${ds.diapoWords.length}`;
    if (statusEl) statusEl.innerText = "Écoute le mot...";
    if (nextBtn) nextBtn.classList.add('hidden');
    if (speakBtn) {
        speakBtn.style.boxShadow = "none";
        speakBtn.innerText = "🎤 RÉPÉTER";
    }

    if (typeof TTS !== 'undefined') {
        TTS.speak(current.mot);
    }

    setTimeout(() => {
        if (window._discoveryState && window._discoveryState.diapoIndex === ds.diapoIndex && window._discoveryState.phase === 0) {
            statusEl.innerText = "À toi ! Appuie sur le micro.";
        }
    }, 1500);
};

window._startDiscoveryPhase = (phase) => {
    const ds = window._discoveryState;
    if (!ds) return;
    ds.phase = phase;
    ds.tracesCompleted = 0;

    const soundId = ds.soundId;
    const instructions = document.getElementById('discovery-instructions');
    const traceCount = document.getElementById('discovery-trace-count');
    const imagierSec = document.getElementById('discovery-imagier-section');
    const lettersSec = document.getElementById('discovery-letters-section');
    const tracingSec = document.getElementById('discovery-tracing-section');
    const summarySec = document.getElementById('discovery-summary-section');
    const speakBtn = document.getElementById('discovery-speak-btn');
    const nextBtn = document.getElementById('discovery-next-btn');

    const letterForTrace = window._getDiscoveryLetter(soundId);

    const hideAll = () => {
        if (imagierSec) imagierSec.classList.add('hidden');
        if (lettersSec) lettersSec.classList.add('hidden');
        if (tracingSec) tracingSec.classList.add('hidden');
        if (summarySec) summarySec.classList.add('hidden');
    };

    switch (phase) {
        case 0: { // Imagier (diapositives)
            hideAll();
            if (imagierSec) imagierSec.classList.remove('hidden');
            if (speakBtn) speakBtn.classList.add('hidden');
            if (nextBtn) nextBtn.classList.add('hidden');
            ds.diapoIndex = 0;
            window._runDiapo();
            break;
        }
        case 1: { // Les 4 écritures de la lettre
            hideAll();
            if (lettersSec) lettersSec.classList.remove('hidden');
            if (speakBtn) speakBtn.classList.add('hidden');
            if (nextBtn) { nextBtn.innerText = 'CONTINUER ➡️'; nextBtn.classList.remove('hidden'); }

            const expDiv = document.getElementById('letters-explanation');
            const contDiv = document.getElementById('letters-container');
            const isSingle = (soundId.length === 1);

            if (isSingle) {
                if (expDiv) expDiv.innerText = `Découvre la lettre "${soundId.toUpperCase()}" sous ses 4 formes :`;
                if (contDiv) {
                    contDiv.innerHTML = `
                        <div style="width: 100%; display: flex; flex-direction: column; gap: clamp(15px, 3cqw, 25px); justify-content: center; align-items: stretch; box-sizing: border-box;">
                            <!-- Row 1: Titles -->
                            <div style="display: flex; width: 100%; justify-content: space-around; font-family: 'Comic Sans MS'; font-size: clamp(12px, 1.8cqw, 16px); font-weight: 800; color: #777; text-transform: uppercase; letter-spacing: 0.5px; text-align: center;">
                                <div style="flex: 1; border-right: 1px solid #eee; box-sizing: border-box;">Bâton / Script</div>
                                <div style="flex: 1; box-sizing: border-box;">Cursive</div>
                            </div>
                            <!-- Row 2: Letters Aligned by Baseline -->
                            <div style="display: flex; width: 100%; justify-content: space-around; align-items: baseline; text-align: center; box-sizing: border-box;">
                                <div style="flex: 1; border-right: 1px solid #eee; display: flex; gap: clamp(30px, 7cqw, 70px); justify-content: center; align-items: baseline; box-sizing: border-box;">
                                    <span style="font-size: clamp(130px, 24cqw, 240px); color: #1E88E5; font-family: 'Century Gothic', 'MarelleBaton', 'MarelleBaton2', 'Comic Sans MS', sans-serif; font-weight: bold; line-height: 0.8;">${soundId.toUpperCase()}</span>
                                    <span style="font-size: clamp(90px, 17cqw, 170px); color: #42A5F5; font-family: 'Century Gothic', 'MarelleBaton', 'MarelleBaton2', 'Comic Sans MS', sans-serif; font-weight: bold; line-height: 0.8;">${soundId.toLowerCase()}</span>
                                </div>
                                <div style="flex: 1; display: flex; gap: clamp(30px, 7cqw, 70px); justify-content: center; align-items: baseline; box-sizing: border-box;">
                                    <span style="font-size: clamp(130px, 24cqw, 240px); color: #FF8F00; font-family: 'Marelle2', cursive; line-height: 0.8;">${soundId.toUpperCase()}</span>
                                    <span style="font-size: clamp(90px, 17cqw, 170px); color: #FFB300; font-family: 'Belle Allure GS', cursive; line-height: 0.8;">${soundId.toLowerCase()}</span>
                                </div>
                            </div>
                        </div>
                    `;
                }
                const instr = window.getGameInstruction("discovery_intro", { lettre_maj: soundId.toUpperCase() });
                const msg = instr.speech;
                if (typeof TTS !== 'undefined') TTS.speak(msg);
            } else {
                if (expDiv) expDiv.innerText = `Découvre le son [${soundId}] en écriture cursive :`;
                if (contDiv) {
                    contDiv.innerHTML = `
                        <div style="font-family: 'Belle Allure GS', cursive; font-weight: normal; text-align: center; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 10px;">
                            <div style="font-size: 13px; color: #777; text-transform: uppercase; font-family: 'Comic Sans MS'; font-weight: bold; letter-spacing: 0.5px;">Minuscule Cursive</div>
                            <span style="font-size: 65px; color: #FF8F00;">${soundId.toLowerCase()}</span>
                        </div>
                    `;
                }
                const instr = window.getGameInstruction("discovery_intro_son", { son: soundId });
                const msg = instr.speech;
                if (typeof TTS !== 'undefined') TTS.speak(msg);
            }
            break;
        }
        case 2: { // Démonstration minuscule cursive
            hideAll();
            if (tracingSec) tracingSec.classList.remove('hidden');
            if (speakBtn) speakBtn.classList.add('hidden');
            if (nextBtn) { nextBtn.innerText = '⏭ PASSER'; nextBtn.classList.remove('hidden'); }

            const expl = getLetterExplanation(letterForTrace, 'main');
            if (instructions) instructions.innerText = `👀 ${expl}`;
            if (traceCount) traceCount.innerText = '';

            let speakFinished = false;
            let demoFinished = false;
            let alreadyTransitioned = false;

            const checkTransition = () => {
                if (speakFinished && demoFinished && !alreadyTransitioned) {
                    alreadyTransitioned = true;
                    window._startDiscoveryPhase(3);
                }
            };

            if (nextBtn) {
                nextBtn.onclick = () => {
                    alreadyTransitioned = true;
                    if (typeof TTS !== 'undefined') window.speechSynthesis.cancel();
                    TracingGame.stopDemo();
                    window._startDiscoveryPhase(3);
                };
            }

            if (typeof TTS !== 'undefined') {
                TTS.speak(expl, () => {
                    speakFinished = true;
                    checkTransition();
                });
            } else {
                speakFinished = true;
            }

            TracingGame.startDemo('discoveryCanvas', letterForTrace.toLowerCase(), 'main', () => {
                demoFinished = true;
                checkTransition();
            });
            break;
        }
        case 3: { // Élève trace en minuscule cursive (3 fois)
            hideAll();
            if (tracingSec) tracingSec.classList.remove('hidden');
            if (nextBtn) nextBtn.classList.add('hidden');
            const instr = window.getGameInstruction('discovery_trace_instruction');
            if (typeof TTS !== 'undefined') TTS.speak(instr.text);
            window._runTracingReps(letterForTrace.toLowerCase(), 'main', 'minuscule', 4);
            break;
        }
        case 4: { // Résumé : règle + exemples
            hideAll();
            if (summarySec) summarySec.classList.remove('hidden');
            if (speakBtn) speakBtn.classList.remove('hidden');
            if (nextBtn) { nextBtn.innerText = 'TERMINER 🏁'; nextBtn.classList.remove('hidden'); }

            const rule = document.getElementById('discovery-rule');
            const examples = document.getElementById('discovery-examples');
            if (rule) rule.innerText = ds.ruleText;
            if (examples) {
                if (ds.examplesArray.length > 0) {
                    examples.innerHTML = ds.examplesArray.map(word => {
                        const escaped = soundId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                        const highlighted = word.replace(new RegExp(`(${escaped})`, 'gi'),
                            '<strong style="color: #FFD54F; font-size: 1.1em;">$1</strong>');
                        return `<span style="display:inline-block; background:rgba(255,255,255,0.06); padding:3px 10px; border-radius:6px; margin:3px;">• ${highlighted}</span>`;
                    }).join(' ');
                } else {
                    examples.innerHTML = '<em style="color: #999;">Aucun exemple chargé pour ce son</em>';
                }
            }

            setTimeout(() => window.speakDiscoveryLesson(), 400);
            break;
        }
    }
};

// Gère les répétitions de tracé par l'élève
window._runTracingReps = (letter, style, label, nextPhase) => {
    const ds = window._discoveryState;
    if (!ds) return;

    const instructions = document.getElementById('discovery-instructions');
    const traceCount = document.getElementById('discovery-trace-count');

    const doTrace = () => {
        const instr = window.getGameInstruction("discovery_trace_rep", { letter: letter, label: label, current: ds.tracesCompleted + 1, total: ds.tracesRequired });
        if (instructions) instructions.innerText = instr.text;
        if (traceCount) traceCount.innerText = `Tracés réussis : ${ds.tracesCompleted} / ${ds.tracesRequired}`;

        TracingGame.init('discoveryCanvas', letter, style, () => {
            ds.tracesCompleted++;
            if (traceCount) traceCount.innerText = `Tracés réussis : ${ds.tracesCompleted} / ${ds.tracesRequired}`;

            if (ds.tracesCompleted >= ds.tracesRequired) {
                const feedback = window.GameInstructions.discovery_trace_rep;
            if (typeof TTS !== 'undefined') TTS.speak(feedback.speech_success);
                setTimeout(() => window._startDiscoveryPhase(nextPhase), 800);
            } else {
                const feedback = window.GameInstructions.discovery_trace_rep;
                if (typeof TTS !== 'undefined') TTS.speak(feedback.speech_again);
                setTimeout(doTrace, 600);
            }
        });
    };

    doTrace();
};

window.closeLessonDiscovery = () => {
    State.mode = 'MENU';
    const modal = document.getElementById('lesson-discovery-ui');
    if (modal) modal.classList.add('hidden');

    // Arrêter toute animation en cours
    TracingGame.stop();
    if (TracingGame.isDemoMode) TracingGame.stopDemo();

    if (typeof window.speechSynthesis !== 'undefined') {
        window.speechSynthesis.cancel();
    }

    // Ne pas réouvrir le sélecteur, retourner simplement au menu principal
    window.currentSelectedNode = null;
};

window.speakDiscoveryLesson = () => {
    const rule = document.getElementById('discovery-rule');
    const examples = document.getElementById('discovery-examples');

    let textToSpeak = "";
    if (rule) textToSpeak += rule.innerText + ". ";
    if (examples) {
        const textEx = examples.innerText.replace(/•/g, ', ');
        if (textEx.trim()) {
            textToSpeak += "Exemples de mots : " + textEx;
        }
    }

    if (textToSpeak && typeof TTS !== 'undefined' && typeof TTS.speak === 'function') {
        TTS.speak(textToSpeak);
    }
};

// ==========================================
// TABLEAU DE BORD DE COMPÉTENCES CP & MODE ULIS
// ==========================================
window.ulisModeActive = false;

window.openSettings = () => {
    console.log("[MisQuest] openSettings clicked!");
    const settingsUI = document.getElementById('settings-ui');
    if (settingsUI) {
        settingsUI.classList.remove('hidden');
        // Synchroniser les cases à cocher
        const dysToggle = document.getElementById('dys-toggle');
        if (dysToggle) {
            dysToggle.checked = document.body.classList.contains('dyslexic-mode');
        }
        const ulisToggle = document.getElementById('ulis-toggle');
        if (ulisToggle) {
            ulisToggle.checked = window.ulisModeActive;
        }
    }
};

window.closeSettings = () => {
    const settingsUI = document.getElementById('settings-ui');
    if (settingsUI) {
        settingsUI.classList.add('hidden');
    }
};

window.openCompetencies = () => {
    console.log("[MisQuest] openCompetencies clicked!");
    try {
        State.mode = 'COMPETENCIES';
        State.activeCompetencyTab = 'annual'; // Reset to annual view by default

        // Reset active styling for tabs
        const buttons = document.querySelectorAll('#competencies-tabs-bar .comp-tab-btn');
        buttons.forEach((btn, idx) => {
            if (idx === 0) {
                btn.classList.add('active');
                btn.style.background = 'linear-gradient(180deg, #FFD54F 0%, #F57C00 100%)';
                btn.style.borderColor = '#FFB74D';
                btn.style.color = '#1a1a1a';
                btn.style.fontWeight = 'bold';
            } else {
                btn.classList.remove('active');
                btn.style.background = '#222';
                btn.style.borderColor = '#444';
                btn.style.color = '#aaa';
                btn.style.fontWeight = 'normal';
            }
        });

        if (uiElements && uiElements.mainMenu) {
            uiElements.mainMenu.classList.add('hidden');
        } else {
            console.warn("[MisQuest] uiElements.mainMenu is missing!");
        }

        const compUI = document.getElementById('competencies-ui');
        if (compUI) {
            compUI.classList.remove('hidden');
            console.log("[MisQuest] Showing competencies-ui layer.");
        } else {
            console.error("[MisQuest] #competencies-ui element not found in DOM!");
            alert("Erreur DOM : #competencies-ui est introuvable. Veuillez actualiser la page.");
            return;
        }

        // Initialiser la vue
        window.updateCompetenciesView();
        console.log("[MisQuest] openCompetencies completed successfully.");
    } catch (err) {
        console.error("[MisQuest] Error opening competencies panel:", err);
        alert("Erreur lors de l'ouverture du bilan de compétences : " + err.message);
    }
};

window.closeCompetencies = () => {
    console.log("[MisQuest] closeCompetencies clicked!");
    try {
        State.mode = 'MENU';

        const compUI = document.getElementById('competencies-ui');
        if (compUI) {
            compUI.classList.add('hidden');
        }

        if (uiElements) {
            if (uiElements.mainMenu) {
                uiElements.mainMenu.classList.add('hidden');
            }
            if (uiElements.backBtn) {
                uiElements.backBtn.classList.remove('hidden');
            }
        }
    } catch (err) {
        console.error("[MisQuest] Error closing competencies:", err);
    }
};

window.setCompetenciesTab = (tab) => {
    State.activeCompetencyTab = tab;

    // Mettre à jour l'apparence des boutons d'onglets
    const buttons = document.querySelectorAll('#competencies-tabs-bar .comp-tab-btn');
    buttons.forEach((btn, idx) => {
        const isAnnualBtn = idx === 0;
        const buttonTab = isAnnualBtn ? 'annual' : idx;

        if (buttonTab === tab) {
            btn.classList.add('active');
            btn.style.background = 'linear-gradient(180deg, #FFD54F 0%, #F57C00 100%)';
            btn.style.borderColor = '#FFB74D';
            btn.style.color = '#1a1a1a';
            btn.style.fontWeight = 'bold';
        } else {
            btn.classList.remove('active');
            btn.style.background = '#222';
            btn.style.borderColor = '#444';
            btn.style.color = '#aaa';
            btn.style.fontWeight = 'normal';
        }
    });

    window.updateCompetenciesView();
};

window.toggleULISMode = () => {
    console.log("[MisQuest] toggleULISMode toggled!");
    try {
        const checkbox = document.getElementById('ulis-toggle');
        if (!checkbox) return;

        window.ulisModeActive = checkbox.checked;
        console.log("[MisQuest] ULIS Mode Active status:", window.ulisModeActive);

        const panel = document.getElementById('ulis-recommendations');
        if (panel) {
            if (window.ulisModeActive) {
                panel.classList.remove('hidden');
                // Effet de clochette magique de confirmation
                try {
                    if (typeof BardMusic !== 'undefined' && BardMusic.ctx) {
                        const ctx = BardMusic.ctx;
                        const osc = ctx.createOscillator();
                        const gain = ctx.createGain();
                        osc.type = 'sine';
                        osc.frequency.setValueAtTime(800, ctx.currentTime);
                        gain.gain.setValueAtTime(0.06, ctx.currentTime);
                        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
                        osc.connect(gain);
                        gain.connect(BardMusic.masterGain || ctx.destination);
                        osc.start();
                        osc.stop(ctx.currentTime + 0.35);
                    }
                } catch (e) { }
            } else {
                panel.classList.add('hidden');
            }
        }
    } catch (err) {
        console.error("[MisQuest] Error toggling ULIS Mode:", err);
    }
};

window.loadDemoStudentProfile = () => {
    console.log("[MisQuest] loadDemoStudentProfile clicked!");
    try {
        // Simuler un profil d'élève en cours de Période 3
        State.masteredSounds = ["a", "i", "l", "u", "r", "é", "f", "v", "o", "t", "d", "ou", "p", "b", "m", "n", "ch", "s", "z", "en"];
        Engine.player.level = 5;
        Engine.player.xp = 45;

        console.log("[MisQuest] Simulated progression loaded.", State.masteredSounds.length, "sounds.");

        // Sauvegarder la progression
        if (typeof ProgressionManager !== 'undefined' && typeof ProgressionManager.save === 'function') {
            ProgressionManager.save();
        }

        // Mettre à jour l'affichage
        window.updateCompetenciesView();

        // Effet de réussite sonore festive
        try {
            if (typeof BardMusic !== 'undefined' && BardMusic.ctx) {
                const ctx = BardMusic.ctx;
                const now = ctx.currentTime;
                const playN = (f, s, d) => {
                    const o = ctx.createOscillator();
                    const g = ctx.createGain();
                    o.type = 'sine';
                    o.frequency.setValueAtTime(f, s);
                    g.gain.setValueAtTime(0.06, s);
                    g.gain.exponentialRampToValueAtTime(0.001, s + d);
                    o.connect(g);
                    o.connect(BardMusic.masterGain || ctx.destination);
                    o.start(s);
                    o.stop(s + d);
                };
                playN(523.25, now, 0.1);
                playN(659.25, now + 0.08, 0.1);
                playN(783.99, now + 0.16, 0.1);
                playN(1046.50, now + 0.24, 0.3);
            }
        } catch (e) { }
    } catch (err) {
        console.error("[MisQuest] Error loading demo profile:", err);
    }
};

window.updateCompetenciesView = () => {
    console.log("[MisQuest] updateCompetenciesView processing...");
    try {
        let mastered = State.masteredSounds;
        if (!Array.isArray(mastered)) {
            mastered = [];
        }
        const container = document.getElementById('competencies-details-list');
        if (!container) {
            console.error("[MisQuest] Element #competencies-details-list not found!");
            return;
        }
        container.innerHTML = '';

        if (!window.CompetencyData) {
            console.error("[MisQuest] window.CompetencyData is undefined! Make sure competencies_data.js loaded correctly.");
            container.innerHTML = `<div style="color: #FF8A80; text-align: center; padding: 15px; font-weight: bold;">
                ⚠️ Données de compétences introuvables. Veuillez actualiser la page (Ctrl+F5).
            </div>`;
            return;
        }

        const annualDashboard = document.getElementById('competencies-annual-dashboard');
        const periodDashboard = document.getElementById('competencies-period-dashboard');

        const activeTab = State.activeCompetencyTab || 'annual';

        // Mappage des compétences didactiques par Période (Sept-Juin)
        const periodSkillsMap = {
            1: ["oral_ecoute", "lect_phono", "ecri_cursive", "ecri_clavier", "lang_phrase"],
            2: ["lect_combinatoire", "lect_formes", "ecri_copie", "lang_classes", "lang_conjugaison"],
            3: ["lect_mbp", "lect_lettres_valeur", "lang_accords"],
            4: ["oral_voix_haute", "lect_lettres_valeur", "lang_accords", "lang_lexique"],
            5: ["lect_comprehension", "ecri_cursive", "lang_conjugaison"]
        };

        if (activeTab === 'annual') {
            if (annualDashboard) annualDashboard.classList.remove('hidden');
            if (periodDashboard) periodDashboard.classList.add('hidden');

            let totalAcquiredSkills = 0;
            let totalSkillsCount = 0;

            // Parcourir chaque domaine thématique du programme officiel
            window.CompetencyData.forEach(domain => {
                let domainAcquiredCount = 0;
                const totalDomainSkills = domain.skills ? domain.skills.length : 0;

                let skillsHtml = '';
                if (domain.skills) {
                    domain.skills.forEach(skill => {
                        totalSkillsCount++;

                        let stateClass = 'non-acquis';
                        let stateLabel = 'Non acquis';
                        let isAcquired = false;

                        // 1. Vérifier s'il y a des notes d'évaluation réelles pour cette compétence
                        if (State.evaluationGrades && State.evaluationGrades[skill.id] && State.evaluationGrades[skill.id].total > 0) {
                            const grade = State.evaluationGrades[skill.id];
                            const rate = grade.correct / grade.total;
                            if (rate < 0.33) {
                                stateClass = 'non-acquis';
                                stateLabel = 'Non acquis';
                            } else if (rate >= 0.33 && rate < 0.66) {
                                stateClass = 'maitrise-fragile';
                                stateLabel = 'Maîtrise fragile';
                            } else if (rate >= 0.66 && rate < 0.85) {
                                stateClass = 'maitrise';
                                stateLabel = 'Maitrisé';
                                isAcquired = true;
                            } else {
                                stateClass = 'depasse';
                                stateLabel = 'Dépassé';
                                isAcquired = true;
                            }
                        } else {
                            // 2. Fallback sur la progression globale par défaut
                            try {
                                isAcquired = typeof skill.checkFunc === 'function' ? skill.checkFunc(mastered, 'annual') : false;
                            } catch (e) {
                                console.error("Error executing checkFunc for skill: " + skill.id, e);
                            }
                            if (isAcquired) {
                                stateClass = 'maitrise';
                                stateLabel = 'Maitrisé';
                            } else {
                                const hasSomeProgress = mastered.length > 0 && (
                                    (domain.id === 'phono' && mastered.length >= 3) ||
                                    (domain.id === 'alpha' && mastered.length >= 4) ||
                                    (domain.id === 'trace' && mastered.length >= 2) ||
                                    (domain.id === 'gram' && mastered.length >= 6)
                                );
                                if (hasSomeProgress) {
                                    stateClass = 'maitrise-fragile';
                                    stateLabel = 'Maîtrise fragile';
                                } else {
                                    stateClass = 'non-acquis';
                                    stateLabel = 'Non acquis';
                                }
                            }
                        }

                        if (isAcquired) {
                            domainAcquiredCount++;
                            totalAcquiredSkills++;
                        }

                        skillsHtml += `
                            <div class="comp-skill-item">
                                <span class="comp-badge-state ${stateClass}" title="${stateLabel}"></span>
                                <span style="font-size: 9px; font-weight: bold; margin-left: 5px; opacity: 0.8; text-transform: uppercase;">[${stateLabel}]</span>
                                <span>${skill.label}</span>
                            </div>
                        `;
                    });
                }

                const domainPercentage = totalDomainSkills > 0 ? Math.round((domainAcquiredCount / totalDomainSkills) * 100) : 0;

                // Mettre à jour l'anneau circulaire correspondant
                const ring = document.getElementById(`ring-${domain.id}`);
                const valSpan = document.getElementById(`ring-val-${domain.id}`);
                if (ring && valSpan) {
                    valSpan.innerText = `${domainPercentage}%`;
                    ring.style.background = `conic-gradient(#FFD54F ${domainPercentage}%, rgba(255,255,255,0.08) ${domainPercentage}%)`;
                }

                // Ajouter le bloc de détails accordéon
                container.innerHTML += `
                    <div class="comp-detail-card">
                        <div class="comp-detail-header collapsed" onclick="this.nextElementSibling.classList.toggle('collapsed'); this.classList.toggle('collapsed');" style="cursor: pointer; user-select: none;">
                            <span class="comp-detail-title">${domain.icon || ''} ${domain.title || ''} <span class="arrow-icon">▼</span></span>
                            <span class="comp-detail-percentage">${domainPercentage}%</span>
                        </div>
                        <div class="comp-skills-list collapsed">
                            ${skillsHtml}
                        </div>
                    </div>
                `;
            });

            // Calculer le taux d'acquisition global
            const globalPercentage = totalSkillsCount > 0 ? Math.round((totalAcquiredSkills / totalSkillsCount) * 100) : 0;

            // Mettre à jour le commentaire didactique de l'enseignant
            const feedbackText = document.getElementById('teacher-didactic-feedback');
            if (feedbackText) {
                if (mastered.length === 0) {
                    feedbackText.innerHTML = "Aucune donnée de progression. L'élève doit commencer son aventure pour générer un bilan didactique.";
                } else if (globalPercentage < 20) {
                    feedbackText.innerHTML = "L'élève débute son apprentissage de Période 1. Recommandation : se concentrer sur l'écoute active des voyelles simples et les premiers gestes de tracé cursive tactiles.";
                } else if (globalPercentage >= 20 && globalPercentage < 60) {
                    feedbackText.innerHTML = "L'élève progresse bien dans les principes fondamentaux (voyelles et consonnes simples). Quelques difficultés subsistent sur le déchiffrage des digraphes. Recommandation : alterner lecture et tracé des consonnes continues [l, r, f, v].";
                } else if (globalPercentage >= 60 && globalPercentage < 90) {
                    feedbackText.innerHTML = "Excellente progression didactique. Les digraphes fondamentaux et le geste cursive des boucles sont acquis. L'élève commence à appréhender le rôle syntaxique de la phrase (Sujet/Verbe). Recommandation : s'entraîner sur la fluence de phrases courtes.";
                } else {
                    feedbackText.innerHTML = "Profil d'élève excellent. Toutes les compétences fondamentales de phonologie, décodage, calligraphie Seyyès et syntaxe du cycle CP sont acquises avec brio.";
                }
            }
        } else {
            // Mode Période (1 à 5)
            if (annualDashboard) annualDashboard.classList.add('hidden');
            if (periodDashboard) periodDashboard.classList.remove('hidden');

            const periodIdx = activeTab - 1;
            const continent = CONTINENTS[periodIdx];
            const periodSounds = continent.periods.map(p => p.id);
            const masteredPeriodSounds = periodSounds.filter(s => mastered.includes(s));
            const soundsCount = periodSounds.length;
            const soundProgressPercent = soundsCount > 0 ? Math.round((masteredPeriodSounds.length / soundsCount) * 100) : 0;

            // Grille des sons
            let soundsGridHtml = '<div style="display: flex; flex-wrap: wrap; gap: 8px; justify-content: start; background: rgba(0,0,0,0.15); padding: 12px; border-radius: 8px; border: 1.5px solid rgba(255,255,255,0.06); margin-top: 8px;">';
            periodSounds.forEach(s => {
                const isMastered = mastered.includes(s);
                const displayS = s.replace("_", " / ").toUpperCase();
                let bgStyle = isMastered ? "background: linear-gradient(180deg, #4CAF50 0%, #2E7D32 100%); border-color: #81C784;" : "background: #222; border-color: #444; opacity: 0.65;";

                soundsGridHtml += `
                    <div style="padding: 6px 12px; font-size: 11px; font-weight: bold; border-radius: 20px; border: 1.5px solid; ${bgStyle} color: white; display: flex; align-items: center; gap: 6px; box-shadow: 0 2px 4px rgba(0,0,0,0.15);" title="${isMastered ? 'Acquis' : 'Non acquis'}">
                        <span>${isMastered ? '✅' : '🔒'}</span>
                        <span>Son [${displayS}]</span>
                    </div>
                `;
            });
            soundsGridHtml += '</div>';

            if (periodDashboard) {
                periodDashboard.innerHTML = `
                    <div class="ornate-ui" style="text-align: left; padding: 15px; border-left: 4px solid #FFD54F; background: rgba(255,255,255,0.02); margin-bottom: 15px;">
                        <h3 style="color: #FFD54F; margin-top: 0; margin-bottom: 8px; font-size: 16px; font-family: 'Cinzel', serif;">Période ${activeTab} : ${continent.name}</h3>
                        <p style="font-size: 11px; color: #b39ddb; text-transform: uppercase; font-weight: bold; margin-bottom: 12px; margin-top: 0;">Progression des Sons étudiés</p>
                        
                        <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 12px; background: rgba(0,0,0,0.2); padding: 10px; border-radius: 6px;">
                            <div class="progress-ring" style="background: conic-gradient(#FFD54F ${soundProgressPercent}%, rgba(255,255,255,0.08) ${soundProgressPercent}%); width: 56px; height: 56px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; border-radius: 50%; font-size: 13px; font-weight: bold; color: white; border: 2.5px solid #FFD54F; box-shadow: 0 0 10px rgba(255,213,79,0.2);">
                                <span>${soundProgressPercent}%</span>
                            </div>
                            <div style="text-align: left;">
                                <div style="font-size: 13px; font-weight: bold; color: #FFF;">Sons acquis dans cette Période</div>
                                <div style="font-size: 11px; color: #FFB74D; font-weight: bold; margin-top: 4px;">Sons maîtrisés : ${masteredPeriodSounds.length} / ${soundsCount}</div>
                            </div>
                        </div>
                        ${soundsGridHtml}
                    </div>
                `;
            }

            // Filtrer les compétences de cette période
            const allowedSkillIds = periodSkillsMap[activeTab] || [];

            let totalPeriodSkills = 0;
            let acquiredPeriodSkills = 0;

            window.CompetencyData.forEach(domain => {
                let domainHtml = '';
                let domainSkillsCount = 0;
                let domainAcquiredCount = 0;

                if (domain.skills) {
                    domain.skills.forEach(skill => {
                        if (allowedSkillIds.includes(skill.id)) {
                            totalPeriodSkills++;
                            domainSkillsCount++;

                            let stateClass = 'non-acquis';
                            let stateLabel = 'Non acquis';
                            let isAcquired = false;

                            // 1. Vérifier réelles évaluations
                            if (State.evaluationGrades && State.evaluationGrades[skill.id] && State.evaluationGrades[skill.id].total > 0) {
                                const grade = State.evaluationGrades[skill.id];
                                const rate = grade.correct / grade.total;
                                if (rate < 0.33) {
                                    stateClass = 'non-acquis';
                                    stateLabel = 'Non acquis';
                                } else if (rate >= 0.33 && rate < 0.66) {
                                    stateClass = 'maitrise-fragile';
                                    stateLabel = 'Maîtrise fragile';
                                } else if (rate >= 0.66 && rate < 0.85) {
                                    stateClass = 'maitrise';
                                    stateLabel = 'Maitrisé';
                                    isAcquired = true;
                                } else {
                                    stateClass = 'depasse';
                                    stateLabel = 'Dépassé';
                                    isAcquired = true;
                                }
                            } else {
                                // 2. Fallback
                                try {
                                    isAcquired = typeof skill.checkFunc === 'function' ? skill.checkFunc(mastered, activeTab) : false;
                                } catch (e) {
                                    console.error("Error executing checkFunc", e);
                                }
                                if (isAcquired) {
                                    stateClass = 'maitrise';
                                    stateLabel = 'Maitrisé';
                                } else {
                                    const hasSomeProgress = mastered.length > 0 && (
                                        (domain.id === 'phono' && mastered.length >= 3) ||
                                        (domain.id === 'alpha' && mastered.length >= 4) ||
                                        (domain.id === 'trace' && mastered.length >= 2) ||
                                        (domain.id === 'gram' && mastered.length >= 6)
                                    );
                                    if (hasSomeProgress) {
                                        stateClass = 'maitrise-fragile';
                                        stateLabel = 'Maîtrise fragile';
                                    } else {
                                        stateClass = 'non-acquis';
                                        stateLabel = 'Non acquis';
                                    }
                                }
                            }

                            if (isAcquired) {
                                acquiredPeriodSkills++;
                                domainAcquiredCount++;
                            }

                            domainHtml += `
                                <div class="comp-skill-item">
                                    <span class="comp-badge-state ${stateClass}" title="${stateLabel}"></span>
                                    <span style="font-size: 9px; font-weight: bold; margin-left: 5px; opacity: 0.8; text-transform: uppercase;">[${stateLabel}]</span>
                                    <span>${skill.label}</span>
                                </div>
                            `;
                        }
                    });
                }

                if (domainSkillsCount > 0) {
                    const domPercent = Math.round((domainAcquiredCount / domainSkillsCount) * 100);
                    container.innerHTML += `
                        <div class="comp-detail-card">
                            <div class="comp-detail-header collapsed" onclick="this.nextElementSibling.classList.toggle('collapsed'); this.classList.toggle('collapsed');" style="cursor: pointer; user-select: none;">
                                <span class="comp-detail-title">${domain.icon || ''} ${domain.title || ''} (P.${activeTab}) <span class="arrow-icon">▼</span></span>
                                <span class="comp-detail-percentage">${domPercent}%</span>
                            </div>
                            <div class="comp-skills-list collapsed">
                                ${domainHtml}
                            </div>
                        </div>
                    `;
                }
            });

            // Mettre à jour le commentaire didactique de l'enseignant pour la période
            const feedbackText = document.getElementById('teacher-didactic-feedback');
            if (feedbackText) {
                if (soundProgressPercent === 0) {
                    feedbackText.innerHTML = `Aucune progression en Période ${activeTab}. L'élève doit étudier et évaluer les premiers sons de cette période.`;
                } else if (soundProgressPercent > 0 && soundProgressPercent < 50) {
                    feedbackText.innerHTML = `L'élève a commencé la Période ${activeTab} (${soundProgressPercent}% des sons acquis). Les compétences académiques correspondantes commencent à se consolider.`;
                } else if (soundProgressPercent >= 50 && soundProgressPercent < 100) {
                    feedbackText.innerHTML = `L'élève progresse très bien en Période ${activeTab} (${soundProgressPercent}% des sons). Les compétences de tracé Seyès et d'étude de la langue sont en bonne voie d'acquisition.`;
                } else {
                    feedbackText.innerHTML = `Période ${activeTab} validée à 100%. Toutes les compétences didactiques associées sont entièrement maîtrisées par l'élève.`;
                }
            }
        }
        console.log("[MisQuest] updateCompetenciesView completed successfully.");
    } catch (err) {
        console.error("[MisQuest] Error in updateCompetenciesView:", err);
    }
};

// Function to register click listeners dynamically to bypass CSP inline handler restrictions
function initCSPClickListeners() {
    const bindClick = (id, func) => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('click', func);
        } else {
            console.warn(`[MisQuest] Dynamic bind: Element #${id} not found!`);
        }
    };

    // --- SYSTEM DE SAUVEGARDES RETRO JRPG (STYLE FF5) ---
    window.activeSaveSlot = 1;

    window.SaveManager = {
        getSlotKey(slot) {
            return `misquest_progression_slot_${slot}`;
        },

        getSlotMetadata(slot) {
            const key = this.getSlotKey(slot);
            const dataStr = localStorage.getItem(key);
            if (!dataStr) return null;
            try {
                const data = JSON.parse(dataStr);
                const masteredCount = data.masteredSounds ? data.masteredSounds.length : 0;
                const percent = Math.round((masteredCount / 39) * 100);
                const gender = data.playerGender === 'girl' ? 'Fille' : 'Garçon';
                return `Maîtrise : ${percent}% (${masteredCount} sons) - ${gender}`;
            } catch (e) {
                return "Sauvegarde corrompue";
            }
        },

        updateSlotsUI() {
            for (let slot = 1; slot <= 3; slot++) {
                const card = document.querySelector(`.save-slot-card[data-slot="${slot}"]`);
                if (card) {
                    const info = card.querySelector('.slot-info');
                    const playBtn = card.querySelector('.play-slot-btn');
                    const deleteBtn = card.querySelector('.delete-slot-btn');
                    const meta = this.getSlotMetadata(slot);

                    if (meta) {
                        info.textContent = meta;
                        playBtn.textContent = "CONTINUER";
                        playBtn.style.background = "linear-gradient(180deg, #4CAF50 0%, #2E7D32 100%)";
                        deleteBtn.style.display = "block";
                    } else {
                        info.textContent = "Aucune donnée";
                        playBtn.textContent = "NOUVEAU JEU";
                        playBtn.style.background = "linear-gradient(180deg, #FF9800 0%, #F57C00 100%)";
                        deleteBtn.style.display = "none";
                    }
                }
            }
        },

        hasAnySave() {
            return !!(localStorage.getItem(this.getSlotKey(1)) ||
                localStorage.getItem(this.getSlotKey(2)) ||
                localStorage.getItem(this.getSlotKey(3)));
        }
    };

    // Auto-migration de l'ancienne sauvegarde si présente
    const legacy = localStorage.getItem('misquest_progression');
    if (legacy && !localStorage.getItem('misquest_progression_slot_1')) {
        localStorage.setItem('misquest_progression_slot_1', legacy);
        localStorage.removeItem('misquest_progression');
        console.log("Ancienne progression migrée vers le Fichier 1 au démarrage.");
    }

    // Afficher le bouton Continuer si au moins une sauvegarde existe
    const continueBtn = document.getElementById('continue-btn');
    if (continueBtn && window.SaveManager.hasAnySave()) {
        continueBtn.classList.remove('hidden');
    }

    // Sélecteurs de sauvegarde events
    document.querySelectorAll('.save-slot-card').forEach(card => {
        const slotId = parseInt(card.getAttribute('data-slot'));

        const playBtn = card.querySelector('.play-slot-btn');
        playBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            document.getElementById('save-slots-ui').classList.add('hidden');

            // Charger le slot sélectionné
            ProgressionManager.load(slotId);

            const hasData = localStorage.getItem(`misquest_progression_slot_${slotId}`);
            if (!hasData) {
                // Nouveau jeu -> Démarrage avec la cinématique d'intro
                window.startGame();
            } else {
                // Partie existante -> Démarrage direct
                if (typeof window.continueGame === 'function') window.continueGame();
            }
        });

        const deleteBtn = card.querySelector('.delete-slot-btn');
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (confirm(`Attention ! Veux-tu vraiment effacer définitivement les données du FICHIER ${slotId} ? Cette action est irréversible.`)) {
                localStorage.removeItem(`misquest_progression_slot_${slotId}`);
                window.SaveManager.updateSlotsUI();

                // Si plus aucune sauvegarde, cacher le bouton Continuer
                if (!window.SaveManager.hasAnySave()) {
                    document.getElementById('continue-btn').classList.add('hidden');
                }
            }
        });
    });

    bindClick('save-slots-close-btn', () => {
        document.getElementById('save-slots-ui').classList.add('hidden');
    });

    // Main Menu Buttons
    bindClick('continue-btn', () => {
        document.getElementById('slots-ui-subtitle').textContent = "Sélectionne un emplacement pour continuer la partie";
        window.SaveManager.updateSlotsUI();
        document.getElementById('save-slots-ui').classList.remove('hidden');
    });
    bindClick('start-btn', () => {
        document.getElementById('slots-ui-subtitle').textContent = "Sélectionne un emplacement pour démarrer un nouveau jeu";
        window.SaveManager.updateSlotsUI();
        document.getElementById('save-slots-ui').classList.remove('hidden');
    });
    bindClick('profile-btn', () => {
        if (typeof window.openProfile === 'function') window.openProfile();
    });
    bindClick('competencies-btn', () => {
        if (typeof window.openCompetencies === 'function') window.openCompetencies();
    });
    bindClick('settings-btn', () => {
        if (typeof window.openSettings === 'function') window.openSettings();
    });

    bindClick('debug-explore-btn', () => {
        State.freeExploreMode = !State.freeExploreMode;
        const btn = document.getElementById('debug-explore-btn');
        if (btn) {
            if (State.freeExploreMode) {
                btn.style.background = "linear-gradient(180deg, #4CAF50 0%, #2E7D32 100%)";
                btn.style.borderColor = "#81C784";
                btn.innerText = "✔️ EXPLORATION LIBRE ACTIVE";
            } else {
                btn.style.background = "linear-gradient(180deg, #E53935 0%, #C62828 100%)";
                btn.style.borderColor = "#FF8A80";
                btn.innerText = "🛠️ DEBUG EXPLORATION";
            }
        }
    });

    // Profile screen
    bindClick('toggle-dys-btn', () => {
        document.body.classList.toggle('dyslexic-mode');
        console.log('[DYS] Dyslexic mode:', document.body.classList.contains('dyslexic-mode'));
    });
    bindClick('profile-close-btn', () => {
        if (typeof window.closeProfile === 'function') window.closeProfile();
    });
    bindClick('profile-edit-btn', () => {
        if (typeof window.openCharEditorFromProfile === 'function') window.openCharEditorFromProfile();
    });
    bindClick('profile-lessons-btn', () => {
        if (typeof window.openLessons === 'function') window.openLessons();
    });

    // Lessons screen
    bindClick('lessons-close-btn', () => {
        if (typeof window.closeLessons === 'function') window.closeLessons();
    });

    // Competencies screen
    bindClick('competencies-close-btn', () => {
        if (typeof window.closeCompetencies === 'function') window.closeCompetencies();
    });
    bindClick('competencies-demo-btn', () => {
        if (typeof window.loadDemoStudentProfile === 'function') window.loadDemoStudentProfile();
    });

    // Settings/Options screen
    bindClick('settings-close-btn', () => {
        if (typeof window.closeSettings === 'function') window.closeSettings();
    });
    bindClick('reset-save-btn', () => {
        if (confirm("Attention ! Es-tu sûr de vouloir effacer toute ta progression et recommencer depuis le début ? Cette action est irréversible.")) {
            localStorage.removeItem('misquest_progression');
            console.log("Sauvegarde effacée !");
            window.location.reload();
        }
    });
    const dysToggle = document.getElementById('dys-toggle');
    if (dysToggle) {
        dysToggle.addEventListener('change', () => {
            if (dysToggle.checked) {
                document.body.classList.add('dyslexic-mode');
            } else {
                document.body.classList.remove('dyslexic-mode');
            }
            console.log('[DYS] Dyslexic mode:', document.body.classList.contains('dyslexic-mode'));
        });
    }

    // ULIS checkbox toggle
    const ulisToggle = document.getElementById('ulis-toggle');
    if (ulisToggle) {
        ulisToggle.addEventListener('change', () => {
            if (typeof window.toggleULISMode === 'function') window.toggleULISMode();
        });
    }

    // Selector Mode Buttons
    bindClick('selector-close-btn', () => {
        window.closeLessonModeSelector();
    });
    bindClick('selector-discover-btn', () => {
        if (window.currentSelectedNode) {
            window.openLessonDiscovery(window.currentSelectedNode.id);
        }
    });
    bindClick('selector-practice-btn', () => {
        if (window.currentSelectedNode) {
            window.closeLessonModeSelector();
            BattleManager.startBattle({ son: window.currentSelectedNode.id, name: window.currentSelectedNode.name }, false);
        }
    });
    bindClick('selector-evaluate-btn', () => {
        if (window.currentSelectedNode) {
            window.closeLessonModeSelector();
            BattleManager.startBattle({ son: window.currentSelectedNode.id, name: window.currentSelectedNode.name }, true);
        }
    });

    // Discovery UI Buttons
    bindClick('discovery-close-btn', () => {
        window.closeLessonDiscovery();
    });
    bindClick('discovery-speak-btn', () => {
        window.speakDiscoveryLesson();
    });
    bindClick('discovery-tts-btn', () => {
        const ds = window._discoveryState;
        if (!ds) return;
        const letterForTrace = window._getDiscoveryLetter(ds.soundId);
        if (ds.phase === 1) {
            const isSingle = (ds.soundId.length === 1);
            const msg = isSingle ? `Voici la lettre ${ds.soundId.toUpperCase()} en écriture bâton et en écriture cursive.` : `Voici le son ${ds.soundId} en écriture cursive.`;
            TTS.speak(msg);
        } else if (ds.phase === 2) {
            const expl = getLetterExplanation(letterForTrace, 'main');
            TTS.speak(expl);
        } else if (ds.phase === 3) {
            TTS.speak('Trace la lettre en minuscule.');
        }
    });
    bindClick('discovery-next-btn', () => {
        const ds = window._discoveryState;
        if (!ds) { window.closeLessonDiscovery(); return; }

        // Arrêter toute animation/tracé en cours
        TracingGame.stop();
        if (TracingGame.isDemoMode) TracingGame.stopDemo();

        if (ds.phase === 1) {
            // Passer des écritures → démo tracé
            window._startDiscoveryPhase(2);
        } else if (ds.phase === 2) {
            // Passer la démo tracé → tracé élève
            window._startDiscoveryPhase(3);
        } else if (ds.phase === 4) {
            // Terminer la découverte et enchaîner sur l'Entraînement
            const modal = document.getElementById('lesson-discovery-ui');
            if (modal) modal.classList.add('hidden');
            if (typeof window.speechSynthesis !== 'undefined') window.speechSynthesis.cancel();

            // Lancer l'entraînement (combat)
            BattleManager.startBattle(BattleManager.currentEnemy || { son: ds.soundId }, false);
        }
    });
    bindClick('diapo-speak-btn', () => {
        const ds = window._discoveryState;
        if (!ds || !ds.diapoWords || ds.diapoWords.length === 0) return;
        const currentDiapo = ds.diapoWords[ds.diapoIndex];
        if (!currentDiapo) return;

        const speakBtn = document.getElementById('diapo-speak-btn');
        const nextBtn = document.getElementById('diapo-next-btn');
        const status = document.getElementById('diapo-status');

        status.innerText = "🎤 ÉCOUTE EN COURS...";
        speakBtn.style.boxShadow = "0 0 30px #FFD54F";

        STT.listen(currentDiapo.mot, () => {
            speakBtn.style.boxShadow = "none";
            status.innerHTML = "⭐ BRAVO !";
            nextBtn.classList.remove('hidden');
            if (typeof TTS !== 'undefined') TTS.speak('Excellent !');
        }, (err) => {
            speakBtn.style.boxShadow = "none";
            console.warn("[STT] Erreur captation :", err);

            if (err === "non_supporte") {
                status.innerText = "🎤 Micro non supporté. Clique sur Suivant.";
            } else if (err.startsWith("Erreur micro")) {
                status.innerText = `❌ ${err}. Clique sur Suivant.`;
            } else {
                status.innerText = `🤷 Entendu: "${err}". Réessaie ou clique sur Suivant.`;
            }
            nextBtn.classList.remove('hidden');
        });
    });
    bindClick('diapo-next-btn', () => {
        const ds = window._discoveryState;
        if (!ds) return;

        ds.diapoIndex++;
        if (ds.diapoIndex < ds.diapoWords.length) {
            window._runDiapo();
        } else {
            window._startDiscoveryPhase(1);
        }
    });

    bindClick('teacher-dashboard-btn', () => {
        window.openTeacherDashboard();
    });
    bindClick('teacher-dashboard-close-btn', () => {
        window.closeTeacherDashboard();
    });
}

// --- DÉMARRAGE ---
initCSPClickListeners();
InputManager.init();

// --- MOBILE : Empêcher zoom par pinch et pull-to-refresh ---
document.addEventListener('touchmove', (e) => {
    if (e.touches.length > 1) e.preventDefault();
}, { passive: false });

document.addEventListener('gesturestart', (e) => {
    e.preventDefault();
}, { passive: false });

// Empêcher le double-tap zoom sur iOS
let lastTouchEnd = 0;
document.addEventListener('touchend', (e) => {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) e.preventDefault();
    lastTouchEnd = now;
}, { passive: false });

Engine.init();
window.skipIntro = () => {
    CinematicManager.currentScene = CinematicManager.scenes.length;
    BardMusic.stop();
    State.mode = 'AWAKENING';
    State.startTime = Date.now();
    UIManager.hideDialogue();
    uiElements.skipBtn.classList.add('hidden');
};

window.openTeacherDashboard = () => {
    const ui = document.getElementById('teacher-dashboard-ui');
    if (ui) ui.classList.remove('hidden');

    // Masquer le panneau de compétences pour éviter toute superposition de texte
    const compUi = document.getElementById('competencies-ui');
    if (compUi) compUi.classList.add('hidden');

    const tbody = document.getElementById('teacher-dashboard-tbody');
    if (!tbody) return;
    tbody.innerHTML = '';

    const totalSounds = 39;
    const playerSoundsAcquired = (State.masteredSounds || []).length;
    const playerProgPercent = Math.min(100, Math.round((playerSoundsAcquired / totalSounds) * 100));

    // Déterminer les compétences réelles/simulées du joueur
    let playerOral = "Non acquis";
    let playerLecture = "Non acquis";
    let playerEcriture = "Non acquis";
    let playerGrammaire = "Non acquis";
    let playerStatus = "À évaluer";

    if (playerSoundsAcquired > 25) {
        playerOral = "Dépassé";
        playerLecture = "Dépassé";
        playerEcriture = "Maîtrisé";
        playerGrammaire = "Maîtrisé";
        playerStatus = "Excellent";
    } else if (playerSoundsAcquired > 12) {
        playerOral = "Maîtrisé";
        playerLecture = "Maîtrisé";
        playerEcriture = "Maîtrisé";
        playerGrammaire = "Fragile";
        playerStatus = "Autonome";
    } else if (playerSoundsAcquired > 3) {
        playerOral = "Maîtrisé";
        playerLecture = "Fragile";
        playerEcriture = "Fragile";
        playerGrammaire = "Non acquis";
        playerStatus = "En progression";
    }

    if (document.getElementById('ulis-toggle')?.checked) {
        playerStatus = "Parcours Adapté";
    }

    const students = [
        // Le joueur réel est inséré tout en haut
        { name: "Élève Actuel (Vous)", prog: playerProgPercent, sounds: playerSoundsAcquired, oral: playerOral, lecture: playerLecture, ecriture: playerEcriture, grammaire: playerGrammaire, status: playerStatus, isPlayer: true },
        { name: "Lucas Martin", prog: 85, sounds: 33, oral: "Dépassé", lecture: "Maîtrisé", ecriture: "Maîtrisé", grammaire: "Dépassé", status: "Autonome" },
        { name: "Emma Bernard", prog: 92, sounds: 36, oral: "Dépassé", lecture: "Dépassé", ecriture: "Maîtrisé", grammaire: "Dépassé", status: "Excellent" },
        { name: "Hugo Dubois", prog: 60, sounds: 23, oral: "Maîtrisé", lecture: "Fragile", ecriture: "Fragile", grammaire: "Fragile", status: "En progression" },
        { name: "Jade Thomas", prog: 78, sounds: 30, oral: "Maîtrisé", lecture: "Maîtrisé", ecriture: "Maîtrisé", grammaire: "Fragile", status: "En progression" },
        { name: "Louis Robert", prog: 35, sounds: 14, oral: "Fragile", lecture: "Non acquis", ecriture: "Fragile", grammaire: "Non acquis", status: "Aide requise (DYS)" },
        { name: "Alice Richard", prog: 88, sounds: 34, oral: "Dépassé", lecture: "Maîtrisé", ecriture: "Dépassé", grammaire: "Maîtrisé", status: "Excellent" },
        { name: "Gabriel Petit", prog: 74, sounds: 29, oral: "Maîtrisé", lecture: "Maîtrisé", ecriture: "Fragile", grammaire: "Maîtrisé", status: "En progression" },
        { name: "Chloé Durand", prog: 40, sounds: 16, oral: "Fragile", lecture: "Fragile", ecriture: "Non acquis", grammaire: "Fragile", status: "Suivi ULIS" },
        { name: "Lina Leroy", prog: 96, sounds: 38, oral: "Dépassé", lecture: "Dépassé", ecriture: "Dépassé", grammaire: "Dépassé", status: "Excellent" },
        { name: "Jules Moreau", prog: 65, sounds: 25, oral: "Maîtrisé", lecture: "Fragile", ecriture: "Maîtrisé", grammaire: "Fragile", status: "En progression" },
        { name: "Léo Simon", prog: 80, sounds: 31, oral: "Maîtrisé", lecture: "Maîtrisé", ecriture: "Maîtrisé", grammaire: "Maîtrisé", status: "Autonome" },
        { name: "Manon Laurent", prog: 52, sounds: 20, oral: "Fragile", lecture: "Fragile", ecriture: "Fragile", grammaire: "Fragile", status: "Soutien APC" },
        { name: "Maël Lefebvre", prog: 85, sounds: 33, oral: "Maîtrisé", lecture: "Dépassé", ecriture: "Maîtrisé", grammaire: "Maîtrisé", status: "Autonome" },
        { name: "Mila Michel", prog: 90, sounds: 35, oral: "Dépassé", lecture: "Dépassé", ecriture: "Maîtrisé", grammaire: "Maîtrisé", status: "Excellent" },
        { name: "Arthur Garcia", prog: 30, sounds: 12, oral: "Non acquis", lecture: "Non acquis", ecriture: "Fragile", grammaire: "Non acquis", status: "Aide requise (DYS)" },
        { name: "Sarah David", prog: 70, sounds: 27, oral: "Maîtrisé", lecture: "Maîtrisé", ecriture: "Fragile", grammaire: "Maîtrisé", status: "En progression" },
        { name: "Tom Bertrand", prog: 62, sounds: 24, oral: "Fragile", lecture: "Maîtrisé", ecriture: "Fragile", grammaire: "Fragile", status: "En progression" },
        { name: "Zoé Roux", prog: 89, sounds: 35, oral: "Dépassé", lecture: "Maîtrisé", ecriture: "Dépassé", grammaire: "Maîtrisé", status: "Excellent" },
        { name: "Noah Vincent", prog: 76, sounds: 30, oral: "Maîtrisé", lecture: "Maîtrisé", ecriture: "Maîtrisé", grammaire: "Fragile", status: "En progression" },
        { name: "Inès Fournier", prog: 95, sounds: 37, oral: "Dépassé", lecture: "Dépassé", ecriture: "Dépassé", grammaire: "Dépassé", status: "Excellent" },
        { name: "Liam Morel", prog: 48, sounds: 19, oral: "Fragile", lecture: "Non acquis", ecriture: "Fragile", grammaire: "Fragile", status: "Soutien APC" },
        { name: "Léa Girard", prog: 82, sounds: 32, oral: "Maîtrisé", lecture: "Maîtrisé", ecriture: "Maîtrisé", grammaire: "Maîtrisé", status: "Autonome" },
        { name: "Adam Andre", prog: 58, sounds: 23, oral: "Fragile", lecture: "Fragile", ecriture: "Maîtrisé", grammaire: "Fragile", status: "En progression" },
        { name: "Camille Mercier", prog: 87, sounds: 34, oral: "Dépassé", lecture: "Maîtrisé", ecriture: "Maîtrisé", grammaire: "Maîtrisé", status: "Autonome" },
        { name: "Enzo Dupont", prog: 25, sounds: 10, oral: "Non acquis", lecture: "Non acquis", ecriture: "Non acquis", grammaire: "Non acquis", status: "Suivi ULIS" }
    ];

    const getBadgeStyle = (val) => {
        if (val === "Dépassé" || val === "Excellent" || val === "Autonome") {
            return "background: rgba(0,200,83,0.18); color: #00e676; border: 1.5px solid rgba(0,200,83,0.4);";
        }
        if (val === "Maîtrisé") {
            return "background: rgba(2,136,209,0.18); color: #29b6f6; border: 1.5px solid rgba(2,136,209,0.4);";
        }
        if (val === "Fragile" || val === "En progression" || val === "Parcours Adapté") {
            return "background: rgba(255,179,0,0.18); color: #ffca28; border: 1.5px solid rgba(255,179,0,0.4);";
        }
        return "background: rgba(244,67,54,0.18); color: #ef5350; border: 1.5px solid rgba(244,67,54,0.4);";
    };

    students.forEach((s, idx) => {
        const row = document.createElement('tr');
        row.className = 'teacher-row';
        row.style.borderBottom = "1px solid rgba(255,255,255,0.08)";

        // Mettre en valeur visuellement la ligne du joueur réel
        if (s.isPlayer) {
            row.style.background = "rgba(103, 58, 183, 0.15)";
            row.style.borderLeft = "4px solid #b388ff";
        } else {
            row.style.background = idx % 2 === 0 ? "rgba(255,255,255,0.02)" : "transparent";
        }

        row.innerHTML = `
            <td style="padding: 12px 10px; font-weight: bold; color: ${s.isPlayer ? '#b388ff' : 'white'}; font-size: 13px;">${s.name}</td>
            <td style="padding: 12px 10px; text-align: center;">
                <div style="display: flex; align-items: center; justify-content: center; gap: 8px;">
                    <div style="width: 70px; height: 8px; background: rgba(0,0,0,0.5); border-radius: 4px; overflow: hidden; margin: 0; box-shadow: inset 0 1px 3px rgba(0,0,0,0.6);">
                        <div style="width: ${s.prog}%; height: 100%; background: linear-gradient(90deg, #4FC3F7 0%, #0288D1 100%);"></div>
                    </div>
                    <span style="font-size: 11px; font-weight: bold; min-width: 28px; display: inline-block; text-align: right;">${s.prog}%</span>
                </div>
            </td>
            <td style="padding: 12px 10px; text-align: center;">
                <span style="padding: 4px 8px; border-radius: 6px; font-size: 10.5px; font-weight: 900; display: inline-block; min-width: 65px; text-align: center; background: rgba(103, 58, 183, 0.18); color: #d1c4e9; border: 1.5px solid rgba(103, 58, 183, 0.4); font-family: 'Comic Sans MS';">
                    ${s.sounds} / ${totalSounds}
                </span>
            </td>
            <td style="padding: 12px 10px; text-align: center;"><span style="padding: 4px 8px; border-radius: 6px; font-size: 10px; font-weight: bold; display: inline-block; min-width: 75px; text-align: center; ${getBadgeStyle(s.oral)}">${s.oral}</span></td>
            <td style="padding: 12px 10px; text-align: center;"><span style="padding: 4px 8px; border-radius: 6px; font-size: 10px; font-weight: bold; display: inline-block; min-width: 75px; text-align: center; ${getBadgeStyle(s.lecture)}">${s.lecture}</span></td>
            <td style="padding: 12px 10px; text-align: center;"><span style="padding: 4px 8px; border-radius: 6px; font-size: 10px; font-weight: bold; display: inline-block; min-width: 75px; text-align: center; ${getBadgeStyle(s.ecriture)}">${s.ecriture}</span></td>
            <td style="padding: 12px 10px; text-align: center;"><span style="padding: 4px 8px; border-radius: 6px; font-size: 10px; font-weight: bold; display: inline-block; min-width: 75px; text-align: center; ${getBadgeStyle(s.grammaire)}">${s.grammaire}</span></td>
            <td style="padding: 12px 10px; text-align: center;"><span style="padding: 4px 8px; border-radius: 6px; font-size: 10px; font-weight: bold; display: inline-block; min-width: 120px; text-align: center; ${getBadgeStyle(s.status)}">${s.status}</span></td>
        `;
        tbody.appendChild(row);
    });
};

window.closeTeacherDashboard = () => {
    const ui = document.getElementById('teacher-dashboard-ui');
    if (ui) ui.classList.add('hidden');

    // Réafficher le bilan de compétences de l'élève
    const compUi = document.getElementById('competencies-ui');
    if (compUi) compUi.classList.remove('hidden');
};
