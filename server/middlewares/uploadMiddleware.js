const multer = require('multer');
const path = require('path');
const fs = require('fs');


// CONFIGURATION DU STOCKAGE

// Définit où et comment les fichiers sont sauvegardés

const storage = multer.diskStorage({
    // Dossier de destination
    destination: (req, file, cb) => {
        // Créer le dossier uploads s'il n'existe pas
        const uploadDir = 'uploads/';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    
    // Nom du fichier (unique)
    filename: (req, file, cb) => {
        // Exemple : 1700000000000-cours.pdf
        const uniqueName = Date.now() + '-' + file.originalname;
        cb(null, uniqueName);
    }
});

// FILTRE DES TYPES DE FICHIERS AUTORISÉS

// Empêche l'upload de fichiers dangereux (exe, js, etc.)
// Seuls les documents et images sont autorisés

const fileFilter = (req, file, cb) => {
    // Types de fichiers autorisés
    const allowedTypes = [
        // Documents
        'application/pdf',                                      // PDF
        'application/msword',                                  // Word (.doc)
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // Word (.docx)
        'application/vnd.ms-powerpoint',                       // PowerPoint (.ppt)
        'application/vnd.openxmlformats-officedocument.presentationml.presentation', // PowerPoint (.pptx)
        'application/vnd.ms-excel',                            // Excel (.xls)
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // Excel (.xlsx)
        'application/rtf',                                     // RTF
        'text/plain',                                          // Texte brut
        
        // Images
        'image/jpeg',                                          // JPEG
        'image/png',                                           // PNG
        'image/gif',                                           // GIF
        'image/webp',                                          // WebP
        'image/svg+xml',                                       // SVG
        
        // AUDIO 
        'audio/mpeg',          // MP3
        'audio/wav',           // WAV
        'audio/ogg',           // OGG
        'audio/webm',          // WebM Audio
        'audio/aac',           // AAC
        'audio/flac',          // FLAC
        'audio/mp4',           // M4A
        'audio/x-m4a',         // M4A (alternative)
        'audio/vorbis',        // Vorbis
        
        // VIDÉO 
        'video/mp4',           // MP4
        'video/webm',          // WebM
        'video/ogg',           // OGV
        'video/quicktime',     // MOV
        'video/x-msvideo',     // AVI
        'video/x-matroska',    // MKV
        'video/mpeg',          // MPEG
        'video/3gpp',          // 3GP
        'video/x-flv',         // FLV
        'video/avi',           // AVI (alternative)
        
        // Autres
        'application/zip',                                     // ZIP
        'application/x-rar-compressed',                        // RAR
    ];
    
    // Vérifier si le type est autorisé
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);  // Accepté
    } else {
        // Refusé avec message d'erreur
        cb(new Error(`Type de fichier non autorisé : ${file.mimetype}`), false);
    }
};


// CONFIGURATION MULTER

// Assemble toutes les options
// Limite la taille à 10MB

const upload = multer({
    storage: storage,          // Où et comment sauvegarder
    fileFilter: fileFilter,    // Quels types accepter
    limits: {
        fileSize: 30 * 1024 * 1024 // 30 MB maximum
    }
});

module.exports = upload;