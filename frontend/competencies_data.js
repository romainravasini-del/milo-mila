// ==========================================================
// TIMINI CP COMPAGNON
// Copyright (c) 2026 Romain Ravasini. Tous droits réservés.
// ==========================================================
// BASE DE DONNÉES DU PROGRAMME OFFICIEL CP / CYCLE 2
// ==========================================================
window.CompetencyData = [
    {
        id: "phono",
        title: "Langage Oral",
        icon: "👂",
        skills: [
            {
                id: "oral_ecoute",
                label: "Écoute active : maintenir son attention pour comprendre des messages oraux ou textes lus",
                checkFunc: (mastered, period) => mastered.length >= 4
            },
            {
                id: "oral_voix_haute",
                label: "Lecture expressive : lire à voix haute avec fluidité et intonation (récit vs discours)",
                checkFunc: (mastered, period) => {
                    if (period === 1 || period === 2 || period === 3) return false;
                    return ["a", "i", "l", "u", "r", "é", "f", "v"].every(s => mastered.includes(s)) && mastered.length >= 28;
                }
            }
        ]
    },
    {
        id: "alpha",
        title: "Lecture & Décodage",
        icon: "📖",
        skills: [
            {
                id: "lect_phono",
                label: "Conscience phonologique : discriminer les sons et manipuler des syllabes ou phonèmes",
                checkFunc: (mastered, period) => ["a", "i", "u", "o"].every(s => mastered.includes(s)) && mastered.length >= 6
            },
            {
                id: "lect_combinatoire",
                label: "Principe alphabétique : décoder des graphèmes simples et complexes (syllabes et logatomes)",
                checkFunc: (mastered, period) => {
                    if (period === 1) return false;
                    return ["ou", "ch"].every(s => mastered.includes(s)) && mastered.length >= 16;
                }
            },
            {
                id: "lect_lettres_valeur",
                label: "Valeur sonore des lettres : identifier la valeur des lettres variables (s - c - g) selon le contexte",
                checkFunc: (mastered, period) => {
                    if (period === 1 || period === 2) return false;
                    if (period === 3) return mastered.includes("c_ç") && mastered.length >= 24;
                    return ["c_ç", "g_gn"].every(s => mastered.includes(s)) && mastered.length >= 30;
                }
            },
            {
                id: "lect_mbp",
                label: "Graphèmes particuliers : identifier la composition des graphèmes devant m, b, p (an/am, en/em, on/om)",
                checkFunc: (mastered, period) => {
                    if (period === 1 || period === 2) return false;
                    return ["an_en", "in_un"].every(s => mastered.includes(s)) && mastered.length >= 24;
                }
            },
            {
                id: "lect_comprehension",
                label: "Comprendre des textes : mobiliser le décodage et faire des inférences (personnages-types)",
                checkFunc: (mastered, period) => {
                    if (period !== 'annual' && period < 5) return false;
                    return mastered.length >= 35;
                }
            },
            {
                id: "lect_formes",
                label: "Pratiquer la lecture : lire pour réaliser une tâche, s'informer ou pour le plaisir de lire",
                checkFunc: (mastered, period) => {
                    if (period === 1) return false;
                    return mastered.length >= 18;
                }
            }
        ]
    },
    {
        id: "trace",
        title: "Écriture & Calligraphie",
        icon: "✍️",
        skills: [
            {
                id: "ecri_cursive",
                label: "Geste cursive : tracer les lettres Seyès avec fluidité, vitesse et sûreté croissantes",
                checkFunc: (mastered, period) => {
                    if (period === 1) return ["a", "i", "u", "o"].every(s => mastered.includes(s)) && mastered.length >= 8;
                    return ["a", "i", "u", "o", "l", "r", "f", "v", "y", "ill_ail"].every(s => mastered.includes(s)) && mastered.length >= 35;
                }
            },
            {
                id: "ecri_copie",
                label: "Stratégie de copie : transcrire du script au cursive sans erreur par groupes de mots",
                checkFunc: (mastered, period) => {
                    if (period === 1) return false;
                    return ["l", "r", "f", "v", "m", "n"].every(s => mastered.includes(s)) && mastered.length >= 18;
                }
            },
            {
                id: "ecri_clavier",
                label: "Traitement de texte : saisir des mots ou phrases simples au clavier (virgule, point, apostrophe)",
                checkFunc: (mastered, period) => mastered.length >= 12
            }
        ]
    },
    {
        id: "gram",
        title: "Étude de la Langue",
        icon: "📜",
        skills: [
            {
                id: "lang_phrase",
                label: "Phrase simple : repérer les constituants, les types de phrases (. ! ?), la forme négative et l'ordre des mots",
                checkFunc: (mastered, period) => (mastered.includes("a") || mastered.includes("i")) && mastered.length >= 6
            },
            {
                id: "lang_classes",
                label: "Classes de mots : différencier le nom, le déterminant, l'adjectif qualificatif, le verbe et le pronom",
                checkFunc: (mastered, period) => {
                    if (period === 1) return false;
                    return mastered.length >= 18;
                }
            },
            {
                id: "lang_accords",
                label: "Orthographe grammaticale : chaîne d'accords dans le groupe nominal (genre/nombre : s, e, aux)",
                checkFunc: (mastered, period) => {
                    if (period === 1 || period === 2) return false;
                    if (period === 3) return mastered.includes("c_ç") && mastered.length >= 24;
                    return ["er_ez", "x", "c_ç"].every(s => mastered.includes(s)) && mastered.length >= 30;
                }
            },
            {
                id: "lang_conjugaison",
                label: "Morphologie verbale : repérer la relation sujet-verbe et oraliser être, avoir et les verbes réguliers au présent",
                checkFunc: (mastered, period) => {
                    if (period === 1) return false;
                    if (period === 2 || period === 3 || period === 4) return mastered.length >= 18;
                    return mastered.length >= 35;
                }
            },
            {
                id: "lang_lexique",
                label: "Vocabulaire : trouver des synonymes/antonymes, repérer les registres et utiliser l'ordre alphabétique",
                checkFunc: (mastered, period) => {
                    if (period === 1 || period === 2 || period === 3) return false;
                    return mastered.length >= 30;
                }
            }
        ]
    }
];
