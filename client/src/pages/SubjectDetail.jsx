import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { subjectService } from '../services/subjectService';
import { noteService } from '../services/noteService';
import { courseService } from '../services/courseService';
import { quizService } from '../services/quizService';
import '../styles/global.css';

const SubjectDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();
    
    const [subject, setSubject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [stats, setStats] = useState({
        notes: 0,
        courses: 0,
        quiz: 0
    });

    useEffect(() => {
        loadSubjectData();
    }, [id]);

    const loadSubjectData = async () => {
        setLoading(true);
        setError('');
        try {
            // Charger le sujet
            const subjectRes = await subjectService.getById(id);
            if (subjectRes.success) {
                setSubject(subjectRes.sujet);
            } else {
                setError('Sujet non trouvé');
                return;
            }

            // Charger les statistiques
            const [notesRes, coursesRes] = await Promise.all([
                noteService.getBySujet(id, 1, 100),
                courseService.getBySujet(id, 1, 100),
            ]);

            let quizRes = { success: false, quiz: [] };
            try {
                quizRes = await quizService.getBySujet(id);
            } catch (err) {
                console.error('Erreur chargement quiz:', err);
            }
            
            setStats({
                notes: notesRes.success ? notesRes.notes?.length || 0 : 0,
                courses: coursesRes.success ? coursesRes.cours?.length || 0 : 0,
                quiz: quizRes.success ? quizRes.quiz?.length || 0 : 0
            });

        } catch (err) {
            console.error('Erreur chargement sujet:', err);
            setError('Erreur lors du chargement du sujet');
        } finally {
            setLoading(false);
        }
    };

    const handleBack = () => {
        navigate('/subjects');
    };

    // Vérifier si on est sur un sous-onglet
    const isActiveTab = (path) => {
        return location.pathname === `/subjects/${id}${path}`;
    };

    if (loading) {
        return <div className="loading">Chargement du sujet...</div>;
    }

    if (error || !subject) {
        return (
            <div className="page-container">
                <div className="alert error">{error || 'Sujet non trouvé'}</div>
                <button className="btn-secondary" onClick={handleBack}>
                    ← Retour aux sujets
                </button>
            </div>
        );
    }

    return (
        <div className="subject-detail-container">
            {/* En-tête */}
            <div className="subject-detail-header">
                <button className="btn-back" onClick={handleBack}>
                    ← Retour aux sujets
                </button>
                <div className="subject-detail-title">
                    <h1>{subject.titre}</h1>
                    {subject.est_protege === 1 && (
                        <span className="subject-protected-badge">🔒 Protégé</span>
                    )}
                </div>
                {subject.description && (
                    <p className="subject-detail-description">{subject.description}</p>
                )}
            </div>

            {/* Statistiques */}
            <div className="subject-stats">
                <div className="stat-card-mini">
                    <span className="stat-number">{stats.notes}</span>
                    <span className="stat-label">📝 Notes</span>
                </div>
                <div className="stat-card-mini">
                    <span className="stat-number">{stats.courses}</span>
                    <span className="stat-label">📚 Cours</span>
                </div>
                <div className="stat-card-mini">
                    <span className="stat-number">{stats.quiz}</span>
                    <span className="stat-label">🧠 Quiz</span>
                </div>
            </div>

            {/* Onglets */}
            <div className="subject-tabs">
                <Link 
                    to={`/subjects/${id}/notes`}
                    className={`tab-link ${isActiveTab('/notes') ? 'active' : ''}`}
                >
                    📝 Notes
                </Link>
                <Link 
                    to={`/subjects/${id}/courses`}
                    className={`tab-link ${isActiveTab('/courses') ? 'active' : ''}`}
                >
                    📚 Cours
                </Link>
                <Link 
                    to={`/subjects/${id}/quiz`}
                    className={`tab-link ${isActiveTab('/quiz') ? 'active' : ''}`}
                >
                    🧠 Quiz
                </Link>
            </div>

            {/* Contenu des onglets */}
            <div className="subject-tab-content">
                <Outlet />
            </div>
        </div>
    );
};

export default SubjectDetail;