// Configuration centralisée des consignes (textes et voix TTS)
window.GameInstructions = {
    // --- EXERCICES DE COMBAT (GAMEPLAY) ---
    vrai_faux_sonore: {
        text: "Entends-tu le son [{son}] dans \"{mot}\" ?",
        speech: "Entends-tu le son {son} dans {mot} ?"
    },
    chasse_aux_lettres: {
        text: "Trouve les {nb_cibles} lettres [{lettre_cible}] !",
        speech: "Trouve les {nb_cibles} lettres qui font le son {lettre_cible}."
    },
    imagier_images: {
        text: "Où entends-tu le son [{son}] ? Trouve la bonne image.",
        speech: "Où entends-tu le son {son} ? Trouve la bonne image."
    },
    matching_image_son: {
        text: "Associe chaque image à son mot parlé !",
        speech: "Associe chaque image à son mot parlé !"
    },
    matching_image_texte: {
        text: "Associe chaque image à son mot écrit !",
        speech: "Associe chaque image à son mot écrit !"
    },
    matching_texte_son: {
        text: "Associe chaque mot écrit à son mot parlé !",
        speech: "Associe chaque mot écrit à son mot parlé !"
    },
    saisie_clavier: {
        text: "Écris le mot correspondant à l'image :",
        speech: "Écris le mot correspondant à l'image."
    },
    chasse_aux_mots: {
        text: "Trouve le mot lu par la voix !",
        speech: "Trouve le mot lu par la voix."
    },
    fluence_mots: {
        text: "Chrono-lecture. Lis le texte le plus vite possible !",
        speech: "Chrono-lecture. Lis le texte le plus vite possible !"
    },
    comprehension: {
        text: "Compréhension. Lis le texte puis réponds à la question.",
        speech: "Compréhension. Lis le texte puis réponds à la question."
    },
    trace_lettre: {
        text: "Trace [{lettre}] en {style}.",
        speech: "Trace la lettre {lettre}."
    },
    discovery_imagier: {
        text: "Découvrons ensemble le son [{son}].",
        speech: "Découvrons ensemble le son {son}."
    },
    discrimination_syllabique: {
        text: "Où entends-tu le son [{son}] ?",
        speech: "Où entends-tu le son {son} ?"
    },
    anagramme: {
        text: "Remets les lettres dans l'ordre : {lettres}",
        speech: "Remets les lettres dans l'ordre."
    },
    selection_lettres: {
        text: "Trouve la lettre qui fait le son [{son}].",
        speech: "Trouve la lettre qui fait le son {son}."
    },
    completion_mot: {
        text: "Complète le mot avec le bon son : {mot_incomplet}",
        speech: "Complète le mot avec le bon son."
    },
    lecture_phrase: {
        text: "Lis la phrase à voix haute :",
        speech: "Lis la phrase à voix haute."
    },
    completion_phrase: {
        text: "Complète la phrase :",
        speech: "Complète la phrase."
    },
    lecture_mot: {
        text: "Lis le mot à voix haute : {mot}",
        speech: "Lis le mot à voix haute."
    },
    lecture_logatome: {
        text: "Lis ce mot inventé à voix haute : {mot}",
        speech: "Lis ce mot inventé à voix haute."
    },
    identification_grammaire_verbe: {
        text: "Trouve le VERBE (Qu'est-ce qu'on fait ?) :",
        speech: "Trouve le verbe, qu'est-ce qu'on fait ?"
    },
    identification_grammaire_sujet: {
        text: "Trouve le SUJET (Qui fait l'action ?) :",
        speech: "Trouve le sujet, qui fait l'action ?"
    },
    reconnaissance_lettre: {
        text: "Touche toutes les lettres \"{lettre_maj}\" et \"{lettre_min}\"",
        speech: "Touche toutes les lettres {lettre_maj} et {lettre_min}."
    },
    lettre_dans_mot: {
        text: "Touche la lettre \"{cible}\" dans ce mot :",
        speech: "Touche la lettre {cible} dans ce mot."
    },
    placement_lettre: {
        text: "Écoute bien le mot…",
        speech: "Écoute bien le mot."
    },
    
    // --- DÉCOUVERTE DU SON (PHASES DE L'IMAGIER DE DÉPART) ---
    discovery_intro: {
        speech: "Voici la lettre {lettre_maj} en écriture bâton et en écriture cursive."
    },
    discovery_intro_son: {
        speech: "Voici le son {son} en écriture cursive."
    },
    discovery_demo: {
        speech: "Regarde comment tracer la lettre {lettre_maj}."
    },
    discovery_demo_son: {
        speech: "Regarde comment tracer le son {son}."
    },
    discovery_trace_instruction: {
        text: "Trace la lettre en minuscule."
    },
    discovery_trace_rep: {
        text: "✏️ Trace \"{letter}\" en {label} ({current}/{total})",
        speech_success: "Bravo !",
        speech_again: "Bien ! Encore une fois."
    }
};

// Fonction utilitaire de formattage des consignes avec paramètres
window.getGameInstruction = (key, params = {}) => {
    const inst = window.GameInstructions[key];
    if (!inst) return { text: "", speech: "" };
    
    let text = inst.text || "";
    let speech = inst.speech || inst.text || "";
    
    Object.keys(params).forEach(p => {
        const val = params[p];
        text = text.replace(new RegExp(`{${p}}`, 'g'), val);
        speech = speech.replace(new RegExp(`{${p}}`, 'g'), val);
    });
    
    return { text, speech };
};
