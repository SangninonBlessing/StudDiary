const db = require("../config/db");
const quizService = require("../services/quizService");
const activityService = require("../services/activityService");
const ACTIVITY_TYPES = require("../constants/activityTypes");

// ============================================================
// CRÉER UN QUIZ (sans utilisateur_id - lié uniquement au sujet)
// ============================================================
exports.createQuiz = async (req, res) => {
    try {
        const { sujet_id, titre, description } = req.body;
        const utilisateur_id = req.user.id;
        
        // Validation
        if (!sujet_id) {
            return res.status(400).json({
                success: false,
                message: "Le sujet est requis"
            });
        }
        
        if (!titre || !titre.trim()) {
            return res.status(400).json({
                success: false,
                message: "Le titre est requis"
            });
        }
        
        const quizId = await quizService.create(
            parseInt(sujet_id),
            titre.trim(),
            description || null
        );
        
        // Enregistrer l'activité (avec utilisateur_id pour le log)
        await activityService.createActivity({
            utilisateur_id: utilisateur_id,
            type_activite: ACTIVITY_TYPES.QUIZ_CREATE,
            entite_concernee: "QUIZ",
            entite_id: quizId
        }).catch(err => console.error("Erreur log:", err));
        
        res.status(201).json({
            success: true,
            message: "Quiz créé avec succès",
            data: { id: quizId }
        });
    } catch (error) {
        console.error("❌ Erreur createQuiz:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de la création du quiz"
        });
    }
};

// ============================================================
// RÉCUPÉRER TOUS LES QUIZ D'UN UTILISATEUR
// ============================================================
exports.getQuiz = async (req, res) => {
    try {
        const utilisateur_id = req.user.id;
        const quiz = await quizService.getAllByUser(utilisateur_id);
        res.json({ success: true, quiz });
    } catch (error) {
        console.error("Erreur getQuiz:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de la récupération des quiz"
        });
    }
};

// ============================================================
// RÉCUPÉRER LES QUIZ D'UN SUJET (sans utilisateur_id)
// ============================================================
exports.getQuizBySujet = async (req, res) => {
    try {
        // Récupérer le sujet_id depuis les paramètres de la route
        const sujet_id = req.params.sujet_id || req.params.id;
        const { page = 1, limit = 10 } = req.query;
        
        // Vérifier que sujet_id existe
        if (!sujet_id) {
            return res.status(400).json({
                success: false,
                message: "L'ID du sujet est requis"
            });
        }

        // Appel au service
        const result = await quizService.getBySujet(sujet_id, page, limit);

        res.json({
            success: true,
            quiz: result.quiz,
            total: result.total,
            page: result.page,
            totalPages: result.totalPages
        });

    } catch (error) {
        console.error("Erreur getQuizBySujet:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Erreur lors du chargement des quiz"
        });
    }
};


// ============================================================
// RECHERCHE DE QUIZ
// ============================================================
exports.searchQuiz = async (req, res) => {
    try {
        const utilisateur_id = req.user.id;
        const { mot_cle, page = 1, limit = 10 } = req.query;

        console.log(`🔍 Recherche quiz - Mot-clé: "${mot_cle}", Page: ${page}`);

        const result = await quizService.search(
            utilisateur_id,
            mot_cle,
            page,
            limit
        );

        res.json({
            success: true,
            quiz: result.quiz,
            total: result.total,
            page: result.page,
            totalPages: result.totalPages
        });

    } catch (error) {
        console.error("❌ Erreur searchQuiz:", error);
        
        if (error.statusCode === 400) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        res.status(500).json({
            success: false,
            message: "Erreur lors de la recherche des quiz"
        });
    }
};

// ============================================================
// RÉCUPÉRER UN QUIZ AVEC SES QUESTIONS
// ============================================================
exports.getQuizById = async (req, res) => {
    try {
        const { id } = req.params;
        const utilisateur_id = req.user.id;
        
        const quiz = await quizService.getById(parseInt(id), utilisateur_id);
        
        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz non trouvé"
            });
        }
        
        res.json({ success: true, quiz });
    } catch (error) {
        console.error("❌ Erreur getQuizById:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de la récupération du quiz"
        });
    }
};

// ============================================================
// DÉMARRER UN QUIZ (crée une session temporaire)
// ============================================================
exports.startQuiz = async (req, res) => {
    try {
        const { id } = req.params;
        const utilisateur_id = req.user.id;
        
        const sessionId = await quizService.startQuiz(utilisateur_id, parseInt(id));
        
        await activityService.createActivity({
            utilisateur_id,
            type_activite: ACTIVITY_TYPES.QUIZ_START,
            entite_concernee: "QUIZ",
            entite_id: parseInt(id)
        }).catch(err => console.error("Erreur log:", err));
        
        res.json({
            success: true,
            sessionId: sessionId,
            message: "Quiz démarré"
        });
    } catch (error) {
        console.error("Erreur startQuiz:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Erreur lors du démarrage du quiz"
        });
    }
};

