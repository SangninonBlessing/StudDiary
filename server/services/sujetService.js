const db = require("../config/db");

const sujetService = {
    // Créer un sujet
    create: async (utilisateur_id, titre, description) => {
        if (!titre || !titre.trim()) {
            const error = new Error("Le titre est requis");
            error.statusCode = 400;
            throw error;
        }

        // Empêcher la création d'un autre sujet nommé "Journal"
        if (titre.trim().toLowerCase() === 'journal') {
            const error = new Error("Le sujet 'Journal' existe déjà et est protégé");
            error.statusCode = 403;
            throw error;
        }

        const [result] = await db.query(
            `INSERT INTO sujets (
                utilisateur_id,
                titre,
                description,
                date_creation
            )
            VALUES (?, ?, ?, NOW())`,
            [utilisateur_id, titre.trim(), description || null]
        );
        return result.insertId;
    },

    // Récupérer tous les sujets d'un utilisateur
    getAllByUser: async (utilisateur_id) => {
        const [sujets] = await db.query(
            `SELECT s.*, COUNT(n.id) as nombre_notes
             FROM sujets s
             LEFT JOIN notes n ON s.id = n.sujet_id
             WHERE s.utilisateur_id = ?
             GROUP BY s.id
             ORDER BY s.est_protege DESC, s.date_creation DESC`,
            [utilisateur_id]
        );
        return sujets;
    },

    // Récupérer un sujet spécifique
    getById: async (id, utilisateur_id) => {
        const [sujets] = await db.query(
            `SELECT s.*, COUNT(n.id) as nombre_notes
             FROM sujets s
             LEFT JOIN notes n ON s.id = n.sujet_id
             WHERE s.id = ? AND s.utilisateur_id = ?
             GROUP BY s.id`,
            [id, utilisateur_id]
        );
        
        if (sujets.length === 0) {
            const error = new Error("Sujet non trouvé");
            error.statusCode = 404;
            throw error;
        }
        
        return sujets[0];
    },

    // Mettre à jour un sujet
    update: async (id, utilisateur_id, titre, description) => {
        // Vérifier l'existence et si protégé
        const [sujet] = await db.query(
            `SELECT id, est_protege FROM sujets WHERE id = ? AND utilisateur_id = ?`,
            [id, utilisateur_id]
        );
        
        if (sujet.length === 0) {
            const error = new Error("Sujet non trouvé");
            error.statusCode = 404;
            throw error;
        }

        // Empêcher la modification du sujet protégé (Journal)
        if (sujet[0].est_protege === 1) {
            const error = new Error("Ce sujet est protégé et ne peut pas être modifié");
            error.statusCode = 403;
            throw error;
        }

        const updates = [];
        const params = [];

        if (titre !== undefined) {
            if (!titre.trim()) {
                const error = new Error("Le titre ne peut pas être vide");
                error.statusCode = 400;
                throw error;
            }
            updates.push("titre = ?");
            params.push(titre.trim());
        }

        if (description !== undefined) {
            updates.push("description = ?");
            params.push(description || null);
        }

        if (updates.length === 0) {
            const error = new Error("Aucune donnée à mettre à jour");
            error.statusCode = 400;
            throw error;
        }

        params.push(id, utilisateur_id);
        
        await db.query(
            `UPDATE sujets SET ${updates.join(", ")} WHERE id = ? AND utilisateur_id = ?`,
            params
        );

        return sujetService.getById(id, utilisateur_id);
    },

    // Supprimer un sujet
    delete: async (id, utilisateur_id) => {
        // Vérifier si protégé
        const [sujet] = await db.query(
            `SELECT est_protege FROM sujets WHERE id = ? AND utilisateur_id = ?`,
            [id, utilisateur_id]
        );
        
        if (sujet.length === 0) {
            const error = new Error("Sujet non trouvé");
            error.statusCode = 404;
            throw error;
        }

        // Empêcher la suppression du sujet protégé (Journal)
        if (sujet[0].est_protege === 1) {
            const error = new Error("Ce sujet est protégé et ne peut pas être supprimé");
            error.statusCode = 403;
            throw error;
        }
        
        const [result] = await db.query(
            `DELETE FROM sujets WHERE id = ? AND utilisateur_id = ?`,
            [id, utilisateur_id]
        );
        
        return { message: "Sujet supprimé avec succès" };
    },

    // Rechercher des sujets
    search: async (utilisateur_id, mot_cle) => {
        if (!mot_cle?.trim()) {
            return [];
        }
        
        const [sujets] = await db.query(
            `SELECT s.*, COUNT(n.id) as nombre_notes
             FROM sujets s
             LEFT JOIN notes n ON s.id = n.sujet_id
             WHERE s.utilisateur_id = ?
             AND (s.titre LIKE ? OR s.description LIKE ?)
             GROUP BY s.id
             ORDER BY s.date_creation DESC`,
            [utilisateur_id, `%${mot_cle}%`, `%${mot_cle}%`]
        );
        
        return sujets;
    },

    // Récupérer le sujet Journal d'étude de l'utilisateur
    getJournal: async (utilisateur_id) => {
        console.log("🔍 Recherche du journal pour l'utilisateur:", utilisateur_id);
        
        const [journal] = await db.query(
            `SELECT id FROM sujets 
            WHERE utilisateur_id = ? AND titre = '📔 Journal d''étude'`,
            [utilisateur_id]
        );
        
        console.log("🔍 Résultat:", journal);
        return journal[0] || null;
    }
};

module.exports = sujetService;