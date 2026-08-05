const db = require("../config/db");
const { v4: uuidv4 } = require('uuid');

const quizService = {
    // ============================================================
    // CRÉER UN QUIZ (sans utilisateur_id - lié uniquement au sujet)
    // ============================================================
    create: async (sujet_id, titre, description) => {
        const [result] = await db.query(
            `INSERT INTO quiz (sujet_id, titre, description, date_creation)
             VALUES (?, ?, ?, NOW())`,
            [sujet_id, titre, description || null]
        );
        return result.insertId;
    },

    // ============================================================
    // RÉCUPÉRER TOUS LES QUIZ D'UN UTILISATEUR (via la table sujets)
    // ============================================================
    getAllByUser: async (utilisateur_id) => {
        const [quiz] = await db.query(
            `SELECT q.*, s.titre as sujet_titre,
                    (SELECT COUNT(*) FROM questions WHERE quiz_id = q.id) as nombre_questions
             FROM quiz q
             INNER JOIN sujets s ON q.sujet_id = s.id
             WHERE s.utilisateur_id = ?
             ORDER BY q.date_creation DESC`,
            [utilisateur_id]
        );
        return quiz;
    },

    // ============================================================
    // RÉCUPÉRER LES QUIZ D'UN SUJET (sans utilisateur_id)
    // ============================================================
    getBySujet: async (sujet_id, page = 1, limit = 10) => {
        try {
            const response = await api.get(`/quiz/sujet/${sujet_id}`, {
                params: { page, limit }
            });

            return response.data;
        } catch (error) {
            console.error('Erreur getBySujet:', error);
            return {
                success: false,
                quiz: [],
                total: 0,
                message: error.message || "Erreur lors du chargement des quiz"
            };
        }
    },

    // ============================================================
    // RECHERCHER DES QUIZ 
    // ============================================================
    search: async (utilisateur_id, mot_cle, page = 1, limit = 10) => {
        if (!mot_cle?.trim()) {
            const error = new Error("Le mot-clé de recherche est requis");
            error.statusCode = 400;
            throw error;
        }

        const pageNum = parseInt(page) || 1;
        const limitNum = parseInt(limit) || 10;
        const offset = (pageNum - 1) * limitNum;
        const terme = `%${mot_cle.trim()}%`;

        // Compter le total
        const [[{ total }]] = await db.query(
            `SELECT COUNT(*) AS total
            FROM quiz q
            INNER JOIN sujets s ON q.sujet_id = s.id
            WHERE s.utilisateur_id = ?
            AND (q.titre LIKE ? OR q.description LIKE ?)`,
            [utilisateur_id, terme, terme]
        );

        // Récupérer les quiz
        const [quiz] = await db.query(
            `SELECT
                q.id,
                q.sujet_id,
                q.titre,
                q.description,
                q.date_creation,
                s.titre AS sujet_titre,
                COUNT(DISTINCT qst.id) AS nombre_questions
            FROM quiz q
            INNER JOIN sujets s ON q.sujet_id = s.id
            LEFT JOIN questions qst ON qst.quiz_id = q.id
            WHERE s.utilisateur_id = ?
            AND (q.titre LIKE ? OR q.description LIKE ?)
            GROUP BY q.id
            ORDER BY q.date_creation DESC
            LIMIT ? OFFSET ?`,
            [utilisateur_id, terme, terme, limitNum, offset]
        );

        return {
            quiz,
            total,
            page: pageNum,
            totalPages: Math.ceil(total / limitNum)
        };
    },

    // ============================================================
    // RÉCUPÉRER UN QUIZ AVEC SES QUESTIONS (vérifie l'accès via le sujet)
    // ============================================================
    getById: async (id, utilisateur_id) => {
        const [quiz] = await db.query(
            `SELECT 
            q.*, 
            s.titre as sujet_titre
            FROM quiz q
            INNER JOIN sujets s 
                ON q.sujet_id = s.id
            WHERE q.id = ? 
            AND s.utilisateur_id = ?`,
            [id, utilisateur_id]
        );
        
        if (quiz.length === 0) return null;
        
        // Récupérer les questions
        const [questions] = await db.query(
            `SELECT *
            FROM questions
            WHERE quiz_id = ?
            ORDER BY id`,
            [id]
        );
        
        // Récupérer les options pour CHAQUE question (QCM + VraiFaux)
        for (let question of questions) {
            const [options] = await db.query(
                `SELECT 
                    id,
                    question_id,
                    contenu,
                    est_correcte
                FROM options_qcm
                WHERE question_id = ?
                ORDER BY id`,
                [question.id]
            );

            // Normaliser pour React
            question.options = options.map(option => ({
                ...option,
                est_correcte: option.est_correcte === 1
            }));
        }
        
        quiz[0].questions = questions;

        return quiz[0];
    },

    // ============================================================
    // AJOUTER UNE QUESTION
    // ============================================================
    addQuestion: async (quiz_id, type, contenu, points = 1) => {
    
        // Vérifier que la table existe
        const [check] = await db.query(`SHOW TABLES LIKE 'questions'`);
        
        // Vérifier la structure
        const [columns] = await db.query(`DESCRIBE questions`);
        
        const [result] = await db.query(
            `INSERT INTO questions (quiz_id, type, contenu, points)
            VALUES (?, ?, ?, ?)`,
            [quiz_id, type, contenu, points]
        );
        
        return result.insertId;
    },

    // ============================================================
    // AJOUTER UNE OPTION QCM
    // ============================================================
    addOption: async (question_id, contenu, est_correcte = false) => {
        if (!contenu || !contenu.trim()) {
            throw new Error("Le contenu de l'option est requis");
        }
        const [result] = await db.query(
            `INSERT INTO options_qcm (question_id, contenu, est_correcte)
             VALUES (?, ?, ?)`,
            [question_id, contenu, est_correcte]
        );
        return result.insertId;
    },

    // ============================================================
    // DÉMARRER UN QUIZ (session temporaire)
    // ============================================================
    startQuiz: async (utilisateur_id, quiz_id) => {
        const sessionId = uuidv4();
        
        // Vérifier que le quiz appartient à l'utilisateur via le sujet
        const [quiz] = await db.query(
            `SELECT q.id FROM quiz q
             INNER JOIN sujets s ON q.sujet_id = s.id
             WHERE q.id = ? AND s.utilisateur_id = ?`,
            [quiz_id, utilisateur_id]
        );
        
        if (quiz.length === 0) {
            throw new Error("Quiz non trouvé");
        }
        
        return sessionId;
    },

    // ============================================================
    // SOUMETTRE UNE RÉPONSE
    // ============================================================
    submitAnswer: async (utilisateur_id, quiz_id, question_id, session_temp_id, reponse) => {
        // Récupérer la question
        const [question] = await db.query(
            `SELECT * FROM questions WHERE id = ? AND quiz_id = ?`,
            [question_id, quiz_id]
        );
        
        if (question.length === 0) {
            throw new Error("Question non trouvée");
        }
        
        let est_correcte = false;
        let option_choisie_id = null;
        let valeur_saisie = null;
        
        // QCM
        if (question[0].type === 'QCM') {
            option_choisie_id = parseInt(reponse);
            const [option] = await db.query(
                `SELECT est_correcte FROM options_qcm WHERE id = ? AND question_id = ?`,
                [option_choisie_id, question_id]
            );
            est_correcte = option.length > 0 && option[0].est_correcte === 1;
            console.log("QCM - est_correcte:", est_correcte);
        } 
        // VraiFaux
        else if (question[0].type === 'VraiFaux') {
            option_choisie_id = parseInt(reponse);
            const [option] = await db.query(
                `SELECT est_correcte FROM options_qcm WHERE id = ? AND question_id = ?`,
                [option_choisie_id, question_id]
            );
            est_correcte = option.length > 0 && option[0].est_correcte === 1;
            console.log("VraiFaux - est_correcte:", est_correcte);
        } 
        // Texte
        else if (question[0].type === 'Texte') {
            valeur_saisie = reponse;
            est_correcte = false; // Pas de correction automatique
            console.log("Texte - valeur_saisie:", valeur_saisie);
        }
        
        // INSERT avec les bonnes colonnes
        await db.query(
            `INSERT INTO reponses_utilisateur 
            (utilisateur_id, quiz_id, question_id, session_temp_id, option_choisie_id, valeur_saisie, est_correcte, date_reponse)
            VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
            [utilisateur_id, quiz_id, question_id, session_temp_id, option_choisie_id, valeur_saisie, est_correcte]
        );
        
        console.log("Réponse enregistrée - est_correcte:", est_correcte);
        
        return { est_correcte };
    },

    // ============================================================
    // TERMINER UN QUIZ (calcul du score)
    // ============================================================
    finishQuiz: async (utilisateur_id, quiz_id, session_temp_id) => {
        // 1. Vérifier si un résultat existe déjà
        const [existing] = await db.query(
            `SELECT id, score, pourcentage, nombre_bonnes_reponses, nombre_questions 
            FROM resultats_quiz 
            WHERE utilisateur_id = ? AND quiz_id = ? AND session_temp_id = ?`,
            [utilisateur_id, quiz_id, session_temp_id]
        );
        
        // 2. Si déjà fini, retourner le résultat existant
        if (existing.length > 0) {
            return {
                totalQuestions: existing[0].nombre_questions || 0,
                bonnesReponses: existing[0].nombre_bonnes_reponses || 0,
                score: existing[0].pourcentage || existing[0].score || 0,
                dejaFini: true
            };
        }

        // 3. Récupérer les réponses
        const [reponses] = await db.query(
            `SELECT est_correcte FROM reponses_utilisateur 
            WHERE session_temp_id = ? AND utilisateur_id = ? AND quiz_id = ?`,
            [session_temp_id, utilisateur_id, quiz_id]
        );
        
        if (reponses.length === 0) {
            throw new Error("Aucune réponse trouvée pour cette session");
        }
        
        // 4. Calculer les résultats
        const totalQuestions = reponses.length;
        const bonnesReponses = reponses.filter(r => r.est_correcte === 1).length;
        const score = Math.round((bonnesReponses / totalQuestions) * 100);
        
        // 5. Insérer les résultats
        // Version avec ON DUPLICATE KEY UPDATE
        await db.query(
            `INSERT INTO resultats_quiz 
            (session_temp_id, utilisateur_id, quiz_id, score, pourcentage, 
            nombre_bonnes_reponses, nombre_questions, temps_total_secondes, date_passage)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
            ON DUPLICATE KEY UPDATE 
                score = VALUES(score),
                pourcentage = VALUES(pourcentage),
                nombre_bonnes_reponses = VALUES(nombre_bonnes_reponses),
                nombre_questions = VALUES(nombre_questions),
                date_passage = NOW()`,
            [session_temp_id, utilisateur_id, quiz_id, score, score, 
            bonnesReponses, totalQuestions, 0]
        );
        
        return {
            totalQuestions,
            bonnesReponses,
            score,
            dejaFini: false
        };
    },

    // ============================================================
    // RÉCUPÉRER LES RÉPONSES DÉTAILLÉES D'UN QUIZ
    // ============================================================
    getQuizReponses: async (utilisateur_id, quiz_id, session_temp_id) => {
        // 1. Récupérer les questions du quiz
        const [questions] = await db.query(
            `SELECT q.*, 
                (SELECT contenu FROM options_qcm WHERE question_id = q.id AND est_correcte = 1 LIMIT 1) as bonne_reponse
            FROM questions q
            WHERE q.quiz_id = ?
            ORDER BY q.id`,
            [quiz_id]
        );
        
        // 2. Récupérer les réponses de l'utilisateur
        const [reponses] = await db.query(
            `SELECT r.*, 
                o.contenu as option_texte
            FROM reponses_utilisateur r
            LEFT JOIN options_qcm o ON r.option_choisie_id = o.id
            WHERE r.utilisateur_id = ? AND r.quiz_id = ? AND r.session_temp_id = ?`,
            [utilisateur_id, quiz_id, session_temp_id]
        );
        
        // 3. Combiner les données
        const result = questions.map(q => {
            const reponse = reponses.find(r => r.question_id === q.id);
            return {
                question_id: q.id,
                contenu: q.contenu,
                type: q.type,
                points: q.points,
                bonne_reponse: q.bonne_reponse || null,
                reponse_utilisateur: reponse ? {
                    option_choisie_id: reponse.option_choisie_id,
                    valeur_saisie: reponse.valeur_saisie,
                    est_correcte: reponse.est_correcte === 1,
                    option_texte: reponse.option_texte
                } : null
            };
        });
        
        return result;
    },

    // ============================================================
    // AUTO-ÉVALUATION D'UNE RÉPONSE TEXTE
    // ============================================================
    autoEvaluate: async (utilisateur_id, quiz_id, question_id, session_temp_id, estCorrecte) => {
        // Vérifier que la réponse existe
        const [existing] = await db.query(
            `SELECT id FROM reponses_utilisateur 
            WHERE utilisateur_id = ? AND quiz_id = ? AND question_id = ? AND session_temp_id = ?`,
            [utilisateur_id, quiz_id, question_id, session_temp_id]
        );

        if (existing.length === 0) {
            throw new Error("Réponse non trouvée");
        }

        await db.query(
            `UPDATE reponses_utilisateur 
            SET est_correcte = ?
            WHERE utilisateur_id = ? AND quiz_id = ? AND question_id = ? AND session_temp_id = ?`,
            [estCorrecte ? 1 : 0, utilisateur_id, quiz_id, question_id, session_temp_id]
        );

        return { success: true };
    },

    // ============================================================
    // METTRE À JOUR UN QUIZ (SERVICE)
    // ============================================================

    // Dans server/services/quizService.js
    update: async (id, titre, description, utilisateur_id) => {
        // 1. Récupérer le quiz avec vérification du propriétaire (via le sujet)
        const [quiz] = await db.query(
            `SELECT q.* 
            FROM quiz q
            INNER JOIN sujets s ON q.sujet_id = s.id
            WHERE q.id = ? AND s.utilisateur_id = ?`,
            [id, utilisateur_id]
        );
        
        // 2. Vérifier si le quiz existe et appartient à l'utilisateur
        if (quiz.length === 0) {
            return null; // Quiz non trouvé ou non autorisé
        }
        
        // 3. Préparer les données mises à jour
        const updatedTitre = titre || quiz[0].titre;
        const updatedDescription = description !== undefined ? description : quiz[0].description;
        
        // 4. Mettre à jour le quiz
        await db.query(
            `UPDATE quiz 
            SET titre = ?, description = ?
            WHERE id = ?`,
            [updatedTitre, updatedDescription, id]
        );
        
        // 5. Retourner les données complètes mises à jour
        return {
            id: quiz[0].id,
            titre: updatedTitre,
            description: updatedDescription,
            sujet_id: quiz[0].sujet_id,
            date_creation: quiz[0].date_creation
        };
    },

    // ============================================================
    // SUPPRIMER UNE QUESTION (pour la modification)
    // ============================================================
    deleteQuestion: async (questionId) => {
        const [result] = await db.query(
            `DELETE FROM questions WHERE id = ?`,
            [questionId]
        );
        return result.affectedRows > 0;
    },

    // ============================================================
    // METTRE À JOUR LES QUESTIONS D'UN QUIZ (remplace toutes les questions)
    // ============================================================
    updateQuestions: async (quiz_id, questions, utilisateur_id) => {

        // 1. Vérifier propriétaire
        const [quiz] = await db.query(
            `SELECT q.id 
            FROM quiz q
            INNER JOIN sujets s ON q.sujet_id = s.id
            WHERE q.id = ? 
            AND s.utilisateur_id = ?`,
            [quiz_id, utilisateur_id]
        );

        if (quiz.length === 0) {
            throw new Error("Quiz non trouvé ou non autorisé");
        }

        // 2. Récupérer les anciennes questions
        const [oldQuestions] = await db.query(
            `SELECT id 
            FROM questions
            WHERE quiz_id = ?`,
            [quiz_id]
        );

        const newQuestionIds = questions
            .filter(q => q.id)
            .map(q => q.id);

        // 3. Supprimer uniquement les questions retirées
        for (const oldQuestion of oldQuestions) {
            if (!newQuestionIds.includes(oldQuestion.id)) {
                // supprimer les options associées
                await db.query(
                    `
                    DELETE FROM options_qcm
                    WHERE question_id = ?
                    `,
                    [oldQuestion.id]
                );
                // supprimer les réponses liées
                await db.query(
                    `
                    DELETE FROM reponses_utilisateur
                    WHERE question_id = ?
                    `,
                    [oldQuestion.id]
                );
                // supprimer la question
                await db.query(
                    `
                    DELETE FROM questions
                    WHERE id = ?
                    `,
                    [oldQuestion.id]
                );
            }
        }

        // 4. Parcourir les nouvelles questions
        for (const question of questions) {
            let questionId = question.id;

            // CAS 1 : QUESTION EXISTANTE
            if (questionId) {
                await db.query(
                    `UPDATE questions
                    SET type = ?,
                        contenu = ?,
                        points = ?
                    WHERE id = ?`,
                    [
                        question.type,
                        question.contenu,
                        question.points || 1,
                        questionId
                    ]
                );
                // supprimer anciennes options
                await db.query(
                    `DELETE FROM options_qcm
                    WHERE question_id = ?`,
                    [questionId]
                );
            } 

            // CAS 2 : NOUVELLE QUESTION
            else {
                const [result] = await db.query(
                    `INSERT INTO questions
                    (
                        quiz_id,
                        type,
                        contenu,
                        points
                    )
                    VALUES (?, ?, ?, ?)`,
                    [
                        quiz_id,
                        question.type,
                        question.contenu,
                        question.points || 1
                    ]
                );
                questionId = result.insertId;
            }
            // RECREER LES OPTIONS
           

            if(
                question.type === "QCM" ||
                question.type === "VraiFaux"
            ){
                for(const option of question.options || []){
                    await db.query(
                        `INSERT INTO options_qcm
                        (
                            question_id,
                            contenu,
                            est_correcte
                        )
                        VALUES (?, ?, ?)`,
                        [
                            questionId,
                            option.contenu,
                            option.est_correcte ? 1 : 0
                        ]
                    );
                }
            }
        }
        return {
            success:true
        };
    },

    // ============================================================
    // SUPPRIMER UN QUIZ (vérifie l'accès via le sujet)
    // ============================================================
    delete: async (id, utilisateur_id) => {
        const [result] = await db.query(
            `DELETE q FROM quiz q
             INNER JOIN sujets s ON q.sujet_id = s.id
             WHERE q.id = ? AND s.utilisateur_id = ?`,
            [id, utilisateur_id]
        );
        return result.affectedRows > 0;
    }

};

module.exports = quizService;