// ============================================================
// AJOUTER UNE QUESTION
// ============================================================
exports.addQuestion = async (req, res) => {
    try {
        const { id } = req.params;
        const { type, contenu, points } = req.body;
        
        console.log("addQuestion - Body reçu:", req.body);
        console.log("addQuestion - ID:", id);
        
        if (!contenu || !contenu.trim()) {
            return res.status(400).json({
                success: false,
                message: "Le contenu de la question est requis"
            });
        }
        
        const questionId = await quizService.addQuestion(
            parseInt(id),
            type || 'QCM',
            contenu.trim(),
            points || 1
        );
        
        console.log("Question ajoutée avec ID:", questionId);
        res.status(201).json({
            success: true,
            message: "Question ajoutée avec succès",
            data: { id: questionId }
        });
    } catch (error) {
        console.error("Erreur addQuestion - DÉTAIL:", error);
        console.error("SQL:", error.sql);

        res.status(500).json({
            success: false,
            message: "Erreur lors de l'ajout de la question",
            error: error.message
        });
    }
};

// ============================================================
// AJOUTER UNE OPTION QCM
// ============================================================
exports.addOption = async (req, res) => {
    try {
        const { id } = req.params;
        const { contenu, est_correcte } = req.body;

        console.log("🔍 addOption - id:", id);
        console.log("🔍 addOption - contenu reçu:", contenu, "type:", typeof contenu);

        // Vérifier que contenu est une chaîne
        if (!contenu) {
            return res.status(400).json({
                success: false,
                message: "Le contenu de l'option est requis"
            });
        }

        // Convertir en chaîne si ce n'est pas déjà le cas
        const contenuStr = String(contenu).trim();
        
        if (!contenuStr) {
            return res.status(400).json({
                success: false,
                message: "Le contenu de l'option ne peut pas être vide"
            });
        }

        const optionId = await quizService.addOption(
            parseInt(id),
            contenuStr,
            est_correcte || false
        );

        res.status(201).json({
            success: true,
            message: "Option ajoutée avec succès",
            data: { id: optionId }
        });
    } catch (error) {
        console.error("❌ Erreur addOption:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de l'ajout de l'option"
        });
    }
};

// ============================================================
// SOUMETTRE UNE RÉPONSE
// ============================================================
exports.submitAnswer = async (req, res) => {
    try {
        const { id, questionId } = req.params;
        const utilisateur_id = req.user.id;
        const { sessionId, reponse } = req.body;
        
        if (!sessionId) {
            return res.status(400).json({
                success: false,
                message: "Session ID requis"
            });
        }
        
        const result = await quizService.submitAnswer(
            utilisateur_id,
            parseInt(id),
            parseInt(questionId),
            sessionId,
            reponse
        );
        
        res.json({
            success: true,
            ...result
        });
    } catch (error) {
        console.error("Erreur submitAnswer:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Erreur lors de l'enregistrement de la réponse"
        });
    }
};

// ============================================================
// TERMINER UN QUIZ (calcul du score)
// ============================================================
exports.finishQuiz = async (req, res) => {
    try {
        const { id } = req.params;
        const utilisateur_id = req.user.id;
        const { sessionId } = req.body;
        
        if (!sessionId) {
            return res.status(400).json({
                success: false,
                message: "Session ID requis"
            });
        }
        
        const result = await quizService.finishQuiz(utilisateur_id, parseInt(id), sessionId);
        
        await activityService.createActivity({
            utilisateur_id,
            type_activite: ACTIVITY_TYPES.QUIZ_END,
            entite_concernee: "QUIZ",
            entite_id: parseInt(id),
            valeur_numerique: result.score,
            unite: "pourcentage"
        }).catch(err => console.error("Erreur log:", err));
        
        res.json({
            success: true,
            ...result,
            message: "Quiz terminé !"
        });
    } catch (error) {
        console.error("Erreur finishQuiz:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Erreur lors de la finalisation du quiz"
        });
    }
};


