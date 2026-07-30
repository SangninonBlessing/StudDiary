import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { subjectService } from '../services/subjectService';
import SubjectModal from '../components/subjects/SubjectModal';
import '../styles/global.css';

const Subjects = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingSubject, setEditingSubject] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({ titre: '', description: '' });

    useEffect(() => {
        loadSubjects();
    }, []);

    const loadSubjects = async () => {
        setLoading(true);
        try {
            const response = await subjectService.getAll();
            if (response.success) {
                setSubjects(response.sujets);
            }
        } catch (err) {
            setError('Erreur lors du chargement des sujets');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // Recherche
    useEffect(() => {
        const searchSubjects = async () => {
            if (searchTerm.trim().length >= 2) {
                try {
                    const response = await subjectService.search(searchTerm);
                    if (response.success) {
                        setSubjects(response.sujets);
                    }
                } catch (err) {
                    console.error(err);
                }
            } else if (searchTerm.length === 0) {
                loadSubjects();
            }
        };

        const timeout = setTimeout(searchSubjects, 300);
        return () => clearTimeout(timeout);
    }, [searchTerm]);

    // Clic sur une carte → rediriger vers /subjects/:id
    const handleSubjectClick = (subjectId) => {
        console.log("🔍 Clic sur sujet - ID envoyé:", subjectId);
        navigate(`/subjects/${subjectId}`);
    };

    const handleCreate = () => {
        setEditingSubject(null);
        setFormData({ titre: '', description: '' });
        setShowModal(true);
    };

    const handleEdit = (subject) => {
        setEditingSubject(subject);
        setFormData({
            titre: subject.titre,
            description: subject.description || '',
        });
        setShowModal(true);
    };

    const handleSave = async (data) => {
        console.log("🔍 handleSave - données reçues:", data);
        setError('');

        try {
            let response;
            if (editingSubject) {
                response = await subjectService.update(editingSubject.id, data);
            } else {
                response = await subjectService.create(data);
            }
            if (response.success) {
                setShowModal(false);
                loadSubjects();
            } else {
                setError(response.message || 'Erreur lors de l\'enregistrement');
            }
        } catch (err) {
            console.error("❌ Erreur handleSave:", err);
            setError(err.response?.data?.message || 'Erreur lors de l\'enregistrement');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Supprimer ce sujet ? Toutes les notes associées seront supprimées.')) return;

        try {
            const response = await subjectService.delete(id);
            if (response.success) {
                loadSubjects();
            } else {
                setError(response.message);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de la suppression');
        }
    };

    if (loading && subjects.length === 0) {
        return <div className="loading">Chargement des sujets...</div>;
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>Mes Sujets</h1>   
            </div>
            <div className="page-actions">
                <div className="search-container">
                    <input
                        type="text"
                        placeholder="Rechercher un sujet"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                </div>
                <button className="btn-primary" onClick={handleCreate}>
                    + Nouveau sujet
                </button>
            </div>
            {error && <div className="alert error">{error}</div>}

            {subjects.length === 0 ? (
                <div className="empty-state">
                    <p>Aucun sujet pour le moment</p>
                    <button className="btn-primary" onClick={handleCreate}>
                        Créer votre premier sujet
                    </button>
                </div>
            ) : (
                <div className="subjects-grid">
                    {subjects.map((subject) => (
                        <div
                            key={subject.id}
                            className="subject-card"
                            onClick={() => handleSubjectClick(subject.id)}
                            style={{ borderLeftColor: '#C41C64' }}
                        >
                            <div className="subject-card-header">
                                <h3 className="subject-title">{subject.titre}</h3>
                                {subject.est_protege === 1 && (
                                    <span className="subject-protected">🔒</span>
                                )}
                            </div>

                            {subject.description && (
                                <p className="subject-description">{subject.description}</p>
                            )}

                            <div className="subject-card-footer">
                                <span className="subject-notes-count">
                                    📝 {subject.nombre_notes || 0} notes
                                </span>
                                <span className="subject-date">
                                    {new Date(subject.date_creation).toLocaleDateString()}
                                </span>
                            </div>

                            {subject.est_protege !== 1 && (
                                <div className="subject-card-actions">
                                    <button 
                                        className="btn-edit" 
                                        onClick={(e) => { e.stopPropagation(); handleEdit(subject); }}
                                    >
                                        ✏️
                                    </button>
                                    <button 
                                        className="btn-delete" 
                                        onClick={(e) => { e.stopPropagation(); handleDelete(subject.id); }}
                                    >
                                        🗑️
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Modal de création/édition */}
            {showModal && (
                <SubjectModal
                    isOpen={showModal}
                    onClose={() => setShowModal(false)}
                    onSave={handleSave}
                    subject={editingSubject}
                    loading={false}
                />
            )}
        </div>
    );
};

export default Subjects;