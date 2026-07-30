import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { noteService } from '../services/noteService';
import { subjectService } from '../services/subjectService';
import NoteCard from '../components/notes/NoteCard';
import NoteModal from '../components/notes/NoteModal';
import '../styles/global.css';

const Notes = () => {
    const { user } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    const sujetId = searchParams.get('sujet_id');

    const [notes, setNotes] = useState([]);
    const [sujets, setSujets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
    });
    const [showModal, setShowModal] = useState(false);
    const [editingNote, setEditingNote] = useState(null);
    const [modalLoading, setModalLoading] = useState(false);
    const [showFavorites, setShowFavorites] = useState(false);

    // Charger les sujets
    useEffect(() => {
        loadSujets();
    }, []);

    // Charger les notes
    useEffect(() => {
        loadNotes();
    }, [pagination.page, sujetId, showFavorites]);

    const loadSujets = async () => {
        try {
            const response = await subjectService.getAll();
            if (response.success) {
                setSujets(response.sujets);
            }
        } catch (err) {
            console.error('Erreur chargement sujets:', err);
        }
    };

    const loadNotes = async () => {
        setLoading(true);
        setError('');
        try {
            let response;
            if (showFavorites) {
                response = await noteService.getFavorites();
                // Les favoris n'ont pas de pagination, on adapte
                setNotes(response.notes || []);
                setPagination({ ...pagination, total: response.notes?.length || 0 });
            } else if (sujetId) {
                response = await noteService.getBySujet(sujetId, pagination.page, pagination.limit);
                setNotes(response.notes || []);
                setPagination({
                    ...pagination,
                    total: response.pagination?.total || 0,
                    totalPages: response.pagination?.totalPages || 0,
                });
            } else {
                response = await noteService.getAll(pagination.page, pagination.limit);
                setNotes(response.notes || []);
                setPagination({
                    ...pagination,
                    total: response.pagination?.total || 0,
                    totalPages: response.pagination?.totalPages || 0,
                });
            }
        } catch (err) {
            setError('Erreur lors du chargement des notes');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // Recherche
    useEffect(() => {
        const searchNotes = async () => {
            if (searchTerm.trim().length >= 2) {
                setLoading(true);
                try {
                    const response = await noteService.search(searchTerm, 1, 20);
                    if (response.success) {
                        setNotes(response.notes || []);
                        setPagination({
                            ...pagination,
                            total: response.pagination?.total || 0,
                            totalPages: response.pagination?.totalPages || 0,
                            page: 1,
                        });
                    }
                } catch (err) {
                    console.error(err);
                } finally {
                    setLoading(false);
                }
            } else if (searchTerm.length === 0) {
                setPagination({ ...pagination, page: 1 });
                loadNotes();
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
                sujet_id: parseInt(formData.sujet_id),
                titre: formData.titre,
                contenu: formData.contenu,
            };

            let response;
            if (editingNote) {
                response = await noteService.update(editingNote.id, data);
                if (response.success) {
                    setShowModal(false);
                    loadNotes();
                } else {
                    setError(response.message);
                }
            } else {
                response = await noteService.create(data);
                if (response.success) {
                    setShowModal(false);
                    loadNotes();
                } else {
                    setError(response.message);
                }
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de l\'enregistrement');
            console.error(err);
        } finally {
            setModalLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Supprimer cette note définitivement ?')) return;

        try {
            const response = await noteService.delete(id);
            if (response.success) {
                loadNotes();
            } else {
                setError(response.message);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de la suppression');
            console.error(err);
        }
    };

    const handleToggleFavorite = async (id) => {
        try {
            const response = await noteService.toggleFavorite(id);
            if (response.success) {
                loadNotes();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= pagination.totalPages) {
            setPagination({ ...pagination, page: newPage });
        }
    };

    if (loading && notes.length === 0) {
        return <div className="loading">Chargement des notes...</div>;
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>Mes Notes</h1>
                <div className="search-container">
                        <input
                            type="text"
                            placeholder="Rechercher une note..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="search-input"
                        />
                </div>
                <div className="page-actions">                    
                    <button className="btn-primary" onClick={handleCreate}>
                        + Nouvelle note
                    </button>
                    <button 
                        className={`btn-secondary ${showFavorites ? 'active' : ''}`}
                        onClick={() => setShowFavorites(!showFavorites)}
                        style={showFavorites ? { background: '#D946EF', color: '#FFFFFF' } : {}}
                    >
                        ⭐ Favoris
                    </button>
                </div>
            </div>

            {sujetId && (
                <div className="filter-badge">
                    📁 Filtré par sujet : {sujets.find(s => s.id === parseInt(sujetId))?.titre || '...'}
                    <button 
                        className="filter-clear"
                        onClick={() => setSearchParams({})}
                    >
                        ✕
                    </button>
                </div>
            )}

            {error && <div className="alert error">{error}</div>}

            {notes.length === 0 ? (
                <div className="empty-state">
                    <p>
                        {showFavorites 
                            ? 'Aucune note favorite pour le moment.' 
                            : 'Aucune note pour le moment.'}
                    </p>
                    <button className="btn-primary" onClick={handleCreate}>
                        Créer votre première note
                    </button>
                </div>
            ) : (
                <>
                    <div className="grid">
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

                    {/* Pagination */}
                    {!showFavorites && !searchTerm && pagination.totalPages > 1 && (
                        <div className="pagination">
                            <button 
                                className="pagination-btn"
                                onClick={() => handlePageChange(pagination.page - 1)}
                                disabled={pagination.page <= 1}
                            >
                                ←
                            </button>
                            <span className="pagination-info">
                                Page {pagination.page} / {pagination.totalPages}
                            </span>
                            <button 
                                className="pagination-btn"
                                onClick={() => handlePageChange(pagination.page + 1)}
                                disabled={pagination.page >= pagination.totalPages}
                            >
                                →
                            </button>
                        </div>
                    )}
                </>
            )}

            {/* Modal */}
            <NoteModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                onSave={handleSave}
                note={editingNote}
                sujets={sujets}
                loading={modalLoading}
            />
        </div>
    );
};

export default Notes;