// ============================================================
// RÉCUPÉRER LES RÉPONSES DÉTAILLÉES D'UN QUIZ
// ============================================================
exports.getQuizReponses = async (req, res) => {
    try {
        const { id } = req.params;
        const { sessionId } = req.query;
        const utilisateur_id = req.user.id;
        
        if (!sessionId) {
            return res.status(400).json({
                success: false,
                message: "Session ID requis"
            });
        }
        
        const reponses = await quizService.getQuizReponses(
            utilisateur_id,
            parseInt(id),
            sessionId
        );
        
        res.json({
            success: true,
            reponses
        });
    } catch (error) {
        console.error("Erreur getQuizReponses:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de la récupération des réponses"
        });
    }
};

// ============================================================
// AUTO-ÉVALUATION D'UNE RÉPONSE TEXTE
// ============================================================
exports.autoEvaluate = async (req, res) => {
    try {
        const { id, questionId } = req.params;
        const { sessionId, estCorrecte } = req.body;
        const utilisateur_id = req.user.id;

        const result = await quizService.autoEvaluate(
            utilisateur_id,
            parseInt(id),
            parseInt(questionId),
            sessionId,
            estCorrecte
        );

        res.json({
            success: true,
            message: "Auto-évaluation enregistrée"
        });
    } catch (error) {
        console.error("❌ Erreur autoEvaluate:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Erreur lors de l'auto-évaluation"
        });
    }
};

// ============================================================
// METTRE À JOUR UN QUIZ
// ============================================================
exports.updateQuiz = async (req, res) => {
    try {
        const { id } = req.params;
        const { titre, description } = req.body;
        const utilisateur_id = req.user.id;

        console.log("🔍 updateQuiz - id:", id);
        console.log("🔍 updateQuiz - titre:", titre);

        // Validation de base
        if (!titre && !description) {
            return res.status(400).json({
                success: false,
                message: "Au moins un champ (titre ou description) doit être fourni"
            });
        }

        // Appeler le service
        const updatedQuiz = await quizService.update(id, titre, description, utilisateur_id);

        // Vérifier si le quiz existe
        if (!updatedQuiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz non trouvé ou non autorisé"
            });
        }

        // Retourner les données mises à jour
        res.json({
            success: true,
            message: "Quiz mis à jour avec succès",
            data: updatedQuiz
        });

    } catch (error) {
        console.error("❌ Erreur updateQuiz:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de la mise à jour du quiz"
        });
    }
};

// ============================================================
// SUPPRIMER UNE QUESTION
// ============================================================
exports.deleteQuestion = async (req, res) => {
    try {
        const { id } = req.params;
        const utilisateur_id = req.user.id;

        // Vérifier que l'ID est valide
        if (!id || isNaN(parseInt(id))) {
            return res.status(400).json({
                success: false,
                message: "ID de question invalide"
            });
        }

        // Vérifier que la question appartient à l'utilisateur
        const [check] = await db.query(
            `SELECT q.id FROM questions q
             INNER JOIN quiz qz ON q.quiz_id = qz.id
             INNER JOIN sujets s ON qz.sujet_id = s.id
             WHERE q.id = ? AND s.utilisateur_id = ?`,
            [id, utilisateur_id]
        );

        if (check.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Question non trouvée ou non autorisée"
            });
        }

        await db.query(
            `DELETE FROM questions WHERE id = ?`,
            [id]
        );

        res.json({
            success: true,
            message: "Question supprimée avec succès"
        });

    } catch (error) {
        console.error("Erreur deleteQuestion:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de la suppression de la question"
        });
    }
};

// ============================================================
// METTRE À JOUR LES QUESTIONS D'UN QUIZ
// ============================================================
exports.updateQuizQuestions = async (req, res) => {
    try {
        const { id } = req.params;
        const { questions } = req.body;
        const utilisateur_id = req.user.id;

        console.log("🔍 updateQuizQuestions - id:", id);
        console.log("🔍 Nombre de questions:", questions?.length || 0);

        if (!questions || !Array.isArray(questions)) {
            return res.status(400).json({
                success: false,
                message: "Le tableau de questions est requis"
            });
        }

        await quizService.updateQuestions(
            parseInt(id),
            questions,
            utilisateur_id
        );

        res.json({
            success: true,
            message: "Questions mises à jour avec succès"
        });

    } catch (error) {
        console.error("Erreur updateQuizQuestions:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Erreur lors de la mise à jour des questions"
        });
    }
};

// ============================================================
// SUPPRIMER UN QUIZ
// ============================================================
exports.deleteQuiz = async (req, res) => {
    try {
        const { id } = req.params;
        const utilisateur_id = req.user.id;
        
        const deleted = await quizService.delete(parseInt(id), utilisateur_id);
        
        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Quiz non trouvé"
            });
        }
        
        res.json({
            success: true,
            message: "Quiz supprimé avec succès"
        });
    } catch (error) {
        console.error("Erreur deleteQuiz:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de la suppression du quiz"
        });
    }
};

