import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { quizService } from '../services/quizService';
import '../styles/global.css';

const QuizEdit = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [quizData, setQuizData] = useState({
        titre: '',
        description: ''
    });
    const [questions, setQuestions] = useState([]);
    const [sujetId, setSujetId] = useState(null);

    useEffect(() => {
        loadQuiz();
    }, [id]);

    const loadQuiz = async () => {
        setLoading(true);
        try {
            const response = await quizService.getById(id);
            if (response.success) {
                setQuizData({
                    titre: response.quiz.titre,
                    description: response.quiz.description || ''
                });
                setQuestions(response.quiz.questions || []);
                setSujetId(response.quiz.sujet_id);
            } else {
                setError('Quiz non trouvé');
            }
        } catch (err) {
            setError('Erreur lors du chargement du quiz');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError('');

        try {
            const response = await quizService.update(id, {
                titre: quizData.titre,
                description: quizData.description || null
            });

            if (response.success) {
                navigate(`/subjects/${sujetId}/quiz`);
            } else {
                setError(response.message);
            }
        } catch (err) {
            setError('Erreur lors de la mise à jour');
            console.error(err);
        } finally {
            setSaving(false);
        }
    };

    const handleManageQuestions = () => {
        navigate(`/quiz/create?sujet_id=${sujetId}&quiz_id=${id}`);
    };

    if (loading) {
        return <div className="loading">Chargement...</div>;
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>✏️ Modifier le quiz</h1>
                <button className="btn-secondary" onClick={() => navigate(-1)}>
                    ← Retour
                </button>
            </div>

            {error && <div className="alert error">{error}</div>}

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Titre *</label>
                    <input
                        type="text"
                        value={quizData.titre}
                        onChange={(e) => setQuizData({ ...quizData, titre: e.target.value })}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Description</label>
                    <textarea
                        value={quizData.description}
                        onChange={(e) => setQuizData({ ...quizData, description: e.target.value })}
                        rows="2"
                    />
                </div>

                {/* Section Questions */}
                <div className="form-section">
                    <div className="section-header">
                        <h3>📝 Questions ({questions.length})</h3>
                        <button
                            type="button"
                            className="btn-primary btn-small"
                            onClick={handleManageQuestions}
                        >
                            📝 Gérer les questions
                        </button>
                    </div>

                    {questions.length === 0 ? (
                        <p className="empty-text">Aucune question dans ce quiz</p>
                    ) : (
                        <ul className="questions-list">
                            {questions.map((q, index) => (
                                <li key={q.id} className="question-item">
                                    <span>Q{index + 1}: {q.contenu} ({q.type})</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="form-actions">
                    <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
                        Annuler
                    </button>
                    <button type="submit" className="btn-primary" disabled={saving}>
                        {saving ? 'Enregistrement...' : 'Enregistrer'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default QuizEdit;