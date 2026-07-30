import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { quizService } from '../services/quizService';
import '../styles/global.css';

const QuizResult = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [reponses, setReponses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [score, setScore] = useState(0);
    const [totalQuestions, setTotalQuestions] = useState(0);
    const [bonnesReponses, setBonnesReponses] = useState(0);
    const [evaluationEnCours, setEvaluationEnCours] = useState(false);

    // Récupérer les données du state (passé depuis QuizTake)
    const state = location.state || {};
    const quizId = state.quizId || location.pathname.split('/')[2];
    const sessionId = state.sessionId;

    useEffect(() => {
        loadReponses();
    }, []);

    const loadReponses = async () => {
        setLoading(true);
        try {
            const response = await quizService.getReponses(quizId, sessionId);
            
            if (response.success) {
                setReponses(response.reponses);
                
                const total = response.reponses.length;
                const bonnes = response.reponses.filter(r => r.reponse_utilisateur?.est_correcte).length;
                
                setTotalQuestions(total);
                setBonnesReponses(bonnes);
                setScore(total > 0 ? Math.round((bonnes / total) * 100) : 0);
            } else {
                setError('Erreur lors du chargement des réponses');
            }
        } catch (err) {
            console.error('Erreur chargement réponses:', err);
            setError('Erreur lors du chargement des réponses');
        } finally {
            setLoading(false);
        }
    };

    // ✅ AUTO-ÉVALUATION
    const handleAutoEvaluate = async (questionId, estCorrecte) => {
        if (evaluationEnCours) return;
        setEvaluationEnCours(true);
        setError('');

        try {
            // 1. Mettre à jour en base
            await quizService.autoEvaluate(quizId, questionId, sessionId, estCorrecte);
            
            // 2. Mettre à jour l'état local
            const newReponses = reponses.map(q => {
                if (q.question_id === questionId) {
                    return {
                        ...q,
                        reponse_utilisateur: {
                            ...q.reponse_utilisateur,
                            est_correcte: estCorrecte,
                            auto_evalue: 1
                        }
                    };
                }
                return q;
            });
            setReponses(newReponses);
            
            // 3. Recalculer le score
            const total = newReponses.length;
            const bonnes = newReponses.filter(q => q.reponse_utilisateur?.est_correcte).length;
            setBonnesReponses(bonnes);
            setScore(total > 0 ? Math.round((bonnes / total) * 100) : 0);
            
        } catch (err) {
            console.error('Erreur auto-évaluation:', err);
            setError('Erreur lors de l\'auto-évaluation');
        } finally {
            setEvaluationEnCours(false);
        }
    };

    const getTypeLabel = (type) => {
        const labels = {
            'QCM': 'QCM',
            'VraiFaux': 'Vrai / Faux',
            'Texte': 'Réponse libre'
        };
        return labels[type] || type;
    };

    // ✅ RENDU DES RÉPONSES
    const renderReponse = (question) => {
        const reponse = question.reponse_utilisateur;
        
        if (!reponse) {
            return <span className="non-repondu">❌ Aucune réponse</span>;
        }

        // QCM
        if (question.type === 'QCM') {
            return (
                <div className="reponse-detail">
                    <span className={`reponse-choix ${reponse.est_correcte ? 'correct' : 'incorrect'}`}>
                        {reponse.option_texte || 'Aucune option sélectionnée'}
                        {reponse.est_correcte ? ' ✅' : ' ❌'}
                    </span>
                    {!reponse.est_correcte && question.bonne_reponse && (
                        <span className="bonne-reponse">
                            ✓ Bonne réponse : {question.bonne_reponse}
                        </span>
                    )}
                </div>
            );
        }

        // VraiFaux
        if (question.type === 'VraiFaux') {
            return (
                <div className="reponse-detail">
                    <span className={`reponse-choix ${reponse.est_correcte ? 'correct' : 'incorrect'}`}>
                        {reponse.option_texte || 'Aucune option sélectionnée'}
                        {reponse.est_correcte ? ' ✅' : ' ❌'}
                    </span>
                    {!reponse.est_correcte && question.bonne_reponse && (
                        <span className="bonne-reponse">
                            ✓ Bonne réponse : {question.bonne_reponse}
                        </span>
                    )}
                </div>
            );
        }

        // ✅ TEXTE - AVEC AUTO-ÉVALUATION
        if (question.type === 'Texte') {
            const texte = reponse.texte_saisi || reponse.valeur_saisie;
            const estEvaluee = reponse.auto_evalue === 1;

            return (
                <div className="reponse-detail">
                    <div className="reponse-texte-utilisateur">
                        <strong>Votre réponse :</strong>
                        <span className="texte-saisi">
                            {texte || '❌ Aucune réponse fournie'}
                        </span>
                    </div>
                    
                    {/* ✅ Si déjà évaluée */}
                    {estEvaluee && (
                        <span className={`reponse-statut ${reponse.est_correcte ? 'correct' : 'incorrect'}`}>
                            {reponse.est_correcte ? '✅ Bonne réponse (auto-évaluée)' : '❌ Mauvaise réponse (auto-évaluée)'}
                        </span>
                    )}
                    
                    {/* ✅ Si pas encore évaluée */}
                    {!estEvaluee && (
                        <div className="auto-evaluation">
                            <p className="auto-evaluation-text">
                                🤔 Comment évalues-tu ta réponse ?
                            </p>
                            <div className="auto-evaluation-buttons">
                                <button 
                                    className="btn-auto-correct"
                                    onClick={() => handleAutoEvaluate(question.question_id, true)}
                                    disabled={evaluationEnCours}
                                >
                                    ✅ Bonne réponse
                                </button>
                                <button 
                                    className="btn-auto-incorrect"
                                    onClick={() => handleAutoEvaluate(question.question_id, false)}
                                    disabled={evaluationEnCours}
                                >
                                    ❌ Mauvaise réponse
                                </button>
                            </div>
                        </div>
                    )}
                    
                    {question.bonne_reponse && (
                        <div className="bonne-reponse">
                            <strong>Réponse de référence :</strong> {question.bonne_reponse}
                        </div>
                    )}
                </div>
            );
        }

        return null;
    };

    if (loading) {
        return <div className="loading">Chargement des résultats...</div>;
    }

    if (error) {
        return <div className="alert error">{error}</div>;
    }

    const percentage = totalQuestions > 0 ? Math.round((bonnesReponses / totalQuestions) * 100) : 0;
    const isSuccess = percentage >= 60;

    return (
        <div className="quiz-result-container">
            <div className="quiz-result-card">
                {/* En-tête */}
                <div className="result-header">
                    <div className="result-icon">{isSuccess ? '🎉' : '📚'}</div>
                    <h1>{isSuccess ? 'Bravo !' : 'Continue à t\'entraîner !'}</h1>
                    <div className="result-score">
                        <span className="score-number">{percentage}%</span>
                        <span className="score-details">
                            {bonnesReponses} / {totalQuestions} bonnes réponses
                        </span>
                    </div>
                </div>

                {/* Barre de progression */}
                <div className="result-progress">
                    <div 
                        className="result-progress-fill"
                        style={{ width: `${percentage}%` }}
                    ></div>
                </div>

                {/* Détail des réponses */}
                <div className="reponses-list">
                    <h3>📋 Détail des réponses</h3>
                    {reponses.map((q, index) => (
                        <div key={q.question_id} className="reponse-item">
                            <div className="reponse-item-header">
                                <span className="question-number">Question {index + 1}</span>
                                <span className="question-type">{getTypeLabel(q.type)}</span>
                                <span className="question-points">{q.points} pt{q.points > 1 ? 's' : ''}</span>
                            </div>
                            <div className="question-contenu">
                                {q.contenu}
                            </div>
                            <div className="reponse-utilisateur">
                                {renderReponse(q)}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Actions */}
                <div className="result-actions">
                    <button 
                        className="btn-primary"
                        onClick={() => navigate(`/subjects`)}
                    >
                        📁 Retour aux sujets
                    </button>
                    <button 
                        className="btn-secondary"
                        onClick={() => navigate(`/quiz/${quizId}/take`)}
                    >
                        🔄 Refaire le quiz
                    </button>
                </div>
            </div>
        </div>
    );
};

export default QuizResult;