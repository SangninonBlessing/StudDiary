const noteService = require("../services/noteService");
const activityService = require("../services/activityService");
const ACTIVITY_TYPES = require("../constants/activityTypes");

// CRÉER UNE NOTE

exports.createNote = async (req, res) => {
    try {
        const utilisateur_id = req.user.id;
        const { sujet_id, titre, contenu } = req.cleanBody;

        const noteId = await noteService.create(
            utilisateur_id,
            sujet_id,
            titre,
            contenu
        );

        // Enregistrement de l'activité 
        activityService.createActivity({
            utilisateur_id,
            type_activite: ACTIVITY_TYPES.NOTE_CREATE,
            entite_concernee: "NOTE",
            entite_id: noteId
        }).catch(err => console.error("Erreur log activité:", err));

        res.status(201).json({
            success: true,
            message: "Note créée avec succès",
            data: { id: noteId }
        });

    } catch (error) {
        console.error("Erreur createNote:", error);
        
        const statusCode = error.statusCode || 500;
        res.status(statusCode).json({
            success: false,
            message: error.message || "Erreur lors de la création de la note"
        });
    }
};


// RÉCUPÉRER TOUTES LES NOTES (et paginations)

exports.getNotes = async (req, res) => {
    try {
        const utilisateur_id = req.user.id;

        const { page, limit, offset } = req.pagination;

        const result = await noteService.getAllByUser(
            utilisateur_id,
            parseInt(limit),
            parseInt(offset)
        );

        res.json({
            success: true,
            notes: result.notes,
            pagination: {
                total: result.total,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(result.total / limit)
            }
        });

    } catch (error) {
        console.error("Erreur getNotes:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de la récupération des notes"
        });
    }
};

// RÉCUPÉRER LES NOTES D'UN SUJET SPÉCIFIQUE

exports.getNotesBySujet = async (req, res) => {
    try {
        const { sujet_id } = req.params;
        const utilisateur_id = req.user.id;
        
        const { page, limit, offset } = req.pagination; 

        const result = await noteService.getBySujet(
            parseInt(sujet_id),
            utilisateur_id,
            parseInt(limit),
            parseInt(offset)
        );

        res.json({
            success: true,
            notes: result.notes,
            pagination: {
                total: result.total,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(result.total / limit)
            }
        });

    } catch (error) {
        console.error("Erreur getNotesBySujet:", error);
        
        const statusCode = error.statusCode || 500;
        res.status(statusCode).json({
            success: false,
            message: error.message || "Erreur lors de la récupération des notes"
        });
    }
};


// RÉCUPÉRER UNE NOTE SPÉCIFIQUE

exports.getNoteById = async (req, res) => {
    try {
        res.json({
            success: true,
            note: req.note
        });

    } catch (error) {
        console.error("Erreur getNoteById:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de la récupération de la note"
        });
    }
};


// METTRE À JOUR UNE NOTE

exports.updateNote = async (req, res) => {
    try {
        const { id } = req.params;
        const utilisateur_id = req.user.id;
        const { titre, contenu, sujet_id } = req.cleanBody;

        const note = await noteService.update(
            parseInt(id),
            utilisateur_id,
            titre,
            contenu,
            sujet_id
        );

        // Enregistrement de l'activité 
        activityService.createActivity({
            utilisateur_id,
            type_activite: ACTIVITY_TYPES.NOTE_UPDATE,
            entite_concernee: "NOTE",
            entite_id: parseInt(id)
        }).catch(err => console.error("Erreur log activité:", err));

        res.json({
            success: true,
            message: "Note mise à jour avec succès",
            note
        });

    } catch (error) {
        console.error("Erreur updateNote:", error);
        
        const statusCode = error.statusCode || 500;
        res.status(statusCode).json({
            success: false,
            message: error.message || "Erreur lors de la mise à jour de la note"
        });
    }
};


// SUPPRIMER UNE NOTE

exports.deleteNote = async (req, res) => {
    try {
        const { id } = req.params;
        const utilisateur_id = req.user.id;

        await noteService.delete(parseInt(id), utilisateur_id);

        // Enregistrement de l'activité 
        activityService.createActivity({
            utilisateur_id,
            type_activite: ACTIVITY_TYPES.NOTE_DELETE,
            entite_concernee: "NOTE",
            entite_id: parseInt(id)
        }).catch(err => console.error("Erreur log activité:", err));

        res.json({
            success: true,
            message: "Note supprimée avec succès"
        });

    } catch (error) {
        console.error("Erreur deleteNote:", error);
        
        const statusCode = error.statusCode || 500;
        res.status(statusCode).json({
            success: false,
            message: error.message || "Erreur lors de la suppression de la note"
        });
    }
};


// RECHERCHER DES NOTES

exports.searchNotes = async (req, res) => {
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


        const result = await noteService.search(
            utilisateur_id,
            q,
            page,
            parseInt(limit),
            parseInt(offset)
        );

        res.json({
            success: true,
            notes: result.notes,
            pagination: {
                total: result.total,
                page: result.page,
                limit: parseInt(limit),
                totalPages: result.totalPages
            }
        });

    } catch (error) {
        console.error("Erreur searchNotes:", error);
        const statusCode = error.statusCode || 500;
        res.status(statusCode).json({
            success: false,
            message: error.message || "Erreur lors de la recherche"
        });
    }
};


// RÉCUPÉRER LES NOTES FAVORITES

exports.getFavoriteNotes = async (req, res) => {
    try {
        const utilisateur_id = req.user.id;
        const notes = await noteService.getFavorites(utilisateur_id);

        res.json({
            success: true,
            notes
        });

    } catch (error) {
        console.error("Erreur getFavoriteNotes:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de la récupération des favoris"
        });
    }
};


// TOGGLE FAVORI (marquer/démarquer)

exports.toggleFavorite = async (req, res) => {
    try {
        const { id } = req.params;
        const utilisateur_id = req.user.id;

        const note = await noteService.toggleFavorite(
            parseInt(id),
            utilisateur_id
        );

        res.json({
            success: true,
            message: note.est_favori === 1 ? "Ajouté aux favoris" : "Retiré des favoris",
            note
        });

    } catch (error) {
        console.error("Erreur toggleFavorite:", error);
        
        const statusCode = error.statusCode || 500;
        res.status(statusCode).json({
            success: false,
            message: error.message || "Erreur lors de la modification du favori"
        });
    }
};