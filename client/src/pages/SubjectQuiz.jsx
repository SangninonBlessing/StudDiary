import React, { useState, useEffect } from 'react';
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

    useEffect(() => {
        loadData();
    }, [id]);

    const loadData = async () => {
        setLoading(true);
        setError('');
        try {
            const subjectRes = await subjectService.getById(id);
            if (subjectRes.success) {
                setSubject(subjectRes.sujet);
            }

            const quizRes = await quizService.getBySujet(id);
            if (quizRes.success) {
                setQuiz(quizRes.quiz || []);
            }
        } catch (err) {
            setError('Erreur lors du chargement des quiz');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleStartQuiz = async (quizId) => {
        try {
            const response = await quizService.start(quizId);
            if (response.success) {
                navigate(`/quiz/${quizId}/take?session=${response.sessionId}`);
            }
        } catch (err) {
            setError('Erreur lors du démarrage du quiz');
            console.error(err);
        }
    };

    const handleDelete = async (quizId) => {
        if (!window.confirm('Supprimer ce quiz ?')) return;

        try {
            const response = await quizService.delete(quizId);
            if (response.success) {
                await loadData();
            }
        } catch (err) {
            setError('Erreur lors de la suppression');
            console.error(err);
        }
    };

    const handleEdit = (quizId) => {
        navigate(`/quiz/edit/${quizId}`);
    };

    const handleDuplicate = (quizId) => {
        navigate(`/quiz/create?sujet_id=${id}&duplicate=${quizId}`);
    };

    if (loading) {
        return <div className="loading">Chargement des quiz...</div>;
    }

    return (
        <div className="subject-quiz-container">
            <div className="subject-quiz-header">
                <h2>🧠 Quiz</h2>
                <div className="subject-quiz-actions">
                    <button 
                        className="btn-primary" 
                        onClick={() => navigate(`/quiz/create?sujet_id=${id}`)}
                    >
                        + Nouveau quiz
                    </button>
                </div>
            </div>

            {error && <div className="alert error">{error}</div>}

            {quiz.length === 0 ? (
                <div className="empty-state">
                    <p>Aucun quiz dans ce sujet.</p>
                    <button 
                        className="btn-primary" 
                        onClick={() => navigate(`/quiz/create?sujet_id=${id}`)}
                    >
                        Créer votre premier quiz
                    </button>
                </div>
            ) : (
                <div className="quiz-grid">
                    {quiz.map((q) => (
                        <div key={q.id} className="quiz-card">
                            <div className="quiz-card-header">
                                <h3>{q.titre}</h3>
                                <span className="quiz-questions">{q.nombre_questions || 0} questions</span>
                            </div>
                            {q.description && <p>{q.description}</p>}
                            <div className="quiz-card-footer">
                                <span>📅 {new Date(q.date_creation).toLocaleDateString()}</span>
                                <div className="quiz-actions">
                                    <button 
                                        className="btn-edit"
                                        onClick={() => handleEdit(q.id)}
                                        title="Modifier"
                                    >
                                        ✏️
                                    </button>
                                    <button 
                                        className="btn-duplicate"
                                        onClick={() => handleDuplicate(q.id)}
                                        title="Dupliquer"
                                    >
                                        📋
                                    </button>
                                    <button 
                                        className="btn-start"
                                        onClick={() => handleStartQuiz(q.id)}
                                        title="Commencer"
                                    >
                                        ▶️
                                    </button>
                                    <button 
                                        className="btn-delete"
                                        onClick={() => handleDelete(q.id)}
                                        title="Supprimer"
                                    >
                                        🗑️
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