import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { quizService } from '../services/quizService';
import { subjectService } from '../services/subjectService';
import '../styles/global.css';

// ============================================================
// CONSTANTES ET HELPERS
// ============================================================

const TYPE_LABELS = {
    QCM: 'QCM (Choix multiple)',
    VraiFaux: 'Vrai / Faux',
    Texte: 'Réponse libre'
};

const DEFAULT_OPTIONS = [
    { id: null, contenu: '', est_correcte: false },
    { id: null, contenu: '', est_correcte: false },
    { id: null, contenu: '', est_correcte: false },
    { id: null, contenu: '', est_correcte: false }
];

const DEFAULT_QUESTION = {
    type: 'QCM',
    contenu: '',
    points: 1,
    options: DEFAULT_OPTIONS.map(opt => ({ ...opt })),
    correctOption: 0
};

// ============================================================
// HELPERS DE FORMATAGE
// ============================================================

const formatQuestionsForEdit = (questionsData = []) => {
    return questionsData.map(q => {
        if (q.type === "QCM" || q.type === "VraiFaux") {
            const options = (q.options || []).map(opt => ({
                id: opt.id || null,
                contenu: opt.contenu || '',
                est_correcte: Boolean(opt.est_correcte)
            }));

            // Compléter les options pour QCM
            while (options.length < 4 && q.type === "QCM") {
                options.push({ id: null, contenu: '', est_correcte: false });
            }

            const correctIndex = options.findIndex(opt => opt.est_correcte === true);

            return {
                id: q.id || null,
                type: q.type,
                contenu: q.contenu,
                points: q.points || 1,
                options,
                correctOption: correctIndex >= 0 ? correctIndex : 0
            };
        }

        // Question texte
        return {
            id: q.id || null,
            type: "Texte",
            contenu: q.contenu,
            points: q.points || 1,
            options: [],
            correctOption: null
        };
    });
};

const prepareQuestionsForSave = (questions) => {
    return questions.map(question => {
        let options = [];

        if (question.type === "QCM") {
            options = question.options
                .filter(opt => opt.contenu.trim() !== "")
                .map((opt, index) => ({
                    contenu: opt.contenu,
                    est_correcte: index === question.correctOption
                }));
        }

        if (question.type === "VraiFaux") {
            options = [
                { contenu: "Vrai", est_correcte: question.correctOption === 0 },
                { contenu: "Faux", est_correcte: question.correctOption === 1 }
            ];
        }

        return {
            id: question.id || null,
            type: question.type,
            contenu: question.contenu,
            points: question.points || 1,
            options
        };
    });
};

// ============================================================
// COMPOSANT PRINCIPAL
// ============================================================

