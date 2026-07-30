import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { noteService } from '../services/noteService';
import '../styles/global.css';

const NoteDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [note, setNote] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadNote();
    }, [id]);

    const loadNote = async () => {
        setLoading(true);
        try {
            const response = await noteService.getById(id);
            if (response.success) {
                setNote(response.note);
            } else {
                setError('Note non trouvée');
            }
        } catch (err) {
            setError('Erreur lors du chargement de la note');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleBack = () => {
        navigate(-1); // Retour à la page précédente
    };

    if (loading) return <div className="loading">Chargement...</div>;
    if (error) return <div className="alert error">{error}</div>;
    if (!note) return <div className="alert error">Note non trouvée</div>;

    return (
        <div className="note-detail-container">
            <button className="btn-back" onClick={handleBack}>
                ← Retour
            </button>

            <div className="note-detail-card">
                <div className="note-detail-header">
                    <h1>{note.titre}</h1>
                    <div className="note-detail-meta">
                        <span>📁 {note.sujet_titre || 'Sans sujet'}</span>
                        <span>📅 {new Date(note.date_modification).toLocaleDateString()}</span>
                        {note.est_favori && <span>⭐ Favori</span>}
                    </div>
                </div>

                <div className="note-detail-content">
                    <p>{note.contenu}</p>
                </div>
            </div>
        </div>
    );
};

export default NoteDetail;