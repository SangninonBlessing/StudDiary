import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { subjectService } from '../services/subjectService';
import { noteService } from '../services/noteService';
import { courseService } from '../services/courseService';
import { quizService } from '../services/quizService';
import { goalService } from '../services/goalService';
import '../styles/dashboard.css';

const Dashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        sujets: 0,
        notes: 0,
        quiz: 0,
        cours: 0,
        objectifs: 0,
        objectifsAtteints: 0,
    });
    const [dailyGoal, setDailyGoal] = useState(null);
    const [recentSubjects, setRecentSubjects] = useState([]);
    const [recentNotes, setRecentNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        loadDashboardData();
        loadDailyGoal();
    }, []);

    const loadDashboardData = async () => {
        setLoading(true);
        try {
            // TOUT EN PARALLÈLE
            const [subjectsRes, notesRes, coursesRes, quizRes, goalsRes] = await Promise.all([
                subjectService.getAll(),
                noteService.getAll(1, 100),
                courseService.getAll(1, 100),
                quizService.getAll(1, 100),
                goalService.getAll()
            ]);

            // SUJETS 
            if (subjectsRes.success) {
                setStats(prev => ({ ...prev, sujets: subjectsRes.sujets.length }));
                setRecentSubjects(subjectsRes.sujets.slice(0, 3));
            }

            // NOTES
            if (notesRes.success) {
                const notes = notesRes.notes || [];
                setStats(prev => ({ 
                    ...prev, 
                    notes: notes.length,
                }));
                setRecentNotes(notes.slice(0, 3));
            }

            // COURS
            if (coursesRes.success) {
                setStats(prev => ({ 
                    ...prev, 
                    cours: coursesRes.cours?.length || 0 
                }));
            }

            // QUIZ
            if (quizRes.success) {
                const quizs = quizRes.quiz || quizRes.data || [];
                setStats(prev => ({ 
                    ...prev, 
                    quiz: quizs.length 
                }));
            }

            // OBJECTIFS
            if (goalsRes.success) {
                const goals = goalsRes.goals || [];
                const termines = goals.filter(g => g.statut === 'TERMINE').length;
                setStats(prev => ({ 
                    ...prev, 
                    objectifs: goals.length,
                    objectifsAtteints: termines
                }));
            }

        } catch (error) {
            console.error('Erreur chargement dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadDailyGoal = async () => {
        try {
            const response = await goalService.getDaily();
            if (response.success && response.goal) {
                setDailyGoal(response.goal);
            }
        } catch (error) {
            console.error('Erreur chargement objectif du jour:', error);
        }
    };

    // Calcul du pourcentage des objectifs
    const progressPercent = stats.objectifs > 0 
        ? Math.round((stats.objectifsAtteints / stats.objectifs) * 100) 
        : 0;

    
    if (loading) {
        return <div className="loading">Chargement de votre tableau de bord...</div>;
    }

    return (
        <div className="dashboard-modern">
            {/* En-tête */}
            <div className="dashboard-header-modern">
                <div>
                    <h1 className="dashboard-title">Bonjour, {user?.nom} !</h1>
                    <p className="dashboard-subtitle">Bienvenue dans votre tableau de bord personnel !</p>
                </div>
            </div>

            {/* Statistiques */}
            <div className="stats-grid">
                <div className="stat-card-modern">
                    <div className="stat-icon">📁</div>
                    <div className="stat-content">
                        <div className="stat-value">{stats.sujets}</div>
                        <div className="stat-label">Sujets</div>
                    </div>
                </div>
                <div className="stat-card-modern stat-card-rose">
                    <div className="stat-icon">📝</div>
                    <div className="stat-content">
                        <div className="stat-value">{stats.notes}</div>
                        <div className="stat-label">Notes</div>
                    </div>
                </div>
                <div className="stat-card-modern stat-card-amethyst">
                    <div className="stat-icon">🧠</div>
                    <div className="stat-content">
                        <div className="stat-value">{stats.quiz}</div>
                        <div className="stat-label">Quiz</div>
                    </div>
                </div>
                <div className="stat-card-modern stat-card-orange">
                    <div className="stat-icon">📚</div>
                    <div className="stat-content">
                        <div className="stat-value">{stats.cours}</div>
                        <div className="stat-label">Cours</div>
                    </div>
                </div>
            </div>

            {/* Objectif du jour */}
            <div className="goal-card-modern">
                <div className="goal-icon">🎯</div>
                <div className="goal-content">
                    <div className="goal-label">Objectif du jour</div>
                    <div className="goal-text">
                        {dailyGoal ? dailyGoal.titre : 'Aucun objectif en cours 🎯'}
                    </div>
                    {dailyGoal && dailyGoal.date_fin && (
                        <div style={{ fontSize: '12px', opacity: 0.8, marginTop: '4px' }}>
                            📅 Échéance : {new Date(dailyGoal.date_fin).toLocaleDateString()}
                        </div>
                    )}
                </div>
                <Link to="/goals" className="goal-btn-modern">
                    {dailyGoal ? 'Voir tous' : 'Créer un objectif'}
                </Link>
            </div>

            {/* Grille des sections */}
            <div className="dashboard-grid-modern">
                <div className="dashboard-section-modern">
                    <div className="section-header">
                        <h3>📁 Derniers sujets</h3>
                        <Link to="/subjects" className="section-link">Voir tout →</Link>
                    </div>
                    {recentSubjects.length === 0 ? (
                        <p className="section-empty">Aucun sujet pour le moment</p>
                    ) : (
                        <ul className="list-modern">
                            {recentSubjects.map(s => (
                                <li key={s.id}>
                                    <Link to={`/subjects/${s.id}`} className="list-link">
                                        {s.titre}
                                    </Link>
                                    <span className="list-date">
                                        {new Date(s.date_creation).toLocaleDateString()}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="dashboard-section-modern">
                    <div className="section-header">
                        <h3>📝 Dernières notes</h3>
                        <Link to={`/subjects/${recentNotes[0]?.sujet_id || ''}/notes`} className="section-link">Voir tout →</Link>
                    </div>
                    {recentNotes.length === 0 ? (
                        <p className="section-empty">Aucune note pour le moment</p>
                    ) : (
                        <ul className="list-modern">
                            {recentNotes.map(n => (
                                <li key={n.id}>
                                    <Link to={`/notes/${n.id}`} className="list-link">
                                        {n.est_favori ? '⭐ ' : ''}{n.titre}
                                    </Link>
                                    <span className="list-date">
                                        {new Date(n.date_modification).toLocaleDateString()}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>

            {/* Barre de progression des objectifs */}
            <div className="progress-section">
                <div className="progress-header">
                    <span>🎯 Progression des objectifs</span>
                    <span className="progress-percent">{progressPercent}%</span>
                </div>
                <div className="progress-bar">
                    <div 
                        className="progress-fill" 
                        style={{ width: `${progressPercent}%` }}
                    ></div>
                </div>
                <div className="progress-stats">
                    <span>✅ {stats.objectifsAtteints} objectifs atteints</span>
                    <span>🎯 {stats.objectifs} objectifs au total</span>
                    <span>
                        ⏳ {stats.objectifs - stats.objectifsAtteints} restants
                    </span>
                </div>
            </div>

            {/* Actions rapides */}
            <div className="quick-actions">
                <Link to="/subjects" className="quick-action-btn">
                    <span>📝</span> Nouvelle note
                </Link>
                <Link to="/subjects" className="quick-action-btn">
                    <span>📤</span> Nouveau cours
                </Link>
                <Link to="/goals" className="quick-action-btn">
                    <span>🎯</span> Nouvel objectif
                </Link>
                <Link to="/subjects" className="quick-action-btn">
                    <span>🧠</span> Nouveau quiz 
                </Link>
            </div>
        </div>
    );
};

export default Dashboard;