const jwt = require('jsonwebtoken');

exports.verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    
    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Accès non autorisé. Token manquant."
        });
    }
    
    const JWT_SECRET = process.env.JWT_SECRET /*|| "votre_secret_tres_long_et_complexe"*/;
    
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(403).json({
                success: false,
                message: "Token invalide ou expiré"
            });
        }
        
        req.user = decoded;  // Stocke les infos utilisateur pour les routes suivantes
        next();
    });
};
