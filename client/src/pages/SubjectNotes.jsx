import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { noteService } from '../services/noteService';
import { subjectService } from '../services/subjectService';
import NoteCard from '../components/notes/NoteCard';
import NoteModal from '../components/notes/NoteModal';
import '../styles/global.css';

const SubjectNotes = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const [notes, setNotes] = useState([]);
    const [subject, setSubject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingNote, setEditingNote] = useState(null);
    const [modalLoading, setModalLoading] = useState(false);
    const [showFavorites, setShowFavorites] = useState(false); // ✅ AJOUTÉ
    const [searchTerm, setSearchTerm] = useState(''); // ✅ AJOUTÉ

    useEffect(() => {
        loadData();
    }, [id, showFavorites]);

    const loadData = async () => {
        setLoading(true);
        setError('');
        try {
            // Charger le sujet
            const subjectRes = await subjectService.getById(id);
            if (subjectRes.success) {
                setSubject(subjectRes.sujet);
            }

            // Charger les notes du sujet (avec ou sans favoris)
            let notesRes;
            if (showFavorites) {
                // Récupérer toutes les notes du sujet, puis filtrer les favoris côté front
                const allNotes = await noteService.getBySujet(id, 1, 100);
                if (allNotes.success) {
                    notesRes = {
                        success: true,
                        notes: allNotes.notes.filter(n => n.est_favori === 1)
                    };
                } else {
                    notesRes = allNotes;
                }
            } else {
                notesRes = await noteService.getBySujet(id, 1, 100);
            }

            if (notesRes.success) {
                setNotes(notesRes.notes || []);
            }
        } catch (err) {
            setError('Erreur lors du chargement des notes');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // ✅ Recherche
    useEffect(() => {
        const searchNotes = async () => {
            if (searchTerm.trim().length >= 2) {
                setLoading(true);
                try {
                    const response = await noteService.search(searchTerm);
                    if (response.success) {
                        // Filtrer les notes du sujet
                        const filtered = response.notes.filter(n => n.sujet_id === parseInt(id));
                        setNotes(filtered);
                    }
                } catch (err) {
                    console.error(err);
                } finally {
                    setLoading(false);
                }
            } else if (searchTerm.length === 0) {
                loadData();
            }
        };

        const timeout = setTimeout(searchNotes, 300);
        return () => clearTimeout(timeout);
    }, [searchTerm]);

    const handleCreate = () => {
        setEditingNote(null);
        setShowModal(true);
    };

    const handleEdit = (note) => {
        setEditingNote(note);
        setShowModal(true);
    };

    const handleSave = async (formData) => {
        setModalLoading(true);
        setError('');

        try {
            const data = {
                sujet_id: parseInt(id),
                titre: formData.titre,
                contenu: formData.contenu,
            };

            let response;
            if (editingNote) {
                response = await noteService.update(editingNote.id, data);
            } else {
                response = await noteService.create(data);
            }

            if (response.success) {
                setShowModal(false);
                loadData();
            } else {
                setError(response.message);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de l\'enregistrement');
            console.error(err);
        } finally {
            setModalLoading(false);
        }
    };

    const handleDelete = async (noteId) => {
        if (!window.confirm('Supprimer cette note définitivement ?')) return;

        try {
            const response = await noteService.delete(noteId);
            if (response.success) {
                loadData();
            } else {
                setError(response.message);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de la suppression');
            console.error(err);
        }
    };

    const handleToggleFavorite = async (noteId) => {
        try {
            const response = await noteService.toggleFavorite(noteId);
            if (response.success) {
                loadData();
            }
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) {
        return <div className="loading">Chargement des notes...</div>;
    }

    return (
        <div className="subject-notes-container">
            <div className="subject-notes-header">
                <h2>📝 Notes</h2>
                <div className="subject-notes-actions">
                    {/* ✅ Bouton Favoris */}
                    <button 
                        className={`btn-favorites ${showFavorites ? 'active' : ''}`}
                        onClick={() => setShowFavorites(!showFavorites)}
                        style={{
                            background: showFavorites ? '#C41C64' : 'transparent',
                            color: showFavorites ? '#FFFFFF' : '#1F2937',
                            border: showFavorites ? '1px solid #C41C64' : '1px solid #E5E7EB',
                            padding: '6px 14px',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontWeight: '500',
                            fontSize: '14px',
                            transition: 'all 0.2s',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                        }}
                    >
                        ⭐ {showFavorites ? 'Toutes les notes' : 'Favoris'}
                    </button>
                    
                    <button className="btn-primary" onClick={handleCreate}>
                        + Nouvelle note
                    </button>
                </div>
            </div>

            {/* ✅ Barre de recherche */}
            <div className="search-container" style={{ marginBottom: '16px' }}>
                <input
                    type="text"
                    placeholder="Rechercher dans les notes"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input"
                />
            </div>

            {error && <div className="alert error">{error}</div>}

            {notes.length === 0 ? (
                <div className="empty-state">
                    <p>
                        {showFavorites 
                            ? 'Aucune note favorite dans ce sujet.' 
                            : 'Aucune note dans ce sujet.'}
                    </p>
                    <button className="btn-primary" onClick={handleCreate}>
                        Créer votre première note
                    </button>
                </div>
            ) : (
                <div className="notes-grid">
                    {notes.map((note) => (
                        <NoteCard
                            key={note.id}
                            note={note}
                            onDelete={handleDelete}
                            onEdit={handleEdit}
                            onToggleFavorite={handleToggleFavorite}
                        />
                    ))}
                </div>
            )}

            <NoteModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                onSave={handleSave}
                note={editingNote}
                sujets={[subject].filter(Boolean)}
                loading={modalLoading}
            />
        </div>
    );
};

export default SubjectNotes;