import api from './api';

export const quizService = {
    // Récupérer tous les quiz
    getAll: async () => {
        const response = await api.get('/quiz');
        return response.data;
    },

    // Récupérer les quiz d'un sujet
     getBySujet: async (sujetId, page = 1, limit = 10) => {
        try {
            const response = await api.get(`/quiz/sujet/${sujetId}`, {
                params: { page, limit }
            });
            return response.data;
        } catch (error) {
            console.error('Erreur getBySujet:', error);
            return {
                success: false,
                quiz: [],
                total: 0,
                message: error.message
            };
        }
    },

    search: async (mot_cle, page = 1, limit = 10) => {
        try {
            const response = await api.get('/quiz/search', {
                params: { mot_cle, page, limit }
            });
            return response.data;
        } catch (error) {
            console.error('Erreur searchQuiz:', error);
            return {
                success: false,
                quiz: [],
                total: 0,
                message: error.message
            };
        }
    },

    // Récupérer un quiz avec ses questions
    getById: async (id) => {
        const response = await api.get(`/quiz/${id}`);
        return response.data;
    },

    // Créer un quiz
    create: async (data) => {
        const response = await api.post('/quiz', data);
        return response.data;
    },

    // Ajouter une question
    addQuestion: async (quizId, data) => {
        const response = await api.post(`/quiz/${quizId}/question`, data);
        return response.data;
    },

    // Ajouter une option
    addOption: async (questionId, data) => {
        const response = await api.post(`/question/${questionId}/option`, data);
        return response.data;
    },

    // Démarrer un quiz
    start: async (id) => {
        const response = await api.post(`/quiz/${id}/start`);
        return response.data;
    },

    // Soumettre une réponse
    submitAnswer: async (quizId, questionId, sessionId, reponse) => {
        const response = await api.post(`/quiz/${quizId}/question/${questionId}/answer`, {
            sessionId,
            reponse
        });
        return response.data;
    },

    // Terminer un quiz
    finish: async (id, sessionId) => {
        const response = await api.post(`/quiz/${id}/finish`, { sessionId });
        return response.data;
    },

    // Récupérer les réponses détaillées
    getReponses: async (quizId, sessionId) => {
        const response = await api.get(`/quiz/${quizId}/reponses?sessionId=${sessionId}`);
        return response.data;
    },

    // Auto-évaluation d'une réponse texte
    autoEvaluate: async (quizId, questionId, sessionId, estCorrecte) => {
        const response = await api.patch(`/quiz/${quizId}/question/${questionId}/auto-evaluate`, {
            sessionId,
            estCorrecte
        });
        return response.data;
    },

    // Mettre à jour un quiz
    update: async (id, data) => {
        const response = await api.put(`/quiz/${id}`, data);
        return response.data;
    },

    // Mettre à jour les questions d'un quiz
    updateQuestions: async (id, questions) => {
        const response = await api.put(`/quiz/${id}/questions`, { questions });
        return response.data;
    },

    // Supprimer une question
    deleteQuestion: async (id) => {
        const response = await api.delete(`/quiz/question/${id}`);
        return response.data;
    },

    // Supprimer un quiz
    delete: async (id) => {
        const response = await api.delete(`/quiz/${id}`);
        return response.data;
    },

    // Récupérer une session existante (pour la reprise)
    getSession: async (quizId, sessionId) => {
        const response = await api.get(`/quiz/${quizId}/session/${sessionId}`);
        return response.data;
    },

    
};