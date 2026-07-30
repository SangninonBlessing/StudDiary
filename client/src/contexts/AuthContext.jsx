// contexts/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth doit être utilisé dans un AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkAuth = () => {
            console.log("🔍 Vérification auth au chargement...");
            
            const token = localStorage.getItem('token');
            const storedUser = localStorage.getItem('user');
            
            console.log("🔍 token:", token ? "✅ présent" : "❌ absent");
            console.log("🔍 storedUser:", storedUser);
            
            if (token && storedUser) {
                try {
                    const userData = JSON.parse(storedUser);
                    console.log("✅ Utilisateur restauré:", userData);
                    
                    // ✅ Vérifier la structure des données
                    setUser({
                        id: userData.userId || userData.id,
                        nom: userData.nom,
                        email: userData.email
                    });
                    
                } catch (err) {
                    console.error("❌ Erreur parsing storedUser:", err);
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                }
            } else {
                console.log("🔴 Aucune donnée de session trouvée");
            }
            
            setLoading(false);
        };
        
        checkAuth();
    }, []);

    const register = async (userData) => {
        try {
            const response = await authService.register(userData);
            if (response.data.success) {
                return { success: true, message: response.data.message };
            }
            return { success: false, message: response.data.message };
        } catch (err) {
            const message = err.response?.data?.message || 'Erreur lors de l\'inscription';
            return { success: false, message };
        }
    };

    const login = async (email, password) => {
        try {
            console.log("🔍 Tentative de connexion...");
            const response = await authService.login(email, password);
            console.log("🔍 Réponse login:", response.data);
            
            if (response.data.success) {
                const userData = response.data.data;
                console.log("✅ Connexion réussie pour:", userData.nom);
                
                // ✅ Stockage dans localStorage
                const userInfo = {
                    userId: userData.userId,
                    nom: userData.nom,
                    email: userData.email
                };
                
                localStorage.setItem('token', userData.token);
                localStorage.setItem('user', JSON.stringify(userInfo));
                
                console.log("✅ Token stocké:", userData.token.substring(0, 20) + "...");
                console.log("✅ User stocké:", userInfo);
                
                // ✅ Mise à jour de l'état
                setUser(userInfo);
                
                return { success: true };
            }
            return { success: false, message: response.data.message };
        } catch (err) {
            console.error("❌ Erreur login:", err);
            const message = err.response?.data?.message || 'Email ou mot de passe incorrect';
            return { success: false, message };
        }
    };

    const logout = () => {
        console.log("🔴 Déconnexion");
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        console.log("🔴 Session supprimée");
    };

    return (
        <AuthContext.Provider value={{
            user,
            loading,
            register,
            login,
            logout,
            isAuthenticated: !!user
        }}>
            {children}
        </AuthContext.Provider>
    );
};