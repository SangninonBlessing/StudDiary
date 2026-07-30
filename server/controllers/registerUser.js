const db = require("../config/db");
const activityService = require("../services/activityService");
const ACTIVITY_TYPES = require("../constants/activityTypes");

exports.registerUser = async (req, res) => {
    console.log("CONTROLLER REGISTER EXÉCUTÉ");

    if (!req.cleanBody) {
        return res.status(500).json({ 
            success: false,
            message: "Erreur de configuration du serveur" 
        });
    }

    const { nom, email, mot_de_passe_hash } = req.cleanBody;

    try {
        // Vérifier si l'email existe déjà
        const [existingUser] = await db.query(
            "SELECT id FROM utilisateurs WHERE email = ?",
            [email]
        );

        if (existingUser.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Cet email est déjà utilisé"
            });
        }

        // Insérer l'utilisateur
        const result = await db.query(
            "INSERT INTO utilisateurs (nom, email, mot_de_passe) VALUES (?, ?, ?)",
            [nom, email, mot_de_passe_hash]
        );

       const userId = result[0].insertId;

        // Enregistrer l'activité
        try {
            await activityService.createActivity({
            utilisateur_id: userId,
            type_activite: ACTIVITY_TYPES.REGISTER,
            entite_concernee: "UTILISATEUR",
            entite_id: userId
        });
        console.log("Appel activityService réussi");
        } catch (activityError) {
            // On log l'erreur mais on ne bloque pas l'inscription
            console.error("Erreur logging activité :", activityError);
            // Pas de return - l'inscription a réussi
        }
        
        return res.status(201).json({
            success: true,
            message: "Inscription réussie",
            userId: userId  
        });

    } catch (error) {
        console.error("Erreur registerUser:", error);
        
        // Erreur SQL doublon (race condition - rare mais possible)
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: "Cet email est déjà utilisé"
            });
        }
        
        return res.status(500).json({
            success: false,
            message: "Erreur lors de l'inscription"
        });
    }
};