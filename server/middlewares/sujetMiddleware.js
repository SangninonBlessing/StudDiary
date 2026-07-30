const db = require("../config/db");

// VÉRIFIER QUE LE SUJET EXISTE ET APPARTIENT À L'UTILISATEUR

const sujetExists = async (req, res, next) => {
    try {
        const { id } = req.params;
        const utilisateur_id = req.user.id;

        if (!id || isNaN(parseInt(id))) {
            return res.status(400).json({
                success: false,
                message: "L'identifiant du sujet est invalide"
            });
        }

        const [sujet] = await db.query(
            `SELECT s.*, COUNT(n.id) as nombre_notes
             FROM sujets s
             LEFT JOIN notes n ON s.id = n.sujet_id
             WHERE s.id = ? AND s.utilisateur_id = ?
             GROUP BY s.id`,
            [parseInt(id), utilisateur_id]
        );

        if (sujet.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Sujet non trouvé"
            });
        }

        // On stocke le sujet dans req pour l'utiliser dans le contrôleur
        req.sujet = sujet[0];
        next();

    } catch (error) {
        console.error("Erreur sujetExists:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de la vérification du sujet"
        });
    }
};

module.exports = {
    sujetExists
};