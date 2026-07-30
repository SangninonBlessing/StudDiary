import api from './api';

export const noteService = {
    // Récupérer toutes les notes (avec pagination)
    getAll: async (page = 1, limit = 20) => {
        const response = await api.get(`/notes?page=${page}&limit=${limit}`);
        return response.data;
    },

    // Récupérer une note par ID
    getById: async (id) => {
        const response = await api.get(`/notes/${id}`);
        return response.data;
    },

    // Créer une note
    create: async (data) => {
        const response = await api.post('/notes', data);
        return response.data;
    },

    // Modifier une note
    update: async (id, data) => {
        const response = await api.put(`/notes/${id}`, data);
        return response.data;
    },

    // Supprimer une note
    delete: async (id) => {
        const response = await api.delete(`/notes/${id}`);
        return response.data;
    },

    // Marquer/Retirer des favoris
    toggleFavorite: async (id) => {
        const response = await api.patch(`/notes/${id}/favorite`);
        return response.data;
    },

    // Récupérer les notes favorites
    getFavorites: async () => {
        const response = await api.get('/notes/favorites');
        return response.data;
    },

    // Rechercher des notes
    search: async (query, page = 1, limit = 20) => {
        const response = await api.get(`/notes/search?q=${query}&page=${page}&limit=${limit}`);
        return response.data;
    },

    // Récupérer les notes d'un sujet
    getBySujet: async (sujetId, page = 1, limit = 20) => {
        const response = await api.get(`/sujets/${sujetId}/notes?page=${page}&limit=${limit}`);
        return response.data;
    }
};