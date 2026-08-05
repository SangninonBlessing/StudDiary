import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { quizService } from '../services/quizService';
import { subjectService } from '../services/subjectService';
import '../styles/global.css';

const SubjectQuiz = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    
    const [quiz, setQuiz] = useState([]);
    const [subject, setSubject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [deleting, setDeleting] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    // ============================================================
    // CHARGEMENT DES DONNÉES
    // ============================================================

    const loadData = useCallback(async () => {
        setLoading(true);
        setError('');
        
        try {
            const [subjectRes, quizRes] = await Promise.all([
                subjectService.getById(id),
                quizService.getBySujet(id)
            ]);

            if (subjectRes.success) {
                setSubject(subjectRes.sujet);
            } else {
                setError('Erreur lors du chargement du sujet');
            }

            if (quizRes.success) {
                setQuiz(quizRes.quiz || []);
            } else {
                setError('Erreur lors du chargement des quiz');
            }
        } catch (err) {
            setError('Erreur lors du chargement des données');
            console.error('Erreur loadData:', err);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    // ============================================================
    // RECHERCHE
    // ============================================================

    useEffect(() => {
        const searchQuiz = async () => {
            if (searchTerm.trim().length >= 2) {
                setLoading(true);
                try {
                    const response = await quizService.search(searchTerm);
                    if (response.success) {
                        // Filtrer les quiz du sujet
                        const filtered = response.quiz.filter(q => q.sujet_id === parseInt(id));
                        setQuiz(filtered);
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

        const timeout = setTimeout(searchQuiz, 300);
        return () => clearTimeout(timeout);
    }, [searchTerm, id, loadData]);

    // ============================================================
    // ACTIONS SUR LES QUIZ
    // ============================================================

    const handleStartQuiz = useCallback(async (quizId) => {
        try {
            const response = await quizService.start(quizId);
            if (response.success) {
                navigate(`/quiz/${quizId}/take?session=${response.sessionId}`);
            } else {
                setError(response.message || 'Erreur lors du démarrage du quiz');
            }
        } catch (err) {
            setError('Erreur lors du démarrage du quiz');
            console.error('Erreur startQuiz:', err);
        }
    }, [navigate]);

    const handleDelete = useCallback(async (quizId) => {
        if (!window.confirm('⚠️ Supprimer ce quiz définitivement ?')) {
            return;
        }

        setDeleting(quizId);
        setError('');

        try {
            const response = await quizService.delete(quizId);
            if (response.success) {
                loadData();
                setSearchTerm('');
            } else {
                setError(response.message || 'Erreur lors de la suppression');
            }
        } catch (err) {
            setError('Erreur lors de la suppression du quiz');
            console.error('Erreur deleteQuiz:', err);
        } finally {
            setDeleting(null);
        }
    }, [loadData]);

    const handleEdit = useCallback((quizId) => {
        navigate(`/quiz/create?sujet_id=${id}&quiz_id=${quizId}`);
    }, [id, navigate]);

    const handleDuplicate = useCallback((quizId) => {
        navigate(`/quiz/create?sujet_id=${id}&duplicate=${quizId}`);
    }, [id, navigate]);

    const handleCreate = useCallback(() => {
        navigate(`/quiz/create?sujet_id=${id}`);
    }, [id, navigate]);

    // ============================================================
    // RENDU
    // ============================================================

    if (loading) {
        return <div className="loading">Chargement des quiz...</div>;
    }

    return (
        <div className="subject-quiz-container">
            {/* En-tête */}
            <div className="subject-quiz-header">
                <h2>🧠 Quiz</h2>
                <div className="subject-quiz-actions">
                    <button 
                        className="btn-primary" 
                        onClick={handleCreate}
                    >
                        + Nouveau quiz
                    </button>
                </div>
            </div>

            {/* Barre de recherche*/}
            <div className="search-container" style={{ marginBottom: '16px' }}>
                <input
                    type="text"
                    placeholder="Rechercher dans les quiz"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input"
                />
            </div>

            {error && <div className="alert error">{error}</div>}

            {quiz.length === 0 ? (
                <div className="empty-state">
                    <p>Aucun quiz dans ce sujet.</p>
                    <button className="btn-primary" onClick={handleCreate}>
                        Créer votre premier quiz
                    </button>
                </div>
            ) : (
                <div className="quiz-grid">
                    {quiz.map((q) => (
                        <div key={q.id} className="quiz-card">
                            <div className="quiz-card-header">
                                <h3>{q.titre}</h3>
                                <span className="quiz-questions">
                                    📝 {q.nombre_questions || 0} question{q.nombre_questions !== 1 ? 's' : ''}
                                </span>
                            </div>
                            
                            {q.description && (
                                <p className="quiz-description">{q.description}</p>
                            )}
                            
                            <div className="quiz-card-footer">
                                <span className="quiz-date">
                                    📅 {new Date(q.date_creation).toLocaleDateString('fr-FR', {
                                        day: 'numeric',
                                        month: 'short',
                                        year: 'numeric'
                                    })}
                                </span>
                                
                                <div className="quiz-actions">
                                    <button 
                                        className="btn-icon btn-edit"
                                        onClick={() => handleEdit(q.id)}
                                        title="Modifier le quiz"
                                    >
                                        ✏️
                                    </button>

                                    <button 
                                        className="btn-icon btn-duplicate"
                                        onClick={() => handleDuplicate(q.id)}
                                        title="Dupliquer le quiz"
                                    >
                                        📋
                                    </button>

                                    <button 
                                        className="btn-icon btn-start"
                                        onClick={() => handleStartQuiz(q.id)}
                                        title="Commencer le quiz"
                                    >
                                        ▶️
                                    </button>

                                    <button 
                                        className="btn-icon btn-delete"
                                        onClick={() => handleDelete(q.id)}
                                        disabled={deleting === q.id}
                                        title="Supprimer le quiz"
                                    >
                                        {deleting === q.id ? '⏳' : '🗑️'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default SubjectQuiz;