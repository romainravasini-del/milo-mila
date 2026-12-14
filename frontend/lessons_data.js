// ==========================================================
// TIMINI CP COMPAGNON
// Copyright (c) 2026 Romain Ravasini. Tous droits réservés.
// ==========================================================
// BASE DE DONNÉES DES LEÇONS ÉVOLUTIVES CP
// ==========================================================
window.LessonsData = {
    // ── LA MAJUSCULE ───────────────────────────────
    "maj": {
        cp: {
            titleCp: "La Lettre Majuscule",
            titleCe1: "La Lettre Majuscule",
            subtitleCe1: "<em>Appelé « La majuscule » en CP</em>",
            ruleDesc: "Chaque phrase commence toujours par une <strong>majuscule</strong>. C'est la première lettre de la phrase.",
            formula: "Règle absolue :<br>« La première lettre d'une phrase s'écrit en majuscule. »",
            example: "<span class='tag-hero'>L</span>e bébé va à l'école.",
            footer: "📖 Niveau : Apprenti (CP)",
            quests: [
                {
                    name: "Exercice I : Repérer la majuscule",
                    instruction: "Trouve le mot qui possède la <strong>majuscule</strong> !",
                    wizard: "Trouve le premier mot de la phrase qui commence par la majuscule. Clique dessus !",
                    sentence: ["Le", "chien", "aboie", "très", "fort."],
                    correctIndices: [0]
                },
                {
                    name: "Exercice II : Commencer la phrase",
                    instruction: "Trouve le mot qui commence la phrase avec sa <strong>majuscule</strong> !",
                    wizard: "Repère le mot qui débute la phrase avec une majuscule.",
                    sentence: ["Un", "chat", "dort", "dans", "le", "lit."],
                    correctIndices: [0]
                },
                {
                    name: "Exercice III : Isolez la majuscule",
                    instruction: "Isole le mot qui porte la <strong>majuscule</strong> !",
                    wizard: "Clique sur le premier mot qui commence par une lettre majuscule.",
                    sentence: ["Elle", "vole", "avec", "ses", "ailes."],
                    correctIndices: [0]
                }
            ]
        },
        ce1: {
            titleCp: "La Lettre Majuscule",
            titleCe1: "La Lettre Majuscule",
            ruleDesc: "Chaque phrase commence toujours par une majuscule.",
            formula: "Règle absolue : « Majuscule en début de phrase. »",
            example: "<span class='tag-hero'>L</span>e bébé va à l'école.",
            footer: "📖 Niveau : CP",
            quests: []
        }
    },
    // ── LE POINT ───────────────────────────────────
    "point": {
        cp: {
            titleCp: "Le Point Final",
            titleCe1: "Le Point Final",
            subtitleCe1: "<em>Appelé « Le point » en CP</em>",
            ruleDesc: "Une phrase doit toujours se terminer par un <strong>point final</strong> (.) qui marque la fin de la phrase.",
            formula: "Règle absolue :<br>« Toute phrase se termine par un point. »",
            example: "Le bébé va à l'école<span class='tag-hero'>.</span>",
            footer: "📖 Niveau : Apprenti (CP)",
            quests: [
                {
                    name: "Exercice I : Repérer la fin de la phrase",
                    instruction: "Clique sur le mot qui porte le <strong>point final</strong> !",
                    wizard: "Pour que la phrase soit complète, trouve le mot qui se termine par un point.",
                    sentence: ["La", "fille", "danse", "joyeusement."],
                    correctIndices: [3]
                },
                {
                    name: "Exercice II : Repérer le point",
                    instruction: "Trouve le mot qui se termine par le <strong>point</strong> final !",
                    wizard: "Repère le mot de fin de phrase qui porte le point.",
                    sentence: ["Le", "dragon", "s'envole", "loin."],
                    correctIndices: [3]
                },
                {
                    name: "Exercice III : Fermer la phrase",
                    instruction: "Isole le mot portant la ponctuation finale !",
                    wizard: "Repère le dernier mot de la phrase qui porte le point.",
                    sentence: ["Le", "chat", "attrape", "une", "souris."],
                    correctIndices: [4]
                }
            ]
        },
        ce1: {
            titleCp: "Le Point Final",
            titleCe1: "Le Point Final",
            ruleDesc: "Le point (.) ferme la phrase.",
            formula: "Règle absolue : « Toute phrase se termine par un point. »",
            example: "Le bébé va à l'école<span class='tag-hero'>.</span>",
            footer: "📖 Niveau : CP",
            quests: []
        }
    },
    // ── LE SUJET ───────────────────────────────────
    "sujet": {
        cp: {
            titleCp: "Le Sujet",
            titleCe1: "Le Sujet",
            subtitleCe1: "<em>Appelé « Le sujet » en CP</em>",
            ruleDesc: "Dans une phrase, le <strong>sujet</strong> indique de qui ou de quoi on parle. C'est la personne, l'animal ou la chose qui fait l'action.",
            formula: "Pour le trouver, pose la question :<br>« Qui fait l'action ? » ou « De qui parle-t-on ? »",
            example: "<span class='tag-hero'>Le chat</span> dort sur le canapé.",
            footer: "📖 Niveau : Apprenti (CP)",
            quests: [
                {
                    name: "Exercice I : Trouver le sujet",
                    instruction: "Clique sur les mots qui forment le <strong>sujet</strong> de la phrase !",
                    wizard: "Qui fait l'action dans cette phrase ? Sélectionne le groupe de mots du sujet.",
                    sentence: ["Le", "chat", "dort", "sur", "le", "lit."],
                    correctIndices: [0, 1]
                },
                {
                    name: "Exercice II : Sujet complet",
                    instruction: "Repère le <strong>sujet</strong> complet qui fait l'action !",
                    wizard: "Qui fait l'action ? Sélectionne tous les mots qui forment le sujet.",
                    sentence: ["Le", "petit", "garçon", "mange", "une", "pomme."],
                    correctIndices: [0, 1, 2]
                },
                {
                    name: "Exercice III : Sujet simple",
                    instruction: "Identifie le <strong>sujet</strong> dans cette phrase !",
                    wizard: "Trouve le sujet dans cette phrase.",
                    sentence: ["Maman", "prépare", "un", "bon", "gâteau."],
                    correctIndices: [0]
                }
            ]
        },
        ce1: {
            titleCp: "Le Sujet",
            titleCe1: "Le Sujet",
            ruleDesc: "Le sujet fait l'action ou est dans l'état décrit par le verbe.",
            formula: "Pose la question : « Qui fait l'action ? »",
            example: "<span class='tag-hero'>Le chat</span> dort sur le canapé.",
            footer: "📖 Niveau : CP",
            quests: []
        }
    },
    // ── LE VERBE ───────────────────────────────────
    "verbe": {
        cp: {
            titleCp: "Le Verbe",
            titleCe1: "Le Verbe",
            subtitleCe1: "<em>Appelé « Le verbe » en CP</em>",
            ruleDesc: "Le <strong>verbe</strong> est le mot qui indique l'action ou l'état. Il décrit ce que fait le sujet.",
            formula: "Pour le trouver, pose la question :<br>« Que fait le sujet ? »",
            example: "Le chien <span class='tag-hero'>court</span> dans l'herbe.",
            footer: "📖 Niveau : Apprenti (CP)",
            quests: [
                {
                    name: "Exercice I : Trouver l'action",
                    instruction: "Trouve le mot qui indique l'action !",
                    wizard: "Que fait le sujet ? Sélectionne le mot correspondant au verbe.",
                    sentence: ["Le", "chien", "court", "dans", "le", "jardin."],
                    correctIndices: [2]
                },
                {
                    name: "Exercice II : Repérer le verbe",
                    instruction: "Sélectionne le verbe de la phrase !",
                    wizard: "Trouve le verbe dans cette phrase.",
                    sentence: ["La", "fée", "vole", "au-dessus", "des", "arbres."],
                    correctIndices: [2]
                },
                {
                    name: "Exercice III : Isolez le verbe",
                    instruction: "Isole le verbe dans cette phrase !",
                    wizard: "Repère le verbe dans cette phrase.",
                    sentence: ["L'élève", "écrit", "sa", "leçon."],
                    correctIndices: [1]
                }
            ]
        },
        ce1: {
            titleCp: "Le Verbe",
            titleCe1: "Le Verbe",
            ruleDesc: "Le verbe exprime l'action ou l'état du sujet.",
            formula: "Pose la question : « Que fait le sujet ? »",
            example: "Le chien <span class='tag-hero'>court</span> dans l'herbe.",
            footer: "📖 Niveau : CP",
            quests: []
        }
    },
    // ── LE COD ─────────────────────────────────────
    "cod": {
        cp: {
            titleCp: "Le C.O.D. (Complément d'Objet Direct)",
            titleCe1: "Le C.O.D. (Complément d'Objet Direct)",
            subtitleCe1: "<em>Appelé « Le COD » en CP</em>",
            ruleDesc: "Le <strong>C.O.D.</strong> complète le verbe. Il désigne l'objet ou la personne qui subit directement l'action du verbe.",
            formula: "Pour le trouver, pose la question :<br>« sujet + verbe + QUI / QUOI ? »",
            example: "Le chat mange <span class='tag-hero'>une souris</span>.",
            footer: "📖 Niveau : Apprenti (CP)",
            quests: [
                {
                    name: "Exercice I : Trouver le COD",
                    instruction: "Trouve le C.O.D. de la phrase !",
                    wizard: "Le chat mange quoi ? Sélectionne les mots du C.O.D. !",
                    sentence: ["Le", "petit", "chat", "mange", "une", "souris."],
                    correctIndices: [4, 5]
                },
                {
                    name: "Exercice II : Repérer le COD",
                    instruction: "Repère le C.O.D. qui complète le verbe !",
                    wizard: "Repère le C.O.D. de la phrase.",
                    sentence: ["Le", "sujet", "dessine", "un", "arbre."],
                    correctIndices: [3, 4]
                },
                {
                    name: "Exercice III : Isolez le COD",
                    instruction: "Trouve le C.O.D. dans cette phrase !",
                    wizard: "Trouve le C.O.D. de la phrase.",
                    sentence: ["Le", "magicien", "lance", "un", "sort."],
                    correctIndices: [3, 4]
                }
            ]
        },
        ce1: {
            titleCp: "Le C.O.D. (Complément d'Objet Direct)",
            titleCe1: "Le C.O.D. (Complément d'Objet Direct)",
            ruleDesc: "Le Complément d'Objet Direct (COD) complète directement le verbe sans préposition.",
            formula: "Pose la question : « Sujet + Verbe + Quoi/Qui ? »",
            example: "Le chat mange <span class='tag-hero'>une souris</span>.",
            footer: "📖 Niveau : CP",
            quests: []
        }
    },
    // ── LE LIEU ────────────────────────────────────
    "lieu": {
        cp: {
            titleCp: "Le Complément de Lieu",
            titleCe1: "Le Complément de Lieu",
            subtitleCe1: "<em>Appelé « Le lieu » en CP</em>",
            ruleDesc: "Le <strong>complément de lieu</strong> indique où se déroule l'action.",
            formula: "Pour le trouver, pose la question :<br>« Où se passe l'action ? »",
            example: "Le loup vit <span class='tag-hero'>dans la forêt</span>.",
            footer: "📖 Niveau : Apprenti (CP)",
            quests: [
                {
                    name: "Exercice I : Où dort le chat",
                    instruction: "Trouve les mots qui décrivent le lieu !",
                    wizard: "Où se passe l'action ? Sélectionne le groupe de mots indiquant le lieu.",
                    sentence: ["Le", "chat", "dort", "dans", "le", "lit."],
                    correctIndices: [3, 4, 5]
                },
                {
                    name: "Exercice II : Repérer le lieu",
                    instruction: "Sélectionne le Complément de Lieu !",
                    wizard: "Où vit le monstre ? Repère les mots qui indiquent le lieu.",
                    sentence: ["Le", "monstre", "vit", "dans", "la", "forêt."],
                    correctIndices: [3, 4, 5]
                },
                {
                    name: "Exercice III : Localiser le trésor",
                    instruction: "Trouve le lieu où est situé le trésor !",
                    wizard: "Où est le trésor ? Sélectionne le complément de lieu.",
                    sentence: ["Le", "trésor", "est", "sur", "l'île."],
                    correctIndices: [3, 4]
                }
            ]
        },
        ce1: {
            titleCp: "Le Complément de Lieu",
            titleCe1: "Le Complément de Lieu",
            ruleDesc: "Le complément de lieu indique le lieu où se déroule l'action.",
            formula: "Pose la question : « Où ? »",
            example: "Le loup vit <span class='tag-hero'>dans la forêt</span>.",
            footer: "📖 Niveau : CP",
            quests: []
        }
    },
    // ── L'ADJECTIF ─────────────────────────────────
    "adj": {
        cp: {
            titleCp: "L'Adjectif Qualificatif",
            titleCe1: "L'Adjectif Qualificatif",
            subtitleCe1: "<em>Appelé « L'adjectif » en CP</em>",
            ruleDesc: "L'<strong>adjectif</strong> décrit comment est le nom qu'il accompagne. Il donne des précisions sur ce nom.",
            formula: "Pour le trouver, pose la question :<br>« Comment est-il ? »",
            example: "Le <span class='tag-hero'>petit</span> chat <span class='tag-hero'>noir</span> dort.",
            footer: "📖 Niveau : Apprenti (CP)",
            quests: [
                {
                    name: "Exercice I : Décrire le chien",
                    instruction: "Trouve les adjectifs qui décrivent le chien !",
                    wizard: "Trouve les adjectifs qualificatifs qui décrivent le chien.",
                    sentence: ["Le", "grand", "chien", "noir", "aboie."],
                    correctIndices: [1, 3]
                },
                {
                    name: "Exercice II : Qualifier la fleur",
                    instruction: "Sélectionne les adjectifs de cette phrase !",
                    wizard: "Comment est la fleur ? Sélectionne ses adjectifs qualificatifs.",
                    sentence: ["Une", "jolie", "fleur", "rouge", "pousse."],
                    correctIndices: [1, 3]
                },
                {
                    name: "Exercice III : Repérer les adjectifs",
                    instruction: "Trouve les deux adjectifs de cette phrase !",
                    wizard: "Sélectionne les adjectifs de cette phrase.",
                    sentence: ["Le", "petit", "sujet", "est", "fort."],
                    correctIndices: [1, 4]
                }
            ]
        },
        ce1: {
            titleCp: "L'Adjectif Qualificatif",
            titleCe1: "L'Adjectif Qualificatif",
            ruleDesc: "L'adjectif qualificatif apporte des précisions sur le nom qu'il accompagne.",
            formula: "Pose la question : « Comment est le nom ? »",
            example: "Le <span class='tag-hero'>petit</span> chat <span class='tag-hero'>noir</span> dort.",
            footer: "📖 Niveau : CP",
            quests: []
        }
    },
    // ── LA NÉGATION ────────────────────────────────
    "neg": {
        cp: {
            titleCp: "La Négation",
            titleCe1: "La Négation",
            subtitleCe1: "<em>Appelé « La négation » en CP</em>",
            ruleDesc: "La <strong>négation</strong> sert à exprimer le contraire. Elle est généralement formée de mots comme « ne... pas », « ne... plus » ou « ne... jamais » entourant le verbe.",
            formula: "Repère les mots de la négation :<br>« ne / n' ... pas / plus / jamais »",
            example: "Le chat <span class='tag-hero'>ne</span> mange <span class='tag-hero'>pas</span>.",
            footer: "📖 Niveau : Apprenti (CP)",
            quests: [
                {
                    name: "Exercice I : Trouver la négation",
                    instruction: "Trouve les deux mots de la négation !",
                    wizard: "Quels mots expriment la négation ? Sélectionne-les.",
                    sentence: ["Le", "bébé", "ne", "veut", "pas", "dormir."],
                    correctIndices: [2, 4]
                },
                {
                    name: "Exercice II : Repérer les marques",
                    instruction: "Sélectionne les deux marques de négation entourant le verbe !",
                    wizard: "Repère les deux mots de la négation.",
                    sentence: ["Je", "n'", "aime", "plus", "les", "monstres."],
                    correctIndices: [1, 3]
                },
                {
                    name: "Exercice III : Isolez les mots",
                    instruction: "Isole la négation !",
                    wizard: "Repère la négation.",
                    sentence: ["Le", "chat", "ne", "court", "jamais."],
                    correctIndices: [2, 4]
                }
            ]
        },
        ce1: {
            titleCp: "La Négation",
            titleCe1: "La Négation",
            ruleDesc: "La négation sert à exprimer le contraire.",
            formula: "Cherche les adverbes : « ne... pas, ne... jamais, ne... plus ».",
            example: "Le chat <span class='tag-hero'>ne</span> mange <span class='tag-hero'>pas</span>.",
            footer: "📖 Niveau : CP",
            quests: []
        }
    },
    // ── LE COI ─────────────────────────────────────
    "coi": {
        cp: {
            titleCp: "Le C.O.I. (Complément d'Objet Indirect)",
            titleCe1: "Le C.O.I. (Complément d'Objet Indirect)",
            subtitleCe1: "<em>Appelé « Le COI » en CP</em>",
            ruleDesc: "Le <strong>C.O.I.</strong> complète également le verbe, mais il est introduit par une préposition comme « à » ou « de ».",
            formula: "Pour le trouver, pose la question :<br>« sujet + verbe + À QUI / DE QUI ? »",
            example: "Le sujet donne un cadeau <span class='tag-hero'>à la fée</span>.",
            footer: "📖 Niveau : Apprenti (CP)",
            quests: [
                {
                    name: "Exercice I : Trouver le COI",
                    instruction: "Trouve le C.O.I. de la phrase !",
                    wizard: "À qui parle maman ? Sélectionne le C.O.I.",
                    sentence: ["Maman", "parle", "à", "son", "bébé."],
                    correctIndices: [2, 3, 4]
                },
                {
                    name: "Exercice II : Repérer la préposition",
                    instruction: "Repère le C.O.I. à la fin de cette phrase !",
                    wizard: "À qui le sujet donne-t-il le livre ? Sélectionne le C.O.I.",
                    sentence: ["Le", "sujet", "donne", "un", "livre", "à", "la", "fée."],
                    correctIndices: [5, 6, 7]
                },
                {
                    name: "Exercice III : Isolez le COI",
                    instruction: "Trouve le C.O.I. de la phrase !",
                    wizard: "À qui écrit le magicien ? Sélectionne le C.O.I.",
                    sentence: ["Le", "magicien", "écrit", "à", "son", "ami."],
                    correctIndices: [3, 4, 5]
                }
            ]
        },
        ce1: {
            titleCp: "Le C.O.I. (Complément d'Objet Indirect)",
            titleCe1: "Le C.O.I. (Complément d'Objet Indirect)",
            ruleDesc: "Le Complément d'Objet Indirect (COI) complète indirectement le verbe et est introduit par une préposition.",
            formula: "Pose la question : « Sujet + Verbe + À qui/À quoi / De qui/De quoi ? »",
            example: "Le sujet donne un cadeau <span class='tag-hero'>à la fée</span>.",
            footer: "📖 Niveau : CP",
            quests: []
        }
    },
    // ── LE GENRE ───────────────────────────────────
    "genre": {
        cp: {
            titleCp: "Le Genre des Noms",
            titleCe1: "Le Genre des Noms",
            subtitleCe1: "<em>Appelé « Genre (féminin / masculin) » en CP</em>",
            ruleDesc: "Les noms ont un <strong>genre</strong>. Ils peuvent être au féminin (précédés par « la » ou « une ») ou au masculin (précédés par « le » ou « un »).",
            formula: "Règle de genre :<br>« Une/La = Féminin | Un/Le = Masculin »",
            example: "<span class='tag-hero'>La</span> lune (Féminin) | <span class='tag-hero'>Le</span> soleil (Masculin)",
            footer: "📖 Niveau : Apprenti (CP)",
            quests: [
                {
                    name: "Exercice I : Repérer le féminin",
                    instruction: "Trouve le mot qui est Féminin !",
                    wizard: "Repère le nom au féminin.",
                    sentence: ["Trouve", "le", "mot", "féminin", ":", "la", "lune"],
                    correctIndices: [6]
                },
                {
                    name: "Exercice II : Repérer le masculin",
                    instruction: "Repère le mot qui est Masculin !",
                    wizard: "Repère le nom au masculin.",
                    sentence: ["Trouve", "le", "mot", "masculin", ":", "un", "soleil"],
                    correctIndices: [6]
                },
                {
                    name: "Exercice III : Détecter le genre",
                    instruction: "Sélectionne l'adjectif et le nom féminins !",
                    wizard: "Sélectionne le déterminant et le nom féminins.",
                    sentence: ["Distingue", "le", "féminin", ":", "la", "petite", "fille"],
                    correctIndices: [5, 6]
                }
            ]
        },
        ce1: {
            titleCp: "Le Genre des Noms",
            titleCe1: "Le Genre des Noms",
            ruleDesc: "Le genre indique si un nom est masculin ou féminin.",
            formula: "Masculin (le, un) / Féminin (la, une).",
            example: "<span class='tag-hero'>La</span> lune (Fém) | <span class='tag-hero'>Le</span> soleil (Masc)",
            footer: "📖 Niveau : CP",
            quests: []
        }
    },
    // ── LE PLURIEL EN S ────────────────────────────
    "pluriel": {
        cp: {
            titleCp: "Le Pluriel en S",
            titleCe1: "Le Pluriel en S",
            subtitleCe1: "<em>Appelé « Le pluriel » en CP</em>",
            ruleDesc: "Quand il y a plusieurs choses ou personnes, on utilise le <strong>pluriel</strong>. On ajoute généralement un <strong>s</strong> à la fin des mots.",
            formula: "Marque du pluriel :<br>« Les / Des devant le mot = s à la fin ! »",
            example: "Un chat -> des chat<span class='tag-hero'>s</span>.",
            footer: "📖 Niveau : Apprenti (CP)",
            quests: [
                {
                    name: "Exercice I : Trouver le pluriel",
                    instruction: "Sélectionne le nom qui est au Pluriel !",
                    wizard: "Repère le mot au pluriel.",
                    sentence: ["Trouve", "les", "mots", "au", "pluriel", ":", "les", "chats"],
                    correctIndices: [7]
                },
                {
                    name: "Exercice II : Détecter le pluriel complet",
                    instruction: "Trouve tous les mots au pluriel (nom + adjectif) !",
                    wizard: "Sélectionne les mots au pluriel (déterminant, nom et adjectif).",
                    sentence: ["Trouve", "le", "mot", "au", "pluriel", ":", "des", "pommes", "rouges"],
                    correctIndices: [7, 8]
                },
                {
                    name: "Exercice III : Accorder au pluriel",
                    instruction: "Sélectionne le nom et l'adjectif au pluriel !",
                    wizard: "Sélectionne les mots au pluriel.",
                    sentence: ["Repère", "les", "noms", "pluriels", ":", "mes", "livres", "propres"],
                    correctIndices: [6, 7]
                }
            ]
        },
        ce1: {
            titleCp: "Le Pluriel en S",
            titleCe1: "Le Pluriel en S",
            ruleDesc: "Le pluriel indique qu'il y a plusieurs éléments.",
            formula: "On ajoute généralement un -s final.",
            example: "Un chat -> des chat<span class='tag-hero'>s</span>.",
            footer: "📖 Niveau : CP",
            quests: []
        }
    },
    // ── LE PLURIEL EN X ────────────────────────────
    "pluriel_x": {
        cp: {
            titleCp: "Le Pluriel en X",
            titleCe1: "Le Pluriel en X",
            subtitleCe1: "<em>Appelé « Le pluriel en X » en CP</em>",
            ruleDesc: "Certains mots se terminant en -au ou -eu prennent un <strong>x</strong> au pluriel.",
            formula: "Règle des mots en -au / -eu :<br>« Pluriel en x »",
            example: "Un oiseau -> des oiseau<span class='tag-hero'>x</span>.",
            footer: "📖 Niveau : Apprenti (CP)",
            quests: [
                {
                    name: "Exercice I : Repérer le pluriel en X",
                    instruction: "Repère le nom au pluriel qui utilise un X !",
                    wizard: "Trouve le mot au pluriel se terminant par un x.",
                    sentence: ["Trouve", "le", "nom", "au", "pluriel", ":", "des", "oiseaux"],
                    correctIndices: [7]
                },
                {
                    name: "Exercice II : Identifier le X final",
                    instruction: "Isole le nom au pluriel en x !",
                    wizard: "Repère le nom au pluriel avec son x final.",
                    sentence: ["Distingue", "le", "nom", "au", "pluriel", ":", "des", "choux", "verts"],
                    correctIndices: [7]
                },
                {
                    name: "Exercice III : Isolez les mots",
                    instruction: "Repère le nom et l'adjectif au pluriel !",
                    wizard: "Sélectionne les mots au pluriel.",
                    sentence: ["Repère", "le", "mot", "au", "pluriel", ":", "les", "beaux", "jeux"],
                    correctIndices: [7, 8]
                }
            ]
        },
        ce1: {
            titleCp: "Le Pluriel en X",
            titleCe1: "Le Pluriel en X",
            ruleDesc: "Les mots en -au et -eu prennent un -x au pluriel.",
            formula: "Pluriel en x pour -au / -eu.",
            example: "Un oiseau -> des oiseau<span class='tag-hero'>x</span>.",
            footer: "📖 Niveau : CP",
            quests: []
        }
    },
    // ── LES HOMOPHONES ─────────────────────────────
    "homophones": {
        cp: {
            titleCp: "Les Homophones",
            titleCe1: "Les Homophones",
            subtitleCe1: "<em>Appelé « Les homophones » en CP</em>",
            ruleDesc: "Les <strong>homophones</strong> sont des mots qui se prononcent de la même façon mais qui s'écrivent différemment.",
            formula: "Exemples :<br>« a » (verbe avoir) ou « à » (préposition)<br>« ou » (choix) ou « où » (lieu)",
            example: "Il <span class='tag-hero'>a</span> (avait) mal <span class='tag-hero'>à</span> la tête.",
            footer: "📖 Niveau : Apprenti (CP)",
            quests: [
                {
                    name: "Exercice I : Distinguer a et à",
                    instruction: "Trouve tous les homophones a et à dans cette phrase !",
                    wizard: "Sélectionne les homophones a et à dans la phrase.",
                    sentence: ["Il", "a", "un", "livre", "à", "lire."],
                    correctIndices: [1, 4]
                },
                {
                    name: "Exercice II : Distinguer ou et où",
                    instruction: "Trouve l'homophone « ou » indiquant un choix !",
                    wizard: "Sélectionne l'homophone « ou ».",
                    sentence: ["Tu", "veux", "du", "pain", "ou", "de", "la", "brioche", "?"],
                    correctIndices: [4]
                },
                {
                    name: "Exercice III : Repérer les homophones",
                    instruction: "Repère les homophones de lieu et de verbe !",
                    wizard: "Sélectionne les homophones de cette phrase.",
                    sentence: ["Où", "est", "passé", "le", "chat", "qui", "a", "faim", "?"],
                    correctIndices: [0, 6]
                }
            ]
        },
        ce1: {
            titleCp: "Les Homophones",
            titleCe1: "Les Homophones",
            ruleDesc: "Distinguer a/à et ou/où.",
            formula: "a -> avait | ou -> ou bien.",
            example: "Il <span class='tag-hero'>a</span> (avait) mal <span class='tag-hero'>à</span> la tête.",
            footer: "📖 Niveau : CP",
            quests: []
        }
    },
    // ── LE NOM (PROPRE OU COMMUN) ──────────────────
    "nom": {
        cp: {
            titleCp: "Le Nom (Propre ou Commun)",
            titleCe1: "Le Nom (Propre ou Commun)",
            subtitleCe1: "<em>Appelé « Le nom » en CP</em>",
            ruleDesc: "Le <strong>nom</strong> désigne une personne, un animal, un lieu ou une chose. Les noms propres commencent par une lettre majuscule.",
            formula: "Types de noms :<br>« Propre = Prénom / Ville (Majuscule) | Commun = Objet / Animal (le/la/un devant) »",
            example: "<span class='tag-hero'>Léo</span> (propre) dort avec son <span class='tag-hero'>chat</span> (commun).",
            footer: "📖 Niveau : Apprenti (CP)",
            quests: [
                {
                    name: "Exercice I : Trouver le nom propre",
                    instruction: "Trouve le mot qui est un <strong>Nom Propre</strong> !",
                    wizard: "Trouve le nom propre dans cette phrase.",
                    sentence: ["Léo", "mange", "une", "pomme", "rouge."],
                    correctIndices: [0]
                },
                {
                    name: "Exercice II : Trouver le nom commun",
                    instruction: "Repère le <strong>Nom Commun</strong> !",
                    wizard: "Trouve le nom commun dans cette phrase.",
                    sentence: ["Le", "petit", "chien", "court", "très", "vite."],
                    correctIndices: [2]
                },
                {
                    name: "Exercice III : Distinguer les noms",
                    instruction: "Sélectionne le Nom Propre et le Nom Commun !",
                    wizard: "Trouve le nom propre et le nom commun.",
                    sentence: ["Paris", "est", "une", "belle", "ville."],
                    correctIndices: [0, 4]
                }
            ]
        },
        ce1: {
            titleCp: "Le Nom (Propre ou Commun)",
            titleCe1: "Le Nom (Propre ou Commun)",
            ruleDesc: "Différencier nom propre et nom commun.",
            formula: "Propre (Majuscule) / Commun (le, la, un, une).",
            example: "Léo (propre) | chat (commun).",
            footer: "📖 Niveau : CP",
            quests: []
        }
    },
    // ── LE DÉTERMINANT ──────────────────────────────
    "det": {
        cp: {
            titleCp: "Le Déterminant",
            titleCe1: "Le Déterminant",
            subtitleCe1: "<em>Appelé « Le déterminant » en CP</em>",
            ruleDesc: "Le <strong>déterminant</strong> est le mot placé devant un nom commun. Il permet de préciser son genre (masculin/féminin) et son nombre (singulier/pluriel).",
            formula: "Exemples :<br>« le, la, les, un, une, des, mon, sa, ce... »",
            example: "<span class='tag-hero'>Un</span> lapin court dans <span class='tag-hero'>la</span> prairie.",
            footer: "📖 Niveau : Apprenti (CP)",
            quests: [
                {
                    name: "Exercice I : Trouver le déterminant",
                    instruction: "Isole le <strong>Déterminant</strong> devant le nom !",
                    wizard: "Sélectionne le déterminant dans la phrase.",
                    sentence: ["Le", "chat", "dort", "sur", "le", "tapis."],
                    correctIndices: [0, 4]
                },
                {
                    name: "Exercice II : Repérer tous les déterminants",
                    instruction: "Trouve tous les déterminants de la phrase !",
                    wizard: "Trouve les déterminants de la phrase.",
                    sentence: ["Un", "oiseau", "vole", "dans", "le", "ciel."],
                    correctIndices: [0, 4]
                },
                {
                    name: "Exercice III : Déterminants au pluriel",
                    instruction: "Sélectionne les déterminants au pluriel !",
                    wizard: "Trouve les déterminants au pluriel.",
                    sentence: ["Des", "lapins", "mangent", "des", "carottes."],
                    correctIndices: [0, 3]
                }
            ]
        },
        ce1: {
            titleCp: "Le Déterminant",
            titleCe1: "Le Déterminant",
            ruleDesc: "Le déterminant introduit le nom.",
            formula: "Le, la, les, un, une, des...",
            example: "Un lapin | la prairie.",
            footer: "📖 Niveau : CP",
            quests: []
        }
    },
    // ── LE PRONOM PERSONNEL ────────────────────────
    "pronom": {
        cp: {
            titleCp: "Le Pronom Personnel",
            titleCe1: "Le Pronom Personnel",
            subtitleCe1: "<em>Appelé « Le pronom » en CP</em>",
            ruleDesc: "Le <strong>pronom personnel</strong> remplace un nom pour éviter les répétitions.",
            formula: "Les pronoms personnels :<br>« je, tu, il, elle, nous, vous, ils, elles »",
            example: "Léo court -> <span class='tag-hero'>Il</span> court.",
            footer: "📖 Niveau : Apprenti (CP)",
            quests: [
                {
                    name: "Exercice I : Trouver le pronom",
                    instruction: "Trouve le <strong>Pronom Personnel</strong> !",
                    wizard: "Trouve le pronom personnel.",
                    sentence: ["Il", "mange", "une", "bonne", "pomme."],
                    correctIndices: [0]
                },
                {
                    name: "Exercice II : Pronom au pluriel",
                    instruction: "Sélectionne le pronom personnel au pluriel !",
                    wizard: "Sélectionne le pronom personnel.",
                    sentence: ["Elles", "partent", "ensemble", "à", "l'école."],
                    correctIndices: [0]
                },
                {
                    name: "Exercice III : Première personne du pluriel",
                    instruction: "Repère le pronom de la première personne du pluriel !",
                    wizard: "Sélectionne le pronom personnel.",
                    sentence: ["Nous", "aimons", "lire", "des", "livres."],
                    correctIndices: [0]
                }
            ]
        },
        ce1: {
            titleCp: "Le Pronom Personnel",
            titleCe1: "Le Pronom Personnel",
            ruleDesc: "Les pronoms personnels sujets.",
            formula: "Je, tu, il, elle, nous, vous, ils, elles.",
            example: "Léo joue -> Il joue.",
            footer: "📖 Niveau : CP",
            quests: []
        }
    },
    // ── LE PRÉSENT DE L'INDICATIF ──────────────────
    "conjugaison": {
        cp: {
            titleCp: "Le Présent (Conjugaison)",
            titleCe1: "Le Présent (Conjugaison)",
            subtitleCe1: "<em>Appelé « Le présent » en CP</em>",
            ruleDesc: "Le <strong>présent</strong> indique qu'une action se déroule au moment où l'on parle. La terminaison du verbe varie selon le pronom personnel sujet.",
            formula: "Exemple (verbes en -er) :<br>« Je parle (e) | Tu parles (es) | Il/Elle parle (e) »",
            example: "Je parl<span class='tag-hero'>e</span> | tu parl<span class='tag-hero'>es</span> | il parl<span class='tag-hero'>e</span>.",
            footer: "📖 Niveau : Apprenti (CP)",
            quests: [
                {
                    name: "Exercice I : Trouver le verbe au présent",
                    instruction: "Sélectionne le verbe de la phrase au présent !",
                    wizard: "Trouve le verbe conjugué au présent.",
                    sentence: ["Le", "chat", "mange", "sa", "croquette."],
                    correctIndices: [2]
                },
                {
                    name: "Exercice II : Conjuguer avec « tu »",
                    instruction: "Trouve le verbe conjugué avec le pronom « tu » !",
                    wizard: "Trouve le verbe conjugué au présent.",
                    sentence: ["Tu", "chantes", "une", "belle", "chanson."],
                    correctIndices: [1]
                },
                {
                    name: "Exercice III : Repérer le verbe être",
                    instruction: "Sélectionne le verbe être au présent !",
                    wizard: "Trouve le verbe au présent.",
                    sentence: ["Nous", "sommes", "des", "héros", "forts."],
                    correctIndices: [1]
                }
            ]
        },
        ce1: {
            titleCp: "Le Présent (Conjugaison)",
            titleCe1: "Le Présent (Conjugaison)",
            ruleDesc: "Conjuguer au présent de l'indicatif.",
            formula: "Je -e | Tu -es | Il -e.",
            example: "Je parle | Tu parles | Il parle.",
            footer: "📖 Niveau : CP",
            quests: []
        }
    }
};
