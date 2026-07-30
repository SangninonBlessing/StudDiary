const db = require("../config/db");
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const activityService = require("../services/activityService");
const ACTIVITY_TYPES = require("../constants/activityTypes");

// Vérification du secret JWT
if (!process.env.JWT_SECRET) {
    throw new Error(
        "JWT_SECRET manquant dans les variables d'environnement"
    );
}

const JWT_SECRET = process.env.JWT_SECRET;
 
exports.loginUser = async (req, res) => {
    console.log("CONTROLLER LOGIN EXÉCUTÉ");

    // Vérifier que le middleware a bien été exécuté
    if (!req.cleanLogin) {
        return res.status(500).json({ 
            success: false,
            message: "Erreur de configuration du serveur" 
        });
    }

    const { email, mot_de_passe } = req.cleanLogin;

    try {
        // Rechercher l'utilisateur par email
        console.log("Recherche utilisateur:", email);
        const [users] = await db.query(
            "SELECT id, nom, email, mot_de_passe FROM utilisateurs WHERE email = ? LIMIT 1",
            [email]
        );

        // Vérifier si l'utilisateur existe
        if (users.length === 0) {
            console.log("Utilisateur non trouvé:", email);
            return res.status(401).json({
                success: false,
                message: "Email ou mot de passe incorrect"
            });
        }

        const user = users[0];
        
        // Vérifier le mot de passe 
        console.log("Vérification mot de passe...");
        const motDePasseValide = await bcrypt.compare(mot_de_passe, user.mot_de_passe);
        
        if (!motDePasseValide) {
            console.log("Mot de passe incorrect pour:", email);
            return res.status(401).json({
                success: false,
                message: "Email ou mot de passe incorrect"
            });
        }

        // Générer un token JWT 
        //const JWT_SECRET = process.env.JWT_SECRET || "votre_secret_tres_long_et_complexe";
        const token = jwt.sign(
            { 
                id: user.id, 
            },
            JWT_SECRET,
            { 
                expiresIn: "24h" 
            }  // Token valable 24 heures
        );

        // Enregistrer l'activité de connexion
        try {
            await activityService.createActivity({
                utilisateur_id: user.id,
                type_activite: ACTIVITY_TYPES.LOGIN,
                entite_concernee: "UTILISATEUR",
                entite_id: user.id
            });
            console.log("Activité de connexion enregistrée");
        } catch (activityError) {
            console.error("Erreur logging activité:", activityError.message);
            // Non bloquant
        }

        // Réponse de succès 
        console.log("Connexion réussie pour:", email);
        return res.status(200).json({
            success: true,
            message: "Connexion réussie",
            data: {
                userId: user.id,
                nom: user.nom,
                email: user.email,
                token: token  // À stocker côté front-end
            }
        });

    } catch (error) {
        console.error("Erreur loginUser:", error);
        
        return res.status(500).json({
            success: false,
            message: "Erreur lors de la connexion. Veuillez réessayer."
        });
    }
};