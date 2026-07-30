import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { quizService } from '../services/quizService';
import '../styles/global.css';

const QuizTake = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const sessionIdParam = searchParams.get('session');
    const { user } = useAuth();
    
    const [quiz, setQuiz] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [sessionId, setSessionId] = useState(sessionIdParam || null);

    useEffect(() => {
        loadQuiz();
    }, [id]);

    const loadQuiz = async () => {
        setLoading(true);
        try {
            // ✅ Créer une nouvelle session SI on n'en a pas déjà une
            if (!sessionId) {
                console.log("🔍 Démarrage d'une nouvelle session pour le quiz:", id);
                const sessionResponse = await quizService.start(id);
                
                if (!sessionResponse.success) {
                    setError('Erreur lors du démarrage du quiz');
                    setLoading(false);
                    return;
                }
                
                const newSessionId = sessionResponse.sessionId;
                setSessionId(newSessionId);
                console.log("✅ Nouvelle session créée:", newSessionId);
            } else {
                console.log("🔍 Reprise de la session existante:", sessionId);
            }

            // Charger le quiz
            const response = await quizService.getById(id);
            if (response.success) {
                setQuiz(response.quiz);
                setQuestions(response.quiz.questions || []);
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

    const handleAnswer = (questionId, reponse) => {
        console.log(`📝 Réponse question ${questionId}:`, reponse);
        setAnswers({ ...answers, [questionId]: reponse });
    };

    const handleNext = () => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(currentIndex + 1);
        }
    };

    const handlePrevious = () => {
        if (currentIndex > 0) {
            setCurrentIndex(currentIndex - 1);
        }
    };

    const handleSubmit = async () => {
        // Vérifier que toutes les questions ont une réponse
        const allAnswered = questions.every(q => answers[q.id] !== undefined);
        if (!allAnswered) {
            setError('Veuillez répondre à toutes les questions');
            return;
        }

        setSubmitting(true);
        setError('');

        try {
            // Soumettre toutes les réponses
            for (const question of questions) {
                const reponse = answers[question.id];
                await quizService.submitAnswer(id, question.id, sessionId, reponse);
            }

            // Terminer le quiz
            const result = await quizService.finish(id, sessionId);

            if (result.success) {
                navigate(`/quiz/${id}/result`, { 
                    state: { 
                        quizId: id,
                        sessionId: sessionId,
                        score: result.score,
                        totalQuestions: result.totalQuestions,
                        bonnesReponses: result.bonnesReponses
                    }
                });
            } else {
                setError(result.message || 'Erreur lors de la finalisation du quiz');
            }
        } catch (err) {
            console.error('Erreur lors de la soumission:', err);
            setError(err.response?.data?.message || 'Erreur lors de la soumission du quiz');
        } finally {
            setSubmitting(false);
        }
    };

    const renderQuestion = (question) => {
        const type = question.type || '';

        console.log("🔍 Type de question:", type);

        switch (type) {
            case 'QCM':
                return (
                    <div className="qcm-options">
                        {question.options?.map((option) => (
                            <label key={option.id} className="option-label">
                                <input
                                    type="radio"
                                    name={`question_${question.id}`}
                                    value={option.id}
                                    checked={answers[question.id] === option.id}
                                    onChange={() => handleAnswer(question.id, option.id)}
                                />
                                {option.contenu}
                            </label>
                        ))}
                    </div>
                );

            case 'VraiFaux':
                return (
                    <div className="vf-options">
                        {question.options?.map((option) => (
                            <label key={option.id} className="option-label">
                                <input
                                    type="radio"
                                    name={`question_${question.id}`}
                                    value={option.id}
                                    checked={answers[question.id] === option.id}
                                    onChange={() => handleAnswer(question.id, option.id)}
                                />
                                {option.contenu}
                            </label>
                        ))}
                    </div>
                );

            case 'Texte':
                return (
                    <div className="texte-container">
                        <textarea
                            className="texte-input"
                            value={answers[question.id] || ''}
                            onChange={(e) => handleAnswer(question.id, e.target.value)}
                            placeholder="Écrivez votre réponse ici..."
                            rows="4"
                        />
                        
                    </div>
                );

            default:
                return (
                    <div className="alert error">
                        Type de question non supporté : "{type}"
                    </div>
                );
        }
    };

    if (loading) {
        return <div className="loading">Chargement du quiz...</div>;
    }

    if (error) {
        return <div className="alert error">{error}</div>;
    }

    if (!quiz || questions.length === 0) {
        return <div className="alert error">Ce quiz n'a pas de questions</div>;
    }

    const currentQuestion = questions[currentIndex];
    const progress = ((currentIndex + 1) / questions.length) * 100;

    return (
        <div className="quiz-take-container">
            <div className="quiz-take-header">
                <h1>{quiz.titre}</h1>
                <div className="quiz-progress">
                    <span>Question {currentIndex + 1} / {questions.length}</span>
                    <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${progress}%` }}></div>
                    </div>
                </div>
            </div>

            <div className="quiz-question-card">
                <div className="question-header">
                    <span className="question-number">Q{currentIndex + 1}</span>
                    <span className="question-type">{renderQuestionType(currentQuestion.type)}</span>
                    <span className="question-points">{currentQuestion.points} pt{currentQuestion.points > 1 ? 's' : ''}</span>
                </div>

                <div className="question-content">
                    <p>{currentQuestion.contenu}</p>
                </div>

                <div className="question-answer">
                    {renderQuestion(currentQuestion)}
                </div>
            </div>

            <div className="quiz-navigation">
                <button
                    className="btn-secondary"
                    onClick={handlePrevious}
                    disabled={currentIndex === 0}
                >
                    ← Précédent
                </button>
                
                {currentIndex === questions.length - 1 ? (
                    <button
                        className="btn-primary"
                        onClick={handleSubmit}
                        disabled={submitting}
                    >
                        {submitting ? 'Soumission...' : 'Terminer le quiz'}
                    </button>
                ) : (
                    <button
                        className="btn-primary"
                        onClick={handleNext}
                    >
                        Suivant →
                    </button>
                )}
            </div>
        </div>
    );
};

// Fonction utilitaire pour afficher le type de question
const renderQuestionType = (type) => {
    const labels = {
        'QCM': 'QCM',
        'VraiFaux': 'Vrai / Faux',
        'Texte': 'Réponse libre'
    };
    return labels[type] || type;
};

export default QuizTake;