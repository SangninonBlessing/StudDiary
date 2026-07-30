import api from './api';

export const courseService = {
    // Récupérer tous les cours
    getAll: async (page = 1, limit = 20) => {
        const response = await api.get(`/cours?page=${page}&limit=${limit}`);
        return response.data;
    },

    // Récupérer les cours d'un sujet
    getBySujet: async (sujetId, page = 1, limit = 20) => {
        const response = await api.get(`/cours/sujet/${sujetId}?page=${page}&limit=${limit}`);
        return response.data;
    },

    // Récupérer un cours par ID
    getById: async (id) => {
        const response = await api.get(`/cours/${id}`);
        return response.data;
    },

    // Uploader un fichier
    upload: async (file, sujet_id, titre, description = '') => {
        const formData = new FormData();
        formData.append('fichier', file);
        formData.append('sujet_id', sujet_id);
        formData.append('titre', titre);
        if (description) formData.append('description', description);

        const response = await api.post('/cours/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    // Télécharger un fichier
    download: async (id) => {
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:5000/api/cours/download/${id}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        });
        return response;
    },

    // Supprimer un cours
    delete: async (id) => {
        const response = await api.delete(`/cours/${id}`);
        return response.data;
    },

    // Rechercher des cours
    search: async (query, page = 1, limit = 20) => {
        const response = await api.get(`/cours/search?q=${query}&page=${page}&limit=${limit}`);
        return response.data;
    },
};