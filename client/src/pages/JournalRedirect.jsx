import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { subjectService } from '../services/subjectService';

const JournalRedirect = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const redirectToJournal = async () => {
            console.log("JournalRedirect - Début");
            try {
                const response = await subjectService.getJournal();
                console.log("JournalRedirect - Réponse:", response);
                
                if (response.success && response.journalId) {
                    console.log("Redirection vers /subjects/", response.journalId);
                    navigate(`/subjects/${response.journalId}`, { replace: true });
                } else {
                    console.log("Journal non trouvé, redirection vers /subjects");
                    navigate('/subjects', { replace: true });
                }
            } catch (err) {
                console.error("Erreur:", err);
                navigate('/subjects', { replace: true });
            }
        };
        
        redirectToJournal();
    }, [navigate]);

    return <div className="loading">Redirection vers votre journal...</div>;
};

export default JournalRedirect;