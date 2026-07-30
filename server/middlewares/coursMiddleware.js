const db = require("../config/db");

// VÉRIFIER QUE LE SUJET EXISTE ET APPARTIENT À L'UTILISATEUR

const sujetOwnership = async (req, res, next) => {
    try {
        // Récupérer l'ID du sujet depuis le body de la requête
        const { sujet_id } = req.body;
        const utilisateur_id = req.user.id; // L'utilisateur vient du token JWT

        // Vérification que le sujet_id est présent
        if (!sujet_id) {
            return res.status(400).json({
                success: false,
                message: "Le sujet est requis"
            });
        }

        // Requête SQL : vérifier que le sujet existe ET appartient à l'utilisateur
        const [sujet] = await db.query(
            `SELECT id FROM sujets WHERE id = ? AND utilisateur_id = ?`,
            [parseInt(sujet_id), utilisateur_id]
        );

        if (sujet.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Sujet non trouvé"
            });
        }

        next();

    } catch (error) {
        // En cas d'erreur technique (problème de base de données, etc.)
        console.error(" Erreur sujetExistsForCours:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de la vérification du sujet"
        });
    }
};

// VÉRIFIER QUE LE COURS EXISTE ET APPARTIENT À L'UTILISATEUR

const coursExists = async (req, res, next) => {
    try {
        // Récupérer l'ID du cours depuis l'URL
        const { id } = req.params;
        const utilisateur_id = req.user.id;

        // Vérification que l'ID est valide
        if (!id || isNaN(parseInt(id))) {
            return res.status(400).json({
                success: false,
                message: "L'identifiant du cours est invalide"
            });
        }

        // Requête SQL : récupérer le cours en vérifiant l'accès via le sujet
        const [cours] = await db.query(
            `SELECT c.*, s.utilisateur_id
             FROM cours c
             INNER JOIN sujets s ON c.sujet_id = s.id
             WHERE c.id = ? AND s.utilisateur_id = ?`,
            [parseInt(id), utilisateur_id]
        );

        // Si le cours n'existe pas ou n'appartient pas à l'utilisateur
        if (cours.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Cours non trouvé"
            });
        }

        // Stocker le cours dans req pour l'utiliser dans le contrôleur
        req.cours = cours[0];
        next();

    } catch (error) {
        console.error("Erreur coursExists:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de la vérification du cours"
        });
    }
};

// Export des middlewares
module.exports = {
    sujetOwnership,
    coursExists
};