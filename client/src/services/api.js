import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' },
});

// Intercepteur pour ajouter le token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    console.log("Token envoyé:", token ? "présent" : "absent");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Intercepteur pour gérer les erreurs 401/403
api.interceptors.response.use(
    (response) => response,
    (error) => {
        console.log("Erreur interceptée:", error.response?.status);
        console.log("Message:", error.response?.data?.message);
        
        // Si erreur 401 (Unauthorized) ou 403 (Forbidden)
        if (error.response?.status === 401 || error.response?.status === 403) {
            console.log("Token expiré ou invalide, redirection vers login");
            
            // Supprimer les données de session
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            
            // Rediriger vers login (SI on n'y est pas déjà)
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;