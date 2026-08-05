import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { subjectService } from '../services/subjectService';

const JournalRedirect = () => {
    const navigate = useNavigate();
    const { user } = useAuth(); // 
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        // Vérifier que l'utilisateur est connecté
        if (!user?.id) {
            console.log("Utilisateur non connecté, redirection vers /subjects");
            navigate('/subjects', { replace: true });
            return;
        }

        const redirectToJournal = async () => {
            console.log("🔍 JournalRedirect - Début pour user:", user.id);
            setLoading(true);
            
            try {
                // On passe l'ID de l'utilisateur
                const response = await subjectService.getJournal();
                console.log("JournalRedirect - Réponse:", response);
                
                if (response.success && response.journalId) {
                    console.log(`Redirection vers /subjects/${response.journalId}`);
                    navigate(`/subjects/${response.journalId}`, { replace: true });
                } else {
                    console.log("Journal non trouvé, redirection vers /subjects");
                    navigate('/subjects', { replace: true });
                }
                
            } catch (err) {
                console.error("Erreur JournalRedirect:", err);
                setError('Erreur lors de la redirection');
                navigate('/subjects', { replace: true });
            } finally {
                setLoading(false);
            }
        };
        
        redirectToJournal();
    }, [navigate, user]);

    if (error) {
        return (
            <div className="error-container">
                <p>{error}</p>
                <button onClick={() => navigate('/subjects')}>
                    Retour aux sujets
                </button>
            </div>
        );
    }

    return (
        <div className="loading-container">
            <div className="loading-spinner">⏳</div>
            <p>Redirection vers votre journal...</p>
        </div>
    );
};

export default JournalRedirect;