const express = require('express');
const router = express.Router();

const db = require("../config/db");
const { verifyToken } = require("../middlewares/authToken");

console.log("Chargement de protected.js");

// 1. IMPORTS NOTE 
const noteController = require("../controllers/noteController");
const noteMiddleware = require("../middlewares/noteMiddleware");

const {
    createNote,
    getNotes,
    getNotesBySujet,
    getNoteById,
    updateNote,
    deleteNote,
    searchNotes,
    getFavoriteNotes,
    toggleFavorite
} = noteController;

const {
    noteExists,
    validateNoteData,
    validatePagination,
    validateSearch
} = noteMiddleware;

// 2. IMPORTS SUJET 
const sujetController = require("../controllers/sujetController");
const { sujetExists } = require("../middlewares/sujetMiddleware");

const {
    createSujet,
    getSujets,
    getSujetById,
    updateSujet,
    deleteSujet,
    searchSujets
} = sujetController;

// 3. IMPORTS COURS 
const coursController = require("../controllers/coursController");
const {
    uploadCours,
    getCours,
    getCoursBySujet,
    getCoursById,
    searchCours,
    downloadCours,
    deleteCours
} = coursController;


const { sujetOwnership, coursExists } = require("../middlewares/coursMiddleware");

// Middleware Multer (gestion d'upload)
const upload = require("../middlewares/uploadMiddleware");

// Import Journal
const { getJournal } = require("../controllers/sujetController");


const objectifController = require("../controllers/objectifController");

// ========== IMPORTS QUIZ ==========
const quizController = require("../controllers/quizController");
const {
    createQuiz,
    getQuiz,
    getQuizBySujet,
    getQuizById,
    startQuiz,
    addQuestion,
    addOption,
    submitAnswer,
    finishQuiz,
    getQuizReponses,
    autoEvaluate,
    updateQuiz,
    updateQuizQuestions,
    deleteQuestion,
    deleteQuiz,
    searchQuiz 
} = quizController;


// TOUTES LES ROUTES NÉCESSITENT UN TOKEN VALIDE
router.use(verifyToken);


// ROUTE PROFIL UTILISATEUR

router.get('/profil', (req, res) => {
    if (!req.user || !req.user.id) {
        return res.status(401).json({
            success: false,
            message: "Utilisateur non authentifié"
        });
    }

    res.json({
        success: true,
        user: req.user
    });
});

// ========== ROUTE JOURNAL ==========
router.get('/journal', getJournal);

// ROUTES SUJETS

// ROUTES FIXES
router.get('/sujets/search', searchSujets);                    // Rechercher des sujets
router.get('/sujets', getSujets);                               // Liste des sujets

// ROUTES AVEC ID
router.get('/sujets/:id', sujetExists, getSujetById);          // Détail d'un sujet
router.put('/sujets/:id', sujetExists, updateSujet);           // Modifier un sujet
router.delete('/sujets/:id', sujetExists, deleteSujet);        // Supprimer un sujet

// ROUTE POST (création)
router.post('/sujets', createSujet);                            // Créer un sujet

// ROUTE SPÉCIALE : Notes d'un sujet (RESTful)
router.get('/sujets/:sujet_id/notes', validatePagination, getNotesBySujet);


// ROUTES NOTES

// ROUTES FIXES (pas de paramètres dynamiques)
router.get('/notes/search', validateSearch, validatePagination, searchNotes);
router.get('/notes/favorites', validatePagination, getFavoriteNotes);

// ROUTE RACINE (liste paginée)
router.get('/notes', validatePagination, getNotes);

// ROUTES AVEC ID DYNAMIQUE
router.get('/notes/:id', noteExists, getNoteById);
router.put('/notes/:id', noteExists, validateNoteData, updateNote);
router.delete('/notes/:id', noteExists, deleteNote);
router.patch('/notes/:id/favorite', noteExists, toggleFavorite);

// ROUTE POST (création)
router.post('/notes', validateNoteData, createNote);


// ROUTES COURS 

// ROUTES FIXE (pas de paramètres dynamiques)
router.get('/cours/search', validatePagination, searchCours);                 

// ROUTE RACINE (liste paginée)
router.get('/cours', validatePagination, getCours);

// ROUTES AVEC PARAMÈTRES SPÉCIFIQUES
router.get('/cours/sujet/:sujet_id', validatePagination, getCoursBySujet);

// ROUTES AVEC ID DYNAMIQUE
router.get('/cours/:id', coursExists, getCoursById);
router.get('/cours/download/:id', coursExists, downloadCours);

// ROUTES DELETE (suppression)
router.delete('/cours/:id', deleteCours);

// ROUTES POST (création)
router.post('/cours/upload', upload.single('fichier'), sujetOwnership, uploadCours);

// ========== ROUTES QUIZ ==========
router.get('/quiz', getQuiz);
router.post('/quiz', createQuiz);
router.get('/quiz/search', searchQuiz);
router.get('/quiz/sujet/:sujet_id', getQuizBySujet);
router.delete('/quiz/question/:id', deleteQuestion);
router.get('/quiz/:id', getQuizById);
router.put('/quiz/:id', updateQuiz);
router.delete('/quiz/:id', deleteQuiz);
router.post('/quiz/:id/start', startQuiz);
router.post('/quiz/:id/question', addQuestion);
router.post('/question/:id/option', addOption);
router.post('/quiz/:id/question/:questionId/answer', submitAnswer);
router.post('/quiz/:id/finish', finishQuiz);
router.get('/quiz/:id/reponses', getQuizReponses);
router.patch('/quiz/:id/question/:questionId/auto-evaluate', autoEvaluate);
router.put('/quiz/:id/questions', updateQuizQuestions);  




// ========== ROUTES OBJECTIFS ==========
router.get('/objectifs', objectifController.getGoals);
router.get('/objectifs/journalier', objectifController.getGoalOfTheDay);
router.post('/objectifs', objectifController.createGoal);
router.put('/objectifs/:id', objectifController.updateGoal);
router.patch('/objectifs/:id/progression', objectifController.updateGoalProgression);
router.patch('/objectifs/:id/complete', objectifController.completeGoal);
router.delete('/objectifs/:id', objectifController.deleteGoal);

module.exports = router;