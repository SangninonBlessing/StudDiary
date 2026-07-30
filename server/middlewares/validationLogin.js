// middleware/validateLogin.js

const validator = require("validator");

exports.validateLogin = (req, res, next) => {
    console.log("MIDDLEWARE LOGIN EXÉCUTÉ");

    const { email, mot_de_passe } = req.body;

    // Vérification des champs obligatoires
    const missingFields = [];

    if (!email) missingFields.push("email");
    if (!mot_de_passe) missingFields.push("mot_de_passe");

    if (missingFields.length > 0) {
        return res.status(400).json({
            success: false,
            message: `Champs manquants : ${missingFields.join(", ")}`
        });
    }

    // Nettoyage de l'email
    const emailNettoye = validator.normalizeEmail(
        email.trim(),
        {
            all_lowercase: true,
            gmail_remove_dots: false
        }
    );

    // Vérification du format email
    if (!emailNettoye || !validator.isEmail(emailNettoye)) {
        return res.status(400).json({
            success: false,
            message: "Format d'email invalide"
        });
    }

    // Vérification mot de passe
    if (typeof mot_de_passe !== "string") {
        return res.status(400).json({
            success: false,
            message: "Mot de passe invalide"
        });
    }

    const motDePasseNettoye = mot_de_passe.trim();

    // Longueur minimale
    if (motDePasseNettoye.length < 8) {
        return res.status(400).json({
            success: false,
            message:
                "Le mot de passe doit contenir au moins 8 caractères"
        });
    }

    // Stockage des données validées
    req.cleanLogin = {
        email: emailNettoye,
        mot_de_passe: motDePasseNettoye
    };

    next();
};