const QuizCreate = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const sujetId = searchParams.get('sujet_id');
    const quizId = searchParams.get('quiz_id');
    const duplicateId = searchParams.get('duplicate');

    const [subject, setSubject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    // Mode du formulaire
    const mode = useMemo(() => {
        if (quizId) return 'edit';
        if (duplicateId) return 'duplicate';
        return 'create';
    }, [quizId, duplicateId]);

    // Données du quiz
    const [quizData, setQuizData] = useState({
        titre: '',
        description: ''
    });

    // Liste des questions
    const [questions, setQuestions] = useState([]);

    // Formulaire de question (état unifié)
    const [questionForm, setQuestionForm] = useState({
        isOpen: false,
        editingIndex: null,
        data: { ...DEFAULT_QUESTION }
    });

    // ============================================================
    // CHARGEMENT
    // ============================================================

    const loadSubject = useCallback(async () => {
        try {
            const response = await subjectService.getById(sujetId);
            if (response.success) {
                setSubject(response.sujet);
            }
        } catch (err) {
            console.error('Erreur chargement sujet:', err);
            setError('Erreur lors du chargement du sujet');
        }
    }, [sujetId]);

    const loadQuiz = useCallback(async (id, isDuplicate = false) => {
        try {
            const response = await quizService.getById(id);
            if (!response.success) {
                setError('Quiz non trouvé');
                return;
            }

            const quiz = response.quiz;
            setQuizData({
                titre: isDuplicate ? `${quiz.titre} (copie)` : quiz.titre,
                description: quiz.description || ''
            });
            setQuestions(formatQuestionsForEdit(quiz.questions || []));

            // Si c'est une édition, on précharge le sujet_id
            if (!isDuplicate && quiz.sujet_id) {
                // On garde le sujetId pour la redirection
                // Le sujet est déjà chargé via le paramètre d'URL
            }

        } catch (err) {
            console.error('Erreur chargement quiz:', err);
            setError('Erreur lors du chargement du quiz');
        }
    }, []);

    useEffect(() => {
        const init = async () => {
            setLoading(true);
            setError('');

            try {
                if (sujetId) {
                    await loadSubject();
                }

                if (quizId) {
                    await loadQuiz(quizId, false);
                } else if (duplicateId) {
                    await loadQuiz(duplicateId, true);
                }
            } catch (err) {
                console.error('Erreur initialisation:', err);
            } finally {
                setLoading(false);
            }
        };

        init();
    }, [sujetId, quizId, duplicateId, loadSubject, loadQuiz]);

    // ============================================================
    // GESTIONNAIRES D'ÉVÉNEMENTS
    // ============================================================

    const handleQuizChange = useCallback((e) => {
        const { name, value } = e.target;
        setQuizData(prev => ({ ...prev, [name]: value }));
    }, []);

    const handleQuestionChange = useCallback((e) => {
        const { name, value } = e.target;

        if (name === "type") {
            setQuestionForm(prev => ({
                ...prev,
                data: {
                    ...prev.data,
                    type: value,
                    options: value === "QCM" ? DEFAULT_OPTIONS.map(opt => ({ ...opt })) : [],
                    correctOption: 0
                }
            }));
        } else {
            setQuestionForm(prev => ({
                ...prev,
                data: { ...prev.data, [name]: value }
            }));
        }
    }, []);

    const handleOptionChange = useCallback((index, value) => {
        setQuestionForm(prev => {
            const newOptions = [...prev.data.options];
            newOptions[index] = { ...newOptions[index], contenu: value };
            return {
                ...prev,
                data: { ...prev.data, options: newOptions }
            };
        });
    }, []);

    // ============================================================
    // GESTION DU FORMULAIRE DE QUESTION
    // ============================================================

    const openQuestionForm = useCallback((index = null) => {
        setQuestionForm({
            isOpen: true,
            editingIndex: index,
            data: index !== null ? { ...questions[index] } : { ...DEFAULT_QUESTION }
        });
        setError('');
    }, [questions]);

    const closeQuestionForm = useCallback(() => {
        setQuestionForm({
            isOpen: false,
            editingIndex: null,
            data: { ...DEFAULT_QUESTION }
        });
        setError('');
    }, []);

    // ============================================================
    // CRUD QUESTIONS
    // ============================================================

    const addQuestion = useCallback(() => {
        const { data } = questionForm;
        
        // Validation
        if (!data.contenu.trim()) {
            setError('Le contenu de la question est requis');
            return;
        }

        if (data.type === 'QCM') {
            const hasEmptyOption = data.options.some(opt => !opt.contenu.trim());
            if (hasEmptyOption) {
                setError('Toutes les options doivent être remplies');
                return;
            }
        }

        // Ajout ou modification
        const newQuestion = { 
            ...data, 
            id: data.id || null,
            // S'assurer que les options sont bien formatées
            options: data.options.map(opt => ({ ...opt }))
        };
        
        if (questionForm.editingIndex !== null) {
            const updated = [...questions];
            updated[questionForm.editingIndex] = newQuestion;
            setQuestions(updated);
        } else {
            setQuestions([...questions, newQuestion]);
        }

        closeQuestionForm();
    }, [questionForm, questions, closeQuestionForm]);

    const removeQuestion = useCallback((index) => {
        if (!window.confirm('Supprimer cette question ?')) {
            return;
        }
        setQuestions(prev => prev.filter((_, i) => i !== index));
    }, []);

    // ============================================================
    // SAUVEGARDE
    // ============================================================

    const handleSubmit = useCallback(async (e) => {
        e.preventDefault();

        // Validation
        if (!quizData.titre.trim()) {
            setError('Le titre du quiz est requis');
            return;
        }

        if (questions.length === 0) {
            setError('Ajoutez au moins une question');
            return;
        }

        setSaving(true);
        setError('');

        try {
            const formattedQuestions = prepareQuestionsForSave(questions);

            let currentQuizId;

            if (mode === 'edit') {
                // Mise à jour du quiz
                const quizResponse = await quizService.update(quizId, {
                    titre: quizData.titre,
                    description: quizData.description || null
                });

                if (!quizResponse.success) {
                    throw new Error(quizResponse.message);
                }

                // Mise à jour des questions
                const questionsResponse = await quizService.updateQuestions(
                    parseInt(quizId),
                    formattedQuestions
                );

                if (!questionsResponse.success) {
                    throw new Error(questionsResponse.message || 'Erreur lors de la mise à jour des questions');
                }

                currentQuizId = parseInt(quizId);

            } else {
                // Création ou duplication
                const quizResponse = await quizService.create({
                    sujet_id: parseInt(sujetId),
                    titre: quizData.titre,
                    description: quizData.description || null
                });

                if (!quizResponse.success) {
                    throw new Error(quizResponse.message);
                }

                currentQuizId = quizResponse.data.id;

                // Ajout des questions
                for (const question of formattedQuestions) {
                    const qResponse = await quizService.addQuestion(currentQuizId, {
                        type: question.type,
                        contenu: question.contenu,
                        points: question.points
                    });

                    if (!qResponse.success) {
                        console.error('Erreur création question:', qResponse.message);
                        continue;
                    }

                    const questionId = qResponse.data.id;

                    // Ajout des options
                    if (question.type === 'QCM' || question.type === 'VraiFaux') {
                        for (const option of question.options || []) {
                            if (!option.contenu.trim()) continue;
                            
                            await quizService.addOption(questionId, {
                                contenu: option.contenu,
                                est_correcte: option.est_correcte
                            });
                        }
                    }
                }
            }

            navigate(`/subjects/${sujetId}/quiz`);

        } catch (err) {
            console.error('Erreur sauvegarde quiz:', err);
            setError(err.message || 'Erreur lors de la sauvegarde du quiz');
        } finally {
            setSaving(false);
        }
    }, [quizData, questions, mode, quizId, sujetId, navigate]);

    // ============================================================
    // RENDU
    // ============================================================

    const pageTitle = useMemo(() => {
        const titles = {
            edit: '✏️ Modifier le quiz',
            duplicate: '📋 Dupliquer le quiz',
            create: '🧠 Créer un quiz'
        };
        return titles[mode];
    }, [mode]);

    if (loading) {
        return <div className="loading">Chargement...</div>;
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>{pageTitle}</h1>
                <button 
                    className="btn-secondary" 
                    onClick={() => navigate(`/subjects/${sujetId}/quiz`)}
                >
                    ← Retour
                </button>
            </div>

            {error && <div className="alert error">{error}</div>}

            <form onSubmit={handleSubmit} className="quiz-create-form">
                {/* Informations du quiz */}
                <div className="form-section">
                    <h2>Informations du quiz</h2>
                    <div className="form-group">
                        <label htmlFor="quiz-titre">Titre *</label>
                        <input
                            id="quiz-titre"
                            type="text"
                            name="titre"
                            value={quizData.titre}
                            onChange={handleQuizChange}
                            placeholder="Titre du quiz"
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="quiz-description">Description</label>
                        <textarea
                            id="quiz-description"
                            name="description"
                            value={quizData.description}
                            onChange={handleQuizChange}
                            placeholder="Description du quiz (optionnel)"
                            rows="2"
                        />
                    </div>
                    {subject && (
                        <div className="form-group">
                            <label>Sujet</label>
                            <input type="text" value={subject.titre} disabled />
                        </div>
                    )}
                </div>

                {/* Liste des questions */}
                <div className="form-section">
                    <div className="section-header">
                        <h2>Questions ({questions.length})</h2>
                        <button
                            type="button"
                            className="btn-primary"
                            onClick={() => openQuestionForm(null)}
                        >
                            + Ajouter une question
                        </button>
                    </div>

                    {questions.length === 0 ? (
                        <p className="empty-text">Aucune question pour le moment</p>
                    ) : (
                        <div className="questions-list">
                            {questions.map((q, index) => (
                                <div key={q.id || index} className="question-item">
                                    <div className="question-info">
                                        <span className="question-number">Q{index + 1}</span>
                                        <span className="question-type">{TYPE_LABELS[q.type]}</span>
                                        <span className="question-content">{q.contenu}</span>
                                        <span className="question-points">
                                            {q.points} pt{q.points > 1 ? 's' : ''}
                                        </span>
                                        {q.type === 'QCM' && (
                                            <span className="question-options-preview">
                                                Options: {q.options.map(o => o.contenu).filter(Boolean).join(', ')}
                                            </span>
                                        )}
                                    </div>
                                    <div className="question-actions">
                                        <button
                                            type="button"
                                            className="btn-edit"
                                            onClick={() => openQuestionForm(index)}
                                            aria-label="Modifier la question"
                                        >
                                            ✏️
                                        </button>
                                        <button
                                            type="button"
                                            className="btn-delete"
                                            onClick={() => removeQuestion(index)}
                                            aria-label="Supprimer la question"
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Formulaire d'ajout de question */}
                {questionForm.isOpen && (
                    <div className="form-section question-form">
                        <h3>
                            {questionForm.editingIndex !== null ? 'Modifier la question' : 'Nouvelle question'}
                        </h3>
                        
                        <div className="form-group">
                            <label htmlFor="question-type">Type de question</label>
                            <select
                                id="question-type"
                                name="type"
                                value={questionForm.data.type}
                                onChange={handleQuestionChange}
                            >
                                <option value="QCM">QCM (Choix multiple)</option>
                                <option value="VraiFaux">Vrai / Faux</option>
                                <option value="Texte">Réponse libre</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="question-contenu">Contenu de la question *</label>
                            <input
                                id="question-contenu"
                                type="text"
                                name="contenu"
                                value={questionForm.data.contenu}
                                onChange={handleQuestionChange}
                                placeholder="Écrivez votre question"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="question-points">Points</label>
                            <input
                                id="question-points"
                                type="number"
                                name="points"
                                value={questionForm.data.points}
                                onChange={handleQuestionChange}
                                min="1"
                                max="10"
                            />
                        </div>

                        {/* Options QCM */}
                        {questionForm.data.type === 'QCM' && (
                            <div className="options-group">
                                <label>Options</label>
                                {questionForm.data.options.map((opt, idx) => (
                                    <div key={idx} className="option-row">
                                        <input
                                            type="text"
                                            value={opt.contenu}
                                            onChange={(e) => handleOptionChange(idx, e.target.value)}
                                            placeholder={`Option ${idx + 1}`}
                                        />
                                        <label className="correct-label">
                                            <input
                                                type="radio"
                                                name="correctOption"
                                                checked={questionForm.data.correctOption === idx}
                                                onChange={() => setQuestionForm(prev => ({
                                                    ...prev,
                                                    data: { ...prev.data, correctOption: idx }
                                                }))}
                                            />
                                            Bonne réponse
                                        </label>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Vrai/Faux */}
                        {questionForm.data.type === 'VraiFaux' && (
                            <div className="options-group">
                                <label>Bonne réponse</label>
                                <div className="vf-options">
                                    <label>
                                        <input
                                            type="radio"
                                            name="vfAnswer"
                                            checked={questionForm.data.correctOption === 0}
                                            onChange={() => setQuestionForm(prev => ({
                                                ...prev,
                                                data: { ...prev.data, correctOption: 0 }
                                            }))}
                                        />
                                        Vrai
                                    </label>
                                    <label>
                                        <input
                                            type="radio"
                                            name="vfAnswer"
                                            checked={questionForm.data.correctOption === 1}
                                            onChange={() => setQuestionForm(prev => ({
                                                ...prev,
                                                data: { ...prev.data, correctOption: 1 }
                                            }))}
                                        />
                                        Faux
                                    </label>
                                </div>
                            </div>
                        )}

                        <div className="modal-actions">
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={closeQuestionForm}
                            >
                                Annuler
                            </button>
                            <button
                                type="button"
                                className="btn-primary"
                                onClick={addQuestion}
                            >
                                {questionForm.editingIndex !== null ? 'Modifier' : 'Ajouter'}
                            </button>
                        </div>
                    </div>
                )}

                <div className="form-actions">
                    <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => navigate(`/subjects/${sujetId}/quiz`)}
                    >
                        Annuler
                    </button>
                    <button
                        type="submit"
                        className="btn-primary"
                        disabled={saving || questions.length === 0}
                    >
                        {saving ? 'Sauvegarde...' : 
                         mode === 'edit' ? 'Modifier le quiz' :
                         mode === 'duplicate' ? 'Dupliquer le quiz' :
                         'Créer le quiz'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default QuizCreate;