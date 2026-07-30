import api from './api';

export const goalService = {
    // Récupérer l'objectif du jour
    getDaily: async () => {
        const response = await api.get('/objectifs/journalier');
        return response.data;
    },
    // Récupérer tous les objectifs + stats
    getAll: async () => {
        const response = await api.get('/objectifs');
        console.log("🔍 Réponse API brute:", response.data);
        return response.data;
    },
    // Créer un objectif
    create: async (data) => {
        const response = await api.post('/objectifs', data);
        return response.data;
    },
    // Modifier un objectif
    update: async (id, data) => {
        const response = await api.put(`/objectifs/${id}`, data);
        return response.data;
    },
    // Mettre à jour la progression
    updateProgression: async (id, progression) => {
        const response = await api.patch(`/objectifs/${id}/progression`, { progression });
        return response.data;
    },
    // Marquer comme terminé
    complete: async (id) => {
        const response = await api.patch(`/objectifs/${id}/complete`);
        return response.data;
    },
    // Supprimer un objectif
    delete: async (id) => {
        const response = await api.delete(`/objectifs/${id}`);
        return response.data;
    }
};