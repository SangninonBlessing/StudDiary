const validator = require('validator');
const bcrypt = require('bcrypt');

exports.validateRegister = async (req, res, next) => {
    //tests
    console.log("MIDDLEWARE VALIDATE EXÉCUTÉ");
    console.log("Body reçu:", req.body);               
    try {
        // 1. Récupérer les données du formulaire
        let { nom, email, mot_de_passe, confirmation_mot_de_passe } = req.body;
        
        // 2. Vérification des champs obligatoires
        const missingFields = [];
        if (!nom) missingFields.push('nom');
        if (!email) missingFields.push('email');
        if (!mot_de_passe) missingFields.push('mot_de_passe');
        if (!confirmation_mot_de_passe) missingFields.push('confirmation_mot_de_passe');
        
        if (missingFields.length > 0) {
            return res.status(400).json({ 
                message: `Champs manquants : ${missingFields.join(', ')}` 
            });
        }
        
        // 3. Nettoyage et normalisation
        nom = nom.toString().trim();
        email = validator.normalizeEmail(email, { 
            all_lowercase: true,
            gmail_remove_dots: false
        });
        
        // 4. Validation du nom
        if (nom.length < 3 || nom.length > 50) {
            return res.status(400).json({ 
                message: "Le nom doit contenir entre 3 et 50 caractères" 
            });
        }
        
        if (!/^[a-zA-ZÀ-ÿ\s'-]+$/.test(nom)) {
            return res.status(400).json({ 
                message: "Le nom ne doit contenir que des lettres, espaces, apostrophes ou tirets" 
            });
        }
        
        // 5. Validation de l'email
        if (!validator.isEmail(email)) {
            return res.status(400).json({ 
                message: "Format d'email invalide" 
            });
        }
        
        // 6. Validation de la confirmation du mot de passe
        if (mot_de_passe !== confirmation_mot_de_passe) {
            return res.status(400).json({ 
                message: "Les mots de passe ne correspondent pas" 
            });
        }
        
        // 7. Validation de la force du mot de passe
        const passwordStrength = validator.isStrongPassword(mot_de_passe, {
            minLength: 8,
            minLowercase: 1,
            minUppercase: 1,
            minNumbers: 1,
            minSymbols: 1
        });
        
        if (!passwordStrength) {
            return res.status(400).json({ 
                message: "Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule, un chiffre et un caractère spécial" 
            });
        }
        
        // 8. Hachage du mot de passe (avant de le stocker dans cleanBody)
        const saltRounds = 10;
        const mot_de_passe_hash = await bcrypt.hash(mot_de_passe, saltRounds);
        
        // 9. Stocker les données nettoyées et sécurisées pour le controller
        req.cleanBody = {
            nom: nom,
            email: email,
            mot_de_passe_hash: mot_de_passe_hash  // ← mot de passe déjà hashé !
        };
        
        // 10. Tout est valide, passer au controller
        next();
        
    } catch (error) {
        // En cas d'erreur technique (problème de hash, etc.)
        console.error('Erreur dans validateRegister:', error);
        return res.status(500).json({ 
            message: "Erreur interne du serveur lors de la validation" 
        });
    }
};