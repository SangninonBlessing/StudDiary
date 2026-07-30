const db = require("../config/db");

exports.createActivity = async ({
    utilisateur_id,
    type_activite,
    entite_concernee = null,
    entite_id = null,
    valeur_numerique = null,
    unite = null
}) => {

    try {
        console.log("Tentative d'enregistrement activité:", {
            utilisateur_id,
            type_activite,
            entite_concernee,
            entite_id,
            valeur_numerique,
            unite
        });

        const [result] = await db.query(
            `INSERT INTO activites (
                utilisateur_id,
                type_activite,
                entite_concernee,
                entite_id,
                valeur_numerique,
                unite,
                date_activite
            ) VALUES (?, ?, ?, ?, ?, ?, NOW())`,
            [
                utilisateur_id,
                type_activite,
                entite_concernee,
                entite_id,
                valeur_numerique,
                unite
            ]
        );
        
        console.log("Activité enregistrée, ID:", result.insertId);

    } catch (error) {
        console.error("[ACTIVITY ERROR] Message:", error.message);
        console.error("[ACTIVITY ERROR] Code:", error.code);
        console.error("[ACTIVITY ERROR] SQL:", error.sql);
        console.error("[ACTIVITY ERROR] Paramètres:", {
            utilisateur_id,
            type_activite,
            entite_concernee,
            entite_id,
            valeur_numerique,
            unite
        });
    }
};