import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { quizService } from '../services/quizService';
import { subjectService } from '../services/subjectService';
import '../styles/global.css';

const QuizCreate = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const sujetId = searchParams.get('sujet_id');
    const quizId = searchParams.get('quiz_id');
    const duplicateId = searchParams.get('duplicate');
    const { user } = useAuth();
    
    const [subject, setSubject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isDuplicating, setIsDuplicating] = useState(false);
    
    // Données du quiz
    const [quizData, setQuizData] = useState({
        titre: '',
        description: ''
    });
    
    // Liste des questions
    const [questions, setQuestions] = useState([]);
    const [currentQuestion, setCurrentQuestion] = useState({
        type: 'QCM',
        contenu: '',
        points: 1,
        options: [
            { id: null, contenu: '', est_correcte: false },
            { id: null, contenu: '', est_correcte: false },
            { id: null, contenu: '', est_correcte: false },
            { id: null, contenu: '', est_correcte: false }
        ],
        correctOption: 0
    });
    const [editingIndex, setEditingIndex] = useState(null);
    const [showQuestionForm, setShowQuestionForm] = useState(false);

    // Charger le sujet
    useEffect(() => {
        if (sujetId) {
            loadSubject();
        }
        if (quizId) {
            loadQuizForEdit();
        } else if (duplicateId) {
            loadQuizForDuplicate();
        }
    }, [sujetId, quizId, duplicateId]);

    const loadSubject = async () => {
        setLoading(true);
        try {
            const response = await subjectService.getById(sujetId);
            if (response.success) {
                setSubject(response.sujet);
            }
        } catch (err) {
            setError('Erreur lors du chargement du sujet');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // Formater les questions pour l'édition
    const formatQuestionsForEdit = (questionsData) => {
        return (questionsData || []).map(q => {
            // QCM et Vrai/Faux uniquement
            if (q.type === "QCM" || q.type === "VraiFaux") {
                const options = (q.options || []).map(opt => ({
                    id: opt.id || null,
                    contenu: opt.contenu || '',
                    est_correcte: Number(opt.est_correcte) === 1
                }));
                while (options.length < 4 && q.type === "QCM") {
                    options.push({
                        id:null,
                        contenu:'',
                        est_correcte:false
                    });
                }
                const correctIndex = options.findIndex(
                    opt => opt.est_correcte === true
                );
                return {
                    id:q.id || null,
                    type:q.type,
                    contenu:q.contenu,
                    points:q.points || 1,
                    options,
                    correctOption:
                        correctIndex >=0 ? correctIndex : 0
                };
            }

            // Question texte
            return {
                id:q.id || null,
                type:"Texte",
                contenu:q.contenu,
                points:q.points || 1,
                options:[],
                correctOption:null
            };

        });
    };

    // Charger un quiz pour édition
    const loadQuizForEdit = async () => {
        setLoading(true);
        try {
            const response = await quizService.getById(quizId);
            if (response.success) {
                const quiz = response.quiz;
                setQuizData({
                    titre: quiz.titre,
                    description: quiz.description || ''
                });
                setQuestions(formatQuestionsForEdit(quiz.questions || []));
                setIsEditing(true);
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

    // Charger un quiz pour duplication
    const loadQuizForDuplicate = async () => {
        setLoading(true);
        try {
            const response = await quizService.getById(duplicateId);
            if (response.success) {
                const quiz = response.quiz;
                setQuizData({
                    titre: `${quiz.titre} (copie)`,
                    description: quiz.description || ''
                });
                setQuestions(formatQuestionsForEdit(quiz.questions || []));
                setIsDuplicating(true);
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

    // Gestion des champs du quiz
    const handleQuizChange = (e) => {
        const { name, value } = e.target;
        setQuizData({ ...quizData, [name]: value });
    };

    // Gestion des champs de la question courante
    const handleQuestionChange = (e) => {
        const { name, value } = e.target;

        if (name === "type") {

            setCurrentQuestion({
                ...currentQuestion,
                type: value,
                options: value === "QCM" ? [
                    { id: null, contenu: '', est_correcte: false },
                    { id: null, contenu: '', est_correcte: false },
                    { id: null, contenu: '', est_correcte: false },
                    { id: null, contenu: '', est_correcte: false }
                ] : [],
                correctOption: 0
            });

        } else {
            setCurrentQuestion({
                ...currentQuestion,
                [name]: value
            });
        }
    };

    // Gestion des options
    const handleOptionChange = (index, value) => {
        const newOptions = [...currentQuestion.options];
        newOptions[index] = { ...newOptions[index], contenu: value };
        setCurrentQuestion({ ...currentQuestion, options: newOptions });
    };

    // Ajouter une question à la liste
    const addQuestion = () => {
        if (!currentQuestion.contenu.trim()) {
            setError('Le contenu de la question est requis');
            return;
        }

        if (currentQuestion.type === 'QCM') {
            const hasEmptyOption = currentQuestion.options.some(opt => !opt.contenu.trim());
            if (hasEmptyOption) {
                setError('Toutes les options doivent être remplies');
                return;
            }
        }

        const newQuestion = {
            ...currentQuestion,
            id: currentQuestion.id || null
        };
        if (editingIndex !== null) {
            const updatedQuestions = [...questions];
            updatedQuestions[editingIndex] = newQuestion;
            setQuestions(updatedQuestions);
            setEditingIndex(null);
        } else {
            setQuestions([...questions, newQuestion]);
        }
        
        // Réinitialiser le formulaire
        setCurrentQuestion({
            type: 'QCM',
            contenu: '',
            points: 1,
            options: [
                { id: null, contenu: '', est_correcte: false },
                { id: null, contenu: '', est_correcte: false },
                { id: null, contenu: '', est_correcte: false },
                { id: null, contenu: '', est_correcte: false }
            ],
            correctOption: 0
        });
        setShowQuestionForm(false);
        setError('');
    };

    // Modifier une question existante
    const editQuestion = (index) => {
        setCurrentQuestion(questions[index]);
        setEditingIndex(index);
        setShowQuestionForm(true);
    };

    // Supprimer une question
    const removeQuestion = (index) => {
        const updated = [...questions];
        updated.splice(index, 1);
        setQuestions(updated);
    };


    const prepareQuestionsForSave = () => {
        return questions.map(question => {
            let options = [];
            if(question.type === "QCM") {
                options = question.options
                    .filter(option => option.contenu.trim() !== "")
                    .map((option,index)=>({
                        contenu: option.contenu,
                        est_correcte: index === question.correctOption
                    }));
            }

            if(question.type === "VraiFaux") {
                options = [
                    {
                        contenu:"Vrai",
                        est_correcte:
                            question.correctOption === 0
                    },
                    {
                        contenu:"Faux",
                        est_correcte:
                            question.correctOption === 1
                    }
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

    // Créer ou modifier le quiz
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!quizData.titre.trim()) {
            setError('Le titre du quiz est requis');
            const formattedQuestions = prepareQuestionsForSave();
            return;
        }

        if (questions.length === 0) {
            setError('Ajoutez au moins une question');
            return;
        }

        setSaving(true);
        setError('');

        try {
            let currentQuizId;

            // CAS 1 : MODIFICATION D'UN QUIZ EXISTANT
            if (isEditing) {

                const quizResponse =
                    await quizService.update(quizId,{
                        titre: quizData.titre,
                        description: quizData.description || null
                    });

                if(!quizResponse.success){
                    setError(quizResponse.message);
                    setSaving(false);
                    return;
                }
                currentQuizId = parseInt(quizId);

                // Mise à jour des questions
                const preparedQuestions = prepareQuestionsForSave();

                const questionsResponse =
                    await quizService.updateQuestions(
                        currentQuizId,
                        preparedQuestions
                        );
                if(!questionsResponse.success){
                    setError(
                        questionsResponse.message || "Erreur lors de la mise à jour des questions"
                    );
                    return;
                }
            }

            // CAS 2 : DUPLICATION

            else if (isDuplicating) {
                const quizResponse =
                    await quizService.create({
                        sujet_id: parseInt(sujetId),
                        titre: quizData.titre,
                        description: quizData.description || null
                    });

                if (!quizResponse.success) {
                    setError(quizResponse.message);
                    return;
                }
                currentQuizId = quizResponse.data.id;

                // Création des nouvelles questions
                for (const question of formattedQuestions) {
                    const qResponse =
                        await quizService.addQuestion(
                            currentQuizId,
                            {
                                type: question.type,
                                contenu: question.contenu,
                                points: question.points
                            }
                        );

                    if (!qResponse.success)
                        continue;
                        const questionId =
                        qResponse.data.id;

                    if (
                        question.type === "QCM" ||
                        question.type === "VraiFaux"
                    ){

                        for(
                            const option of question.options || []
                        ){
                            if(!option.contenu.trim()){
                                continue;
                            }
                            await quizService.addOption(
                                questionId,
                                {
                                    contenu: option.contenu,
                                    est_correcte: option.est_correcte
                                }
                            );
                        }
                    }
                }
            }

            // CAS 3 : NOUVEAU QUIZ

            else {

                const quizResponse =
                    await quizService.create({
                        sujet_id: parseInt(sujetId),
                        titre: quizData.titre,
                        description: quizData.description || null
                    });

                if (!quizResponse.success) {
                    setError(quizResponse.message);
                    return;
                }

                currentQuizId =
                    quizResponse.data.id;

                for (const question of formattedQuestions) {

                    const qResponse =
                        await quizService.addQuestion(
                            currentQuizId,
                            {
                                type: question.type,
                                contenu: question.contenu,
                                points: question.points
                            }
                        );

                    if (!qResponse.success)
                        continue;

                    const questionId =
                        qResponse.data.id;

                    if (
                        question.type === "QCM" ||
                        question.type === "VraiFaux"
                    ) {

                        for(
                            const option of question.options || []
                        ){
                            if(!option.contenu.trim()){
                                continue;
                            }

                            await quizService.addOption(
                                questionId,
                                {
                                    contenu: option.contenu,
                                    est_correcte: option.est_correcte
                                }
                            );
                        }
                    }
                }
            }

            navigate(
                `/subjects/${sujetId}/quiz`
            );

        } catch(err) {
            console.error(
                "Erreur sauvegarde quiz:",
                err
            );

            setError(
                err.response?.data?.message ||
                "Erreur lors de la sauvegarde"
            );

        } finally {
            setSaving(false);
        }
    };

    const getTypeLabel = (type) => {
        const labels = {
            'QCM': 'QCM (Choix multiple)',
            'VraiFaux': 'Vrai / Faux',
            'Texte': 'Réponse libre'
        };
        return labels[type] || type;
    };

    if (loading) {
        return <div className="loading">Chargement...</div>;
    }

    const pageTitle = isEditing ? '✏️ Modifier le quiz' : 
                      isDuplicating ? '📋 Dupliquer le quiz' : 
                      '🧠 Créer un quiz';

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>{pageTitle}</h1>
                <button className="btn-secondary" onClick={() => navigate(`/subjects/${sujetId}/quiz`)}>
                    ← Retour
                </button>
            </div>

            {error && <div className="alert error">{error}</div>}

            <form onSubmit={handleSubmit} className="quiz-create-form">
                {/* Infos du quiz */}
                <div className="form-section">
                    <h2>Informations du quiz</h2>
                    <div className="form-group">
                        <label>Titre *</label>
                        <input
                            type="text"
                            name="titre"
                            value={quizData.titre}
                            onChange={handleQuizChange}
                            placeholder="Titre du quiz"
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Description</label>
                        <textarea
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
                            onClick={() => {
                                setEditingIndex(null);
                                setCurrentQuestion({
                                    type: 'QCM',
                                    contenu: '',
                                    points: 1,
                                    options: [
                                        { id: null, contenu: '', est_correcte: false },
                                        { id: null, contenu: '', est_correcte: false },
                                        { id: null, contenu: '', est_correcte: false },
                                        { id: null, contenu: '', est_correcte: false }
                                    ],
                                    correctOption: 0
                                });
                                setShowQuestionForm(true);
                            }}
                        >
                            + Ajouter une question
                        </button>
                    </div>

                    {questions.length === 0 ? (
                        <p className="empty-text">Aucune question pour le moment</p>
                    ) : (
                        <div className="questions-list">
                            {questions.map((q, index) => (
                                <div key={index} className="question-item">
                                    <div className="question-info">
                                        <span className="question-number">Q{index + 1}</span>
                                        <span className="question-type">{getTypeLabel(q.type)}</span>
                                        <span className="question-content">{q.contenu}</span>
                                        <span className="question-points">{q.points} pt{q.points > 1 ? 's' : ''}</span>
                                        {q.type === 'QCM' && (
                                            <span className="question-options-preview">
                                                Options: {q.options.map(o => o.contenu).filter(o => o).join(', ')}
                                            </span>
                                        )}
                                    </div>
                                    <div className="question-actions">
                                        <button
                                            type="button"
                                            className="btn-edit"
                                            onClick={() => editQuestion(index)}
                                        >
                                            ✏️
                                        </button>
                                        <button
                                            type="button"
                                            className="btn-delete"
                                            onClick={() => removeQuestion(index)}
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
                {showQuestionForm && (
                    <div className="form-section question-form">
                        <h3>{editingIndex !== null ? 'Modifier la question' : 'Nouvelle question'}</h3>
                        
                        <div className="form-group">
                            <label>Type de question</label>
                            <select
                                name="type"
                                value={currentQuestion.type}
                                onChange={handleQuestionChange}
                            >
                                <option value="QCM">QCM (Choix multiple)</option>
                                <option value="VraiFaux">Vrai / Faux</option>
                                <option value="Texte">Réponse libre</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Contenu de la question *</label>
                            <input
                                type="text"
                                name="contenu"
                                value={currentQuestion.contenu}
                                onChange={handleQuestionChange}
                                placeholder="Écrivez votre question"
                            />
                        </div>

                        <div className="form-group">
                            <label>Points</label>
                            <input
                                type="number"
                                name="points"
                                value={currentQuestion.points}
                                onChange={handleQuestionChange}
                                min="1"
                                max="10"
                            />
                        </div>

                        {/* Options QCM */}
                        {currentQuestion.type === 'QCM' && (
                            <div className="options-group">
                                <label>Options</label>
                                {currentQuestion.options.map((opt, idx) => (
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
                                                checked={currentQuestion.correctOption === idx}
                                                onChange={() => setCurrentQuestion({ ...currentQuestion, correctOption: idx })}
                                            />
                                            Bonne réponse
                                        </label>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Vrai/Faux */}
                        {currentQuestion.type === 'VraiFaux' && (
                            <div className="options-group">
                                <label>Bonne réponse</label>
                                <div className="vf-options">
                                    <label>
                                        <input
                                            type="radio"
                                            name="vfAnswer"
                                            checked={currentQuestion.correctOption === 0}
                                            onChange={() => setCurrentQuestion({ ...currentQuestion, correctOption: 0 })}
                                        />
                                        Vrai
                                    </label>
                                    <label className="option-label">
                                        <input
                                            type="radio"
                                            name="vfAnswer"
                                            checked={currentQuestion.correctOption === 1}
                                            onChange={() => setCurrentQuestion({ ...currentQuestion, correctOption: 1 })}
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
                                onClick={() => {
                                    setShowQuestionForm(false);
                                    setEditingIndex(null);
                                    setError('');
                                }}
                            >
                                Annuler
                            </button>
                            <button
                                type="button"
                                className="btn-primary"
                                onClick={addQuestion}
                            >
                                {editingIndex !== null ? 'Modifier' : 'Ajouter'}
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
                        {saving ? 'Sauvegarde...' : isEditing ? 'Modifier le quiz' : isDuplicating ? 'Dupliquer le quiz' : 'Créer le quiz'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default QuizCreate;