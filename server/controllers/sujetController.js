const sujetService = require("../services/sujetService");
const activityService = require("../services/activityService");
const ACTIVITY_TYPES = require("../constants/activityTypes");

// CRÉER UN SUJET
exports.createSujet = async (req, res) => {
    try {
        const utilisateur_id = req.user.id;
        const { titre, description } = req.body;

        const sujetId = await sujetService.create(utilisateur_id, titre, description);

        await activityService.createActivity({
            utilisateur_id,
            type_activite: ACTIVITY_TYPES.SUBJECT_CREATE,
            entite_concernee: "SUJET",
            entite_id: sujetId
        }).catch(err => console.error("Erreur log:", err));

        res.status(201).json({
            success: true,
            message: "Sujet créé avec succès",
            data: { id: sujetId }
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        res.status(statusCode).json({
            success: false,
            message: error.message || "Erreur lors de la création"
        });
    }
};

// RÉCUPÉRER TOUS LES SUJETS
exports.getSujets = async (req, res) => {
    try {
        const utilisateur_id = req.user.id;
        const sujets = await sujetService.getAllByUser(utilisateur_id);
        
        res.json({
            success: true,
            sujets
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Erreur lors de la récupération des sujets"
        });
    }
};

// RÉCUPÉRER UN SUJET SPÉCIFIQUE (utilise req.sujet du middleware)
exports.getSujetById = async (req, res) => {
    try {
        // Le sujet est déjà dans req.sujet (chargé par sujetExists)
        res.json({
            success: true,
            sujet: req.sujet
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Erreur lors de la récupération"
        });
    }
};

// METTRE À JOUR UN SUJET
exports.updateSujet = async (req, res) => {
    try {
        const { id } = req.params;
        const utilisateur_id = req.user.id;
        const { titre, description } = req.body;

        // La vérification d'existence est déjà faite par sujetExists
        // La vérification de protection est dans le service
        const sujet = await sujetService.update(
            parseInt(id), 
            utilisateur_id, 
            titre, 
            description
        );

        await activityService.createActivity({
            utilisateur_id,
            type_activite: ACTIVITY_TYPES.SUBJECT_UPDATE,
            entite_concernee: "SUJET",
            entite_id: parseInt(id)
        }).catch(err => console.error("Erreur log:", err));

        res.json({
            success: true,
            message: "Sujet mis à jour",
            sujet
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        res.status(statusCode).json({
            success: false,
            message: error.message || "Erreur lors de la mise à jour"
        });
    }
};

// SUPPRIMER UN SUJET
exports.deleteSujet = async (req, res) => {
    try {
        const { id } = req.params;
        const utilisateur_id = req.user.id;

        // La vérification d'existence et de protection est dans le service
        await sujetService.delete(parseInt(id), utilisateur_id);

        await activityService.createActivity({
            utilisateur_id,
            type_activite: ACTIVITY_TYPES.SUBJECT_DELETE,
            entite_concernee: "SUJET",
            entite_id: parseInt(id)
        }).catch(err => console.error("Erreur log:", err));

        res.json({
            success: true,
            message: "Sujet supprimé avec succès"
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        res.status(statusCode).json({
            success: false,
            message: error.message || "Erreur lors de la suppression"
        });
    }
};

// RECHERCHER DES SUJETS
exports.searchSujets = async (req, res) => {
    try {
        const utilisateur_id = req.user.id;
        const { q } = req.query;

        if (!q) {
            return res.status(400).json({
                success: false,
                message: "Le terme de recherche est requis"
            });
        }

        const sujets = await sujetService.search(utilisateur_id, q);

        res.json({
            success: true,
            sujets
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Erreur lors de la recherche"
        });
    }
};

// Récupérer le Journal de l'utilisateur
exports.getJournal = async (req, res) => {
    try {
        const utilisateur_id = req.user.id;
        
        const [journal] = await db.query(
            `SELECT id FROM sujets 
             WHERE utilisateur_id = ? AND titre = '📔 Journal d''étude'`,
            [utilisateur_id]
        );
        
        if (journal.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Journal non trouvé"
            });
        }
        
        res.json({
            success: true,
            journalId: journal[0].id
        });
    } catch (error) {
        console.error("Erreur getJournal:", error);
        res.status(500).json({
            success: false,
            message: "Erreur serveur"
        });
    }
};