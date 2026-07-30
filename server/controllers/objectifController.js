const objectifService = require("../services/objectifService");
const activityService = require("../services/activityService");
const ACTIVITY_TYPES = require("../constants/activityTypes");

// Récupérer tous les objectifs
exports.getGoals = async (req, res) => {
    try {
        const utilisateur_id = req.user.id;
        const goals = await objectifService.getAllByUser(utilisateur_id);
        const stats = await objectifService.getStats(utilisateur_id);
        
        res.json({
            success: true,
            goals,
            stats
        });
    } catch (error) {
        console.error("Erreur getGoals:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de la récupération des objectifs"
        });
    }
};

// Récupérer l'objectif du jour
exports.getGoalOfTheDay = async (req, res) => {
    try {
        const utilisateur_id = req.user.id;
        const goal = await objectifService.getGoalOfTheDay(utilisateur_id);
        
        res.json({
            success: true,
            goal
        });
    } catch (error) {
        console.error("❌ Erreur getGoalOfTheDay:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de la récupération de l'objectif"
        });
    }
};

// Créer un objectif
exports.createGoal = async (req, res) => {
    try {
        const utilisateur_id = req.user.id;
        const { titre, description, niveau_priorite, date_fin } = req.body;
        
        if (!titre || !titre.trim()) {
            return res.status(400).json({
                success: false,
                message: "Le titre est requis"
            });
        }

        const priorite = parseInt(niveau_priorite, 10) || 2;
        console.log("📤 priorite enregistrée:", priorite);
        const goalId = await objectifService.create(
            utilisateur_id,
            titre.trim(),
            description || null,
            priorite,
            date_fin || null
        );

        await activityService.createActivity({
            utilisateur_id,
            type_activite: "OBJECTIF_CREATION",
            entite_concernee: "OBJECTIF",
            entite_id: goalId
        }).catch(err => console.error("Erreur log:", err));

        res.status(201).json({
            success: true,
            message: "Objectif créé avec succès",
            data: { id: goalId }
        });
    } catch (error) {
        console.error("Erreur createGoal:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de la création"
        });
    }
};

// Mettre à jour la progression
exports.updateGoalProgression = async (req, res) => {
    try {
        const { id } = req.params;
        const utilisateur_id = req.user.id;
        const { progression } = req.body;
        
        if (progression === undefined || progression < 0 || progression > 100) {
            return res.status(400).json({
                success: false,
                message: "La progression doit être entre 0 et 100"
            });
        }

        const updated = await objectifService.updateProgression(
            parseInt(id),
            utilisateur_id,
            parseInt(progression)
        );

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: "Objectif non trouvé"
            });
        }

        res.json({
            success: true,
            message: progression >= 100 ? "Objectif terminé ! 🎉" : "Progression mise à jour"
        });
    } catch (error) {
        console.error("Erreur updateGoalProgression:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de la mise à jour"
        });
    }
};

// Marquer comme terminé
exports.completeGoal = async (req, res) => {
    try {
        const { id } = req.params;
        const utilisateur_id = req.user.id;
        
        const updated = await objectifService.complete(parseInt(id), utilisateur_id);

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: "Objectif non trouvé"
            });
        }

        await activityService.createActivity({
            utilisateur_id,
            type_activite: "OBJECTIF_TERMINE",
            entite_concernee: "OBJECTIF",
            entite_id: parseInt(id)
        }).catch(err => console.error("Erreur log:", err));

        res.json({
            success: true,
            message: "Objectif terminé !"
        });
    } catch (error) {
        console.error("Erreur completeGoal:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de la validation"
        });
    }
};

// Modifier un objectif
exports.updateGoal = async (req, res) => {
    try {
        const { id } = req.params;
        const utilisateur_id = req.user.id;
        const { titre, description, niveau_priorite, date_fin } = req.body;
        
        const updated = await objectifService.update(
            parseInt(id),
            utilisateur_id,
            titre,
            description,
            niveau_priorite,
            date_fin
        );

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: "Objectif non trouvé"
            });
        }

        res.json({
            success: true,
            message: "Objectif mis à jour"
        });
    } catch (error) {
        console.error("❌ Erreur updateGoal:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de la mise à jour"
        });
    }
};

// Supprimer un objectif
exports.deleteGoal = async (req, res) => {
    try {
        const { id } = req.params;
        const utilisateur_id = req.user.id;
        
        const deleted = await objectifService.delete(parseInt(id), utilisateur_id);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Objectif non trouvé"
            });
        }

        res.json({
            success: true,
            message: "Objectif supprimé"
        });
    } catch (error) {
        console.error("Erreur deleteGoal:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de la suppression"
        });
    }
};