const db = require("../config/db");

const objectifService = {
    // Récupérer tous les objectifs d'un utilisateur
    getAllByUser: async (utilisateur_id) => {
        const [goals] = await db.query(
            `SELECT * FROM objectifs 
             WHERE utilisateur_id = ? 
             ORDER BY date_fin ASC, niveau_priorite ASC`,
            [utilisateur_id]
        );
        return goals;
    },

    // Récupérer l'objectif du jour (priorité + échéance)
    getGoalOfTheDay: async (utilisateur_id) => {
        const [goals] = await db.query(
            `SELECT * FROM objectifs 
             WHERE utilisateur_id = ? 
               AND statut = 'en_cours'
             ORDER BY 
                niveau_priorite ASC, 
                date_fin ASC 
             LIMIT 1`,
            [utilisateur_id]
        );
        return goals[0] || null;
    },

    // Récupérer les statistiques des objectifs
    getStats: async (utilisateur_id) => {
        const [[stats]] = await db.query(
            `SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN statut = 'termine' THEN 1 ELSE 0 END) as termines,
                SUM(CASE WHEN statut = 'en_cours' THEN 1 ELSE 0 END) as en_cours,
                AVG(progression) as progression_moyenne
             FROM objectifs 
             WHERE utilisateur_id = ?`,
            [utilisateur_id]
        );
        return {
            total: stats.total || 0,
            termines: stats.termines || 0,
            en_cours: stats.en_cours || 0,
            progression_moyenne: Math.round(stats.progression_moyenne || 0)
        };
    },

    // Créer un objectif
    create: async (utilisateur_id, titre, description, niveau_priorite, date_fin) => {
        const [result] = await db.query(
            `INSERT INTO objectifs 
             (utilisateur_id, titre, description, niveau_priorite, date_debut, date_fin, statut, progression) 
             VALUES (?, ?, ?, ?, CURDATE(), ?, 'en_cours', 0)`,
            [utilisateur_id, titre, description, niveau_priorite || 2, date_fin]
        );
        return result.insertId;
    },

    // Mettre à jour la progression
    updateProgression: async (id, utilisateur_id, progression) => {
        if (progression >= 100) {
            // Si 100%, marquer comme terminé
            return objectifService.complete(id, utilisateur_id);
        }
        const [result] = await db.query(
            `UPDATE objectifs 
             SET progression = ? 
             WHERE id = ? AND utilisateur_id = ?`,
            [progression, id, utilisateur_id]
        );
        return result.affectedRows > 0;
    },

    // Marquer comme terminé
    complete: async (id, utilisateur_id) => {
        const [result] = await db.query(
            `UPDATE objectifs 
             SET statut = 'TERMINE', 
                 progression = 100, 
                 date_completion = CURDATE() 
             WHERE id = ? AND utilisateur_id = ?`,
            [id, utilisateur_id]
        );
        return result.affectedRows > 0;
    },

    // Supprimer un objectif
    delete: async (id, utilisateur_id) => {
        const [result] = await db.query(
            `DELETE FROM objectifs 
             WHERE id = ? AND utilisateur_id = ?`,
            [id, utilisateur_id]
        );
        return result.affectedRows > 0;
    },

    // Modifier un objectif
    update: async (id, utilisateur_id, titre, description, niveau_priorite, date_fin) => {
        const updates = [];
        const params = [];
        
        if (titre !== undefined) {
            updates.push("titre = ?");
            params.push(titre);
        }
        if (description !== undefined) {
            updates.push("description = ?");
            params.push(description);
        }
        if (niveau_priorite !== undefined) {
            updates.push("niveau_priorite = ?");
            params.push(niveau_priorite);
        }
        if (date_fin !== undefined) {
            updates.push("date_fin = ?");
            params.push(date_fin);
        }
        
        if (updates.length === 0) return false;
        
        params.push(id, utilisateur_id);
        const [result] = await db.query(
            `UPDATE objectifs SET ${updates.join(", ")} WHERE id = ? AND utilisateur_id = ?`,
            params
        );
        return result.affectedRows > 0;
    }
};

module.exports = objectifService;