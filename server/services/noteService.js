
const db = require("../config/db");

const noteService = {
    // Créer une note
    create: async (utilisateur_id, sujet_id, titre, contenu) => {
        const [sujet] = await db.query(
            `SELECT id
             FROM sujets
             WHERE id = ? AND utilisateur_id = ?`,
            [sujet_id, utilisateur_id]
        );

        if (sujet.length === 0) {
            const error = new Error("Sujet introuvable");
            error.statusCode = 404;
            throw error;
        }

        const [result] = await db.query(
            `INSERT INTO notes (
                sujet_id,
                titre,
                contenu,
                date_creation,
                date_modification
            )
            VALUES (?, ?, ?, NOW(), NOW())`,
            [sujet_id, titre, contenu]
        );

        return result.insertId;
    },

    // Récupérer toutes les notes d'un utilisateur (avec pagination)
    getAllByUser: async (
        utilisateur_id,
        limit = 20,
        offset = 0
    ) => {
        const [notes] = await db.query(
            `SELECT
                n.id,
                n.sujet_id,
                n.titre,
                n.contenu,
                n.est_favori,
                n.date_creation,
                n.date_modification,
                s.titre AS sujet_titre
             FROM notes n
             INNER JOIN sujets s
                ON n.sujet_id = s.id
             WHERE s.utilisateur_id = ?
             ORDER BY n.date_modification DESC
             LIMIT ? OFFSET ?`,
            [utilisateur_id, limit, offset]
        );

        const [[{ total }]] = await db.query(
            `SELECT COUNT(*) AS total
            FROM notes n
            INNER JOIN sujets s
                ON n.sujet_id = s.id
            WHERE s.utilisateur_id = ?`,
            [utilisateur_id]
        );

        return {
            notes,
            total
        };
        
    },

    // Récupérer les notes d'un sujet spécifique
    getBySujet: async (
        sujet_id,
        utilisateur_id,
        limit = 20,
        offset = 0
    ) => {

        const [sujet] = await db.query(
            `SELECT id
            FROM sujets
            WHERE id = ?
            AND utilisateur_id = ?`,
            [sujet_id, utilisateur_id]
        );

        if (sujet.length === 0) {
            const error = new Error("Sujet introuvable");
            error.statusCode = 404;
            throw error;
        }

        const [notes] = await db.query(
            `SELECT
                n.id,
                n.sujet_id,
                n.titre,
                n.contenu,
                n.est_favori,
                n.date_creation,
                n.date_modification,
                s.titre AS sujet_titre
            FROM notes n
            INNER JOIN sujets s
                ON n.sujet_id = s.id
            WHERE n.sujet_id = ?
            ORDER BY n.date_modification DESC
            LIMIT ? OFFSET ?`,
            [sujet_id, limit, offset]
        );

        const [[{ total }]] = await db.query(
            `SELECT COUNT(*) AS total
            FROM notes
            WHERE sujet_id = ?`,
            [sujet_id]
        );

        return {
            notes,
            total
        };
    },

    // Récupérer une note spécifique
    getById: async (id, utilisateur_id) => {
        const [notes] = await db.query(
            `SELECT
                n.id,
                n.sujet_id,
                n.titre,
                n.contenu,
                n.est_favori,
                n.date_creation,
                n.date_modification,
                s.titre AS sujet_titre
             FROM notes n
             INNER JOIN sujets s
                ON n.sujet_id = s.id
             WHERE n.id = ?
             AND s.utilisateur_id = ?`,
            [id, utilisateur_id]
        );

        if (notes.length === 0) {
            const error = new Error("Note introuvable");
            error.statusCode = 404;
            throw error;
        }

        return notes[0];
    },

    // Mettre à jour une note
    update: async (
        id,
        utilisateur_id,
        titre,
        contenu,
        sujet_id
    ) => {

        const [note] = await db.query(
            `SELECT n.id
            FROM notes n
            INNER JOIN sujets s
                ON n.sujet_id = s.id
            WHERE n.id = ?
            AND s.utilisateur_id = ?`,
            [id, utilisateur_id]
        );

        if (note.length === 0) {
            const error = new Error("Note introuvable");
            error.statusCode = 404;
            throw error;
        }

        if (
            titre === undefined &&
            contenu === undefined &&
            sujet_id === undefined
        ) {
            const error = new Error("Aucune donnée à mettre à jour");
            error.statusCode = 400;
            throw error;
        }

        if (sujet_id !== undefined) {

            const [sujet] = await db.query(
                `SELECT id
                FROM sujets
                WHERE id = ?
                AND utilisateur_id = ?`,
                [sujet_id, utilisateur_id]
            );

            if (sujet.length === 0) {
                const error = new Error(
                    "Sujet introuvable"
                );
                error.statusCode = 404;
                throw error;
            }

        }

        const updates = [];
        const params = [];

        if (titre !== undefined) {
            updates.push("titre = ?");
            params.push(titre);
        }

        if (contenu !== undefined) {
            updates.push("contenu = ?");
            params.push(contenu);
        }

        if (sujet_id !== undefined) {
            updates.push("sujet_id = ?");
            params.push(sujet_id);
        }

        updates.push("date_modification = NOW()");

        params.push(id);

        await db.query(
            `UPDATE notes
            SET ${updates.join(", ")}
            WHERE id = ?`,
            params
        );

        return noteService.getById(
            id,
            utilisateur_id
        );
    },

    // Supprimer une note 
    // Une suppression logique avec restauration pourra être envisagée dans une version future
    delete: async (id, utilisateur_id) => {

        const [note] = await db.query(
            `SELECT n.id
            FROM notes n
            INNER JOIN sujets s
                ON n.sujet_id = s.id
            WHERE n.id = ?
            AND s.utilisateur_id = ?`,
            [id, utilisateur_id]
        );

        if (note.length === 0) {

            const error = new Error("Note introuvable");
            error.statusCode = 404;
            throw error;
        }

        await db.query(
            `DELETE FROM notes
            WHERE id = ?`,
            [id]
        );

        return {
            message: "Note supprimée avec succès"
        };
    },

    // Rechercher des notes
    search: async (utilisateur_id, mot_cle, page = 1, limit = 20) => {
        
        if (!mot_cle?.trim()) {
        const error = new Error(
            "Le mot-clé de recherche est requis"
        );
        error.statusCode = 400;
        throw error;
        }

        // ✅ Conversion explicite en nombre
        const pageNum = parseInt(page) || 1;
        const limitNum = parseInt(limit) || 20;
        
        const offset = (pageNum - 1) * limitNum;
        const terme = `%${mot_cle.trim()}%`;

        const [[{ total }]] = await db.query(
            `SELECT COUNT(*) AS total
            FROM notes n
            INNER JOIN sujets s
                ON n.sujet_id = s.id
            WHERE s.utilisateur_id = ?
            AND (
                n.titre LIKE ?
                OR n.contenu LIKE ?
            )`,
            [utilisateur_id, terme, terme]
        );

        const [notes] = await db.query(
            `SELECT
                n.id,
                n.sujet_id,
                n.titre,
                n.contenu,
                n.est_favori,
                n.date_creation,
                n.date_modification,
                s.titre AS sujet_titre
             FROM notes n
             INNER JOIN sujets s
                ON n.sujet_id = s.id
             WHERE s.utilisateur_id = ?
             AND (
                 n.titre LIKE ?
                 OR n.contenu LIKE ?
             )
             ORDER BY n.date_modification DESC
             LIMIT ? OFFSET ?`,
            [utilisateur_id, terme, terme, limitNum, offset]
        );

        return {
            notes,
            total,
            page : pageNum,
            totalPages: Math.ceil(total / limitNum)
        };
    },

    // Récupérer les notes favorites
    // Version améliorée
    getFavorites: async (utilisateur_id, limit = 20, offset = 0) => {
        const [[{ total }]] = await db.query(
            `SELECT COUNT(*) AS total
            FROM notes n
            INNER JOIN sujets s ON n.sujet_id = s.id
            WHERE s.utilisateur_id = ? AND n.est_favori = 1`,
            [utilisateur_id]
        );

        const [notes] = await db.query(
            `SELECT 
                n.id,
                n.sujet_id,
                n.titre,
                n.contenu,
                n.est_favori,
                n.date_creation,
                n.date_modification,
                s.titre AS sujet_titre
            FROM notes n
            INNER JOIN sujets s ON n.sujet_id = s.id
            WHERE s.utilisateur_id = ? AND n.est_favori = 1
            ORDER BY n.date_modification DESC
            LIMIT ? OFFSET ?`,
            [utilisateur_id, limit, offset]
        );

        return { 
            notes, 
            total 
        };
    },

    // Marquer / démarquer une note comme favorite
    toggleFavorite: async (
        id,
        utilisateur_id
    ) => {

        const [note] = await db.query(
            `SELECT n.id, n.est_favori
            FROM notes n
            INNER JOIN sujets s
                ON n.sujet_id = s.id
            WHERE n.id = ?
            AND s.utilisateur_id = ?`,
            [id, utilisateur_id]
        );

        if (note.length === 0) {

            const error = new Error("Note introuvable");
            error.statusCode = 404;
            throw error;
        }

        const nouvelleValeur = note[0].est_favori ? 0 : 1;
        
        await db.query(
            `UPDATE notes
            SET est_favori = ?,
                date_modification = NOW()
            WHERE id = ?`,
            [nouvelleValeur, id]
        );
    

        return {
            id: parseInt(id),
            est_favori: nouvelleValeur
        };
    },
};

module.exports = noteService;

