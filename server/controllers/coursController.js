const fs = require('fs');
const path = require('path');
const coursService = require("../services/coursService");
const activityService = require("../services/activityService");
const ACTIVITY_TYPES = require("../constants/activityTypes");


// TÉLÉVERSER UN FICHIER 

exports.uploadCours = async (req, res) => {
    try {
        // Vérifier qu'un fichier a bien été envoyé
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Aucun fichier téléversé"
            });
        }

        // Récupérer les données du formulaire
        const { sujet_id, titre, description } = req.body;
        const utilisateur_id = req.user.id;

        // Vérifications minimales (le middleware a déjà fait le plus gros)
        if (!sujet_id) {
            return res.status(400).json({
                success: false,
                message: "Le sujet est requis"
            });
        }

        if (!titre) {
            return res.status(400).json({
                success: false,
                message: "Le titre est requis"
            });
        }

        // Enregistrer le cours en base de données
        const coursId = await coursService.create(
            parseInt(sujet_id),
            titre,
            description,
            req.file
        );

        // Enregistrer l'activité 
        await activityService.createActivity({
            utilisateur_id,
            type_activite: ACTIVITY_TYPES.COURS_UPLOAD,
            entite_concernee: "COURS",
            entite_id: coursId
        }).catch(err => console.error("Erreur log:", err));

        // Réponse de succès
        res.status(201).json({
            success: true,
            message: "Fichier téléversé avec succès",
            data: { id: coursId, fichier: req.file.originalname }
        });

    } catch (error) {
        console.error("Erreur uploadCours:", error);
        const statusCode = error.statusCode || 500;
        res.status(statusCode).json({
            success: false,
            message: error.message || "Erreur lors du téléversement"
        });
    }
};


// LISTER TOUS LES COURS DE L'UTILISATEUR

exports.getCours = async (req, res) => {
    try {
        const utilisateur_id = req.user.id;        
        const { page, limit, offset } = req.pagination;
        
        const cours = await coursService.getAllByUser(utilisateur_id, limit, offset);
        
        res.json({
            success: true,
            cours: cours.cours,
            pagination: {
                total: cours.total,
                page: page,
                limit: limit,
                totalPages: Math.ceil(cours.total / limit)
            }
        });
    } catch (error) {
        console.error("Erreur getCours:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de la récupération des cours"
        });
    }
};


// RÉCUPÉRER LES COURS D'UN SUJET SPÉCIFIQUE

exports.getCoursBySujet = async (req, res) => {
    try {
        const { sujet_id } = req.params;
        const utilisateur_id = req.user.id;
        const { page, limit, offset } = req.pagination;

        const cours = await coursService.getBySujet(
            parseInt(sujet_id), 
            utilisateur_id,
            limit,
            offset
        );
        
        res.json({
            success: true,
            cours: cours.cours,
            pagination: {
                total: cours.total,
                page: page,
                limit: limit,
                totalPages: Math.ceil(cours.total / limit)
            }
        });
    } catch (error) {
        console.error("Erreur getCoursBySujet:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de la récupération des cours"
        });
    }
};

// RECUPERER UN COURS PAR SON ID

exports.getCoursById = async (req, res) => {
    try {
        res.json({
            success: true,
            cours: req.cours
        });
    } catch (error) {
        console.error("Erreur getCoursById:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de la récupération du cours"
        });
    }
};

// RECHERCHER DES COURS
exports.searchCours = async (req, res) => {
    try {
        const utilisateur_id = req.user.id;
        const { q } = req.query;
        const { page, limit, offset } = req.pagination;

        if (!q) {
            return res.status(400).json({
                success: false,
                message: "Le terme de recherche est requis"
            });
        }

        const cours = await coursService.search(utilisateur_id, q, limit, offset);

        res.json({
            success: true,
            cours: cours.cours,
            pagination: {
                total: cours.total,
                page: page,
                limit: limit,
                totalPages: Math.ceil(cours.total / limit)
            }
        });

    } catch (error) {
        console.error("Erreur searchCours:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de la recherche"
        });
    }
};

// TÉLÉCHARGER UN FICHIER

exports.downloadCours = async (req, res) => {
    try {
        const cours = req.cours;

        // Vérifier que le fichier existe physiquement
        if (!fs.existsSync(cours.chemin_fichier)) {
            return res.status(404).json({
                success: false,
                message: "Fichier non trouvé sur le serveur"
            });
        }

        // Envoyer le fichier à l'utilisateur
        res.download(cours.chemin_fichier, cours.nom_fichier);

    } catch (error) {
        console.error("Erreur downloadCours:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors du téléchargement"
        });
    }
};


// SUPPRIMER UN COURS

exports.deleteCours = async (req, res) => {
    try {
        const { id } = req.params;
        const utilisateur_id = req.user.id;

        await coursService.delete(parseInt(id), utilisateur_id);

        await activityService.createActivity({
            utilisateur_id,
            type_activite: ACTIVITY_TYPES.COURS_DELETE,
            entite_concernee: "COURS",
            entite_id: parseInt(id)
        }).catch(err => console.error("Erreur log:", err));

        res.json({
            success: true,
            message: "Cours supprimé avec succès"
        });

    } catch (error) {
        console.error("Erreur deleteCours:", error);
        const statusCode = error.statusCode || 500;
        res.status(statusCode).json({
            success: false,
            message: error.message || "Erreur lors de la suppression"
        });
    }
};

