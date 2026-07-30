const noteService = require("../services/noteService");

// VÉRIFIER QUE LA NOTE EXISTE ET APPARTIENT À L'UTILISATEUR
const noteExists = async (req, res, next) => {
    try {
        const { id } = req.params;
        const utilisateur_id = req.user.id;

        if (!id || isNaN(parseInt(id))) {
            return res.status(400).json({
                success: false,
                message: "L'identifiant de la note est invalide"
            });
        }

        req.note = await noteService.getById(
            parseInt(id),
            utilisateur_id
        );

        next();

    } catch (error) {

        if (error.statusCode) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message
            });
        }

        next(error);
    }
};


// VALIDER LES DONNÉES D'UNE NOTE
const validateNoteData = (req, res, next) => {

    const { titre, contenu, sujet_id } = req.body;

    const errors = [];

    // POST → création
    if (req.method === "POST") {

        if (sujet_id === undefined) {
            errors.push("Le sujet est requis");
        }

        if (titre === undefined) {
            errors.push("Le titre est requis");
        }

        if (contenu === undefined) {
            errors.push("Le contenu est requis");
        }

    }

    // PUT/PATCH → au moins un champ à mettre à jour
    if (
        req.method === "PUT" || req.method === "PATCH") {
            if (titre === undefined && contenu === undefined && sujet_id === undefined) {
                errors.push("Aucune donnée à mettre à jour");
            }
        }
    
    // Validation du titre
    if (titre !== undefined) {

        if (
            typeof titre !== "string" ||
            !titre.trim()
        ) {
            errors.push(
                "Le titre ne peut pas être vide"
            );
        }

        if (titre.trim().length > 255) {
            errors.push(
                "Le titre ne peut pas dépasser 255 caractères"
            );
        }

    }

    // Validation du contenu
    if (contenu !== undefined) {

        if (
            typeof contenu !== "string" ||
            !contenu.trim()
        ) {
            errors.push(
                "Le contenu ne peut pas être vide"
            );
        }

    }
    
    // Validation du sujet_id
    if (
        sujet_id !== undefined &&
        (
            isNaN(parseInt(sujet_id)) ||
            parseInt(sujet_id) <= 0
        )
    ) {
        errors.push(
            "L'identifiant du sujet est invalide"
        );
    }

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: "Validation échouée",
            errors
        });
    }

    // Données nettoyées
    req.cleanBody = {};

    if (titre !== undefined) {
        req.cleanBody.titre =
            titre.trim();
    }

    if (contenu !== undefined) {
        req.cleanBody.contenu =
            contenu.trim();
    }

    if (sujet_id !== undefined) {
        req.cleanBody.sujet_id =
            parseInt(sujet_id);
    }

    next();
};


// VALIDER LA PAGINATION
const validatePagination = (req, res, next) => {

    let { page, limit } = req.query;

    // Valeurs par défaut
    page = page !== undefined ? parseInt(page) : 1;
    limit = limit !== undefined ? parseInt(limit) : 20;

    // Validation
    if (isNaN(page) || page < 1) {
        return res.status(400).json({
            success: false,
            message: "Le paramètre 'page' doit être un nombre positif"
        });
    }

    if (isNaN(limit) || limit < 1 || limit > 100) {
        return res.status(400).json({
            success: false,
            message: "Le paramètre 'limit' doit être un nombre entre 1 et 100"
        });
    }

    req.pagination = {
        page: page,
        limit: limit,
        offset: (page - 1) * limit
    };
    
    next();
};

// VALIDER LA RECHERCHE
const validateSearch = (
    req,
    res,
    next
) => {

    const { q } = req.query;
    console.log("🔍 validateSearch - q reçu:", q);  // ← Ajoutez ce log
    if (
        typeof q !== "string" ||
        !q.trim()
    ) {
        return res.status(400).json({
            success: false,
            message:
                "Le terme de recherche est requis"
        });
    }

    if (q.trim().length < 2) {
        return res.status(400).json({
            success: false,
            message:
                "Le terme de recherche doit contenir au moins 2 caractères"
        });
    }

    req.query.q = q.trim();

    next();
};


module.exports = {
    noteExists,
    validateNoteData,
    validatePagination,
    validateSearch
};