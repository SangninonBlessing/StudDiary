import api from './api';

export const subjectService = {
    // 📋 Récupérer tous les sujets
    getAll: async () => {
        const response = await api.get('/sujets');
        return response.data;
    },

    // 🔍 Récupérer un sujet par ID
    getById: async (id) => {
        const response = await api.get(`/sujets/${id}`);
        return response.data;
    },

    // 📝 Créer un sujet
    create: async (data) => {
        const response = await api.post('/sujets', data);
        return response.data;
    },

    // ✏️ Modifier un sujet
    update: async (id, data) => {
        const response = await api.put(`/sujets/${id}`, data);
        return response.data;
    },

    // 🗑️ Supprimer un sujet
    delete: async (id) => {
        const response = await api.delete(`/sujets/${id}`);
        return response.data;
    },

    // 🔎 Rechercher des sujets
    search: async (query) => {
        const response = await api.get(`/sujets/search?q=${query}`);
        return response.data;
    },

    // Récupérer le sujet Journal de l'utilisateur
    getJournal: async (utilisateur_id) => {
        const [journal] = await db.query(
            `SELECT id FROM sujets 
            WHERE utilisateur_id = ? AND titre = 'Journal'`,
            [utilisateur_id]
        );
        return journal[0] || null;
    },

    // Récupérer l'ID du Journal
    getJournal: async () => {
        const response = await api.get('/journal');
        return response.data;
    }
};

