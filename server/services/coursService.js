const db = require("../config/db");
const fs = require('fs'); // Module pour manipuler les fichiers
const path = require('path'); // Module pour gérer les chemins de fichiers

const coursService = {
    
    // CRÉER UN COURS (téléversement d'un fichier)
    
    // Appelé après l'upload du fichier par Multer
    // Enregistre les infos du fichier dans la base de données

    create: async (sujet_id, titre, description, fichierInfo) => {
        // Vérifier que le sujet existe (sécurité supplémentaire)
        const [sujet] = await db.query(
            `SELECT id FROM sujets WHERE id = ?`,
            [sujet_id]
        );
        
        if (sujet.length === 0) {
            const error = new Error("Sujet non trouvé");
            error.statusCode = 404;
            throw error;
        }

        // Insertion dans la base de données
        const [result] = await db.query(
            `INSERT INTO cours (
                sujet_id, 
                titre, 
                description, 
                nom_fichier, 
                chemin_fichier, 
                taille_fichier, 
                type_mime, 
                date_upload
            ) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
            [
                sujet_id,                    // L'ID du sujet parent
                titre,                       // Titre donné par l'utilisateur
                description || null,         // Description (peut être vide)
                fichierInfo.originalname,    // Nom original du fichier
                fichierInfo.path,            // Chemin sur le serveur (ex: uploads/123456-fichier.pdf)
                fichierInfo.size,            // Taille en octets
                fichierInfo.mimetype         // Type MIME (Multipurpose Internet Mail Extensions)
            ]
        );

        // Retourner l'ID du cours créé
        return result.insertId;
    },

    // RÉCUPÉRER TOUS LES COURS D'UN UTILISATEUR
    
      getAllByUser: async (utilisateur_id, limit = 20, offset = 0) => {
        const [cours] = await db.query(
            `SELECT c.*, s.titre as sujet_titre
             FROM cours c
             INNER JOIN sujets s ON c.sujet_id = s.id
             WHERE s.utilisateur_id = ?
             ORDER BY c.date_upload DESC
             LIMIT ? OFFSET ?`,
            [utilisateur_id, limit, offset]
        );
        
        const [[{ total }]] = await db.query(
            `SELECT COUNT(*) AS total
             FROM cours c
             INNER JOIN sujets s ON c.sujet_id = s.id
             WHERE s.utilisateur_id = ?`,
            [utilisateur_id]
        );
        
        return { cours, total };
    },

    // RÉCUPÉRER LES COURS D'UN SUJET SPÉCIFIQUE

    getBySujet: async (sujet_id, utilisateur_id, limit = 20, offset = 0) => {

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

        const [cours] = await db.query(
            `SELECT c.*, s.titre as sujet_titre
             FROM cours c
             INNER JOIN sujets s ON c.sujet_id = s.id
             WHERE c.sujet_id = ? AND s.utilisateur_id = ?
             ORDER BY c.date_upload DESC
             LIMIT ? OFFSET ?`,
            [sujet_id, utilisateur_id, limit, offset]
        );
        
        const [[{ total }]] = await db.query(
            `SELECT COUNT(*) AS total
             FROM cours c
             WHERE c.sujet_id = ?`,
            [sujet_id]
        );
        
        return { cours, total };
    },

    
    // RÉCUPÉRER UN COURS SPÉCIFIQUE

     getById: async (id, utilisateur_id) => {
        const [cours] = await db.query(
            `SELECT c.*, s.titre as sujet_titre
             FROM cours c
             INNER JOIN sujets s ON c.sujet_id = s.id
             WHERE c.id = ? AND s.utilisateur_id = ?`,
            [id, utilisateur_id]
        );
        
        if (cours.length === 0) {
            const error = new Error("Cours non trouvé");
            error.statusCode = 404;
            throw error;
        }
        
        return cours[0];
    },

    
    // SUPPRIMER UN COURS

    // Supprime l'entrée en base ET le fichier physique sur le serveur

    delete: async (id, utilisateur_id) => {
        // Vérifier que le cours existe et appartient à l'utilisateur
        const [cours] = await db.query(
            `SELECT c.id, c.chemin_fichier
             FROM cours c
             INNER JOIN sujets s ON c.sujet_id = s.id
             WHERE c.id = ? AND s.utilisateur_id = ?`,
            [id, utilisateur_id]
        );
        
        if (cours.length === 0) {
            const error = new Error("Cours non trouvé");
            error.statusCode = 404;
            throw error;
        }

        // Supprimer le FICHIER PHYSIQUE du serveur
        const filePath = cours[0].chemin_fichier;
        try {
            if (fs.existsSync(filePath)) {   // Vérifier si le fichier existe
                fs.unlinkSync(filePath);     // Le supprimer définitivement
            }
        } catch (err) {
            console.error("Erreur suppression fichier:", err);
        }

        // Supprimer l'ENTRÉE EN BASE DE DONNÉES
        const [result] = await db.query(
            `DELETE FROM cours WHERE id = ?`,
            [id]
        );
        
        return { message: "Cours supprimé avec succès" };
    },

    // RECHERCHER DES COURS
    search: async (utilisateur_id, mot_cle, limit = 20, offset = 0) => {
        if (!mot_cle?.trim()) {
            return { cours: [], total: 0 };
        }
        
        const terme = `%${mot_cle.trim()}%`;
        
        const [cours] = await db.query(
            `SELECT c.*, s.titre as sujet_titre
             FROM cours c
             INNER JOIN sujets s ON c.sujet_id = s.id
             WHERE s.utilisateur_id = ?
             AND (c.titre LIKE ? OR c.description LIKE ? OR c.nom_fichier LIKE ?)
             ORDER BY c.date_upload DESC
             LIMIT ? OFFSET ?`,
            [utilisateur_id, terme, terme, terme, limit, offset]
        );
        
        const [[{ total }]] = await db.query(
            `SELECT COUNT(*) AS total
             FROM cours c
             INNER JOIN sujets s ON c.sujet_id = s.id
             WHERE s.utilisateur_id = ?
             AND (c.titre LIKE ? OR c.description LIKE ? OR c.nom_fichier LIKE ?)`,
            [utilisateur_id, terme, terme, terme]
        );
        
        return { cours, total };
    }
};

module.exports = coursService;