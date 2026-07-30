import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { goalService } from '../services/goalService';
import '../styles/global.css';

const Goals = () => {
    const { user } = useAuth();
    const [goals, setGoals] = useState([]);
    const [stats, setStats] = useState({
        total: 0,
        termines: 0,
        en_cours: 0,
        progression_moyenne: 0
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingGoal, setEditingGoal] = useState(null);
    const [formData, setFormData] = useState({
        titre: '',
        description: '',
        niveau_priorite: 2,
        date_fin: ''
    });

    useEffect(() => {
        loadGoals();
    }, []);

    const loadGoals = async () => {
        setLoading(true);
        try {
            const response = await goalService.getAll();
            if (response.success) {
            // ✅ S'assurer que niveau_priorite est un nombre
            const goalsWithNumber = (response.goals || []).map(goal => ({
                ...goal,
                niveau_priorite: parseInt(goal.niveau_priorite) || 2
            }));
                setGoals(goalsWithNumber);
                setStats(response.stats || { total: 0, termines: 0, en_cours: 0, progression_moyenne: 0 });
            }
        } catch (err) {
            setError('Erreur lors du chargement des objectifs');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = () => {
        setEditingGoal(null);
        setFormData({ titre: '', description: '', niveau_priorite: 2, date_fin: '' });
        setShowModal(true);
    };

    const handleEdit = (goal) => {
        console.log("🔍 handleEdit - goal.niveau_priorite:", goal.niveau_priorite);

        setEditingGoal(goal);
        setFormData({
            titre: goal.titre,
            description: goal.description || '',
            niveau_priorite: parseInt(goal.niveau_priorite, 10) || 2,
            date_fin: goal.date_fin ? goal.date_fin.split('T')[0] : ''
        });
        setShowModal(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const data = {
                titre: formData.titre,
                description: formData.description || null,
                niveau_priorite: parseInt(formData.niveau_priorite, 10),
                date_fin: formData.date_fin || null
            };

            let response;
            if (editingGoal) {
                response = await goalService.update(editingGoal.id, data);
            } else {
                response = await goalService.create(data);
            }
            if (response.success) {
                setShowModal(false);
                loadGoals();
            } else {
                setError(response.message);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de l\'enregistrement');
            console.error(err);
        }
    };

    const handleComplete = async (id) => {
        if (!window.confirm('Marquer cet objectif comme terminé ?')) return;

        try {
            const response = await goalService.complete(id);
            if (response.success) {
                loadGoals();
            } else {
                setError(response.message);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur');
            console.error(err);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Supprimer cet objectif ?')) return;

        try {
            const response = await goalService.delete(id);
            if (response.success) {
                loadGoals();
            } else {
                setError(response.message);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de la suppression');
            console.error(err);
        }
    };

    const handleUpdateProgression = async (id, progression) => {
        try {
            const response = await goalService.updateProgression(id, progression);
            if (response.success) {
                loadGoals();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const getPriorityBadge = (niveau) => {
        // Si c'est une chaîne, la convertir en nombre
        let niveauNum;
        if (typeof niveau === 'string') {
            const map = {
                'HAUTE': 1,
                'MOYENNE': 2,
                'BASSE': 3
            };
            niveauNum = map[niveau.toUpperCase()] || 2;
        } else {
            niveauNum = parseInt(niveau, 10) || 2;
        }
        
        console.log("🔍 getPriorityBadge - reçu:", niveau, "→ converti en:", niveauNum);
        
        const labels = {
            1: { class: 'badge-priority-high', label: '🔴 Haute' },
            2: { class: 'badge-priority-medium', label: '🟡 Moyenne' },
            3: { class: 'badge-priority-low', label: '🟢 Basse' }
        };
        return labels[niveauNum] || labels[2];
    };

    if (loading) return <div className="loading">Chargement des objectifs...</div>;

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>Mes Objectifs</h1>
            </div>    
            <div className="page-actions">
                <button className="btn-primary" onClick={handleCreate}>
                    + Nouvel objectif
                </button>
            </div>
            

            {/* Statistiques */}
            <div className="goals-stats">
                <div className="stat-card-mini">
                    <span className="stat-number">{stats.total}</span>
                    <span className="stat-label">📋 Total</span>
                </div>
                <div className="stat-card-mini" style={{ borderLeftColor: '#10B981' }}>
                    <span className="stat-number">{stats.termines}</span>
                    <span className="stat-label">✅ Terminés</span>
                </div>
                <div className="stat-card-mini" style={{ borderLeftColor: '#F59E0B' }}>
                    <span className="stat-number">{stats.en_cours}</span>
                    <span className="stat-label">⏳ En cours</span>
                </div>
                <div className="stat-card-mini" style={{ borderLeftColor: '#C53364' }}>
                    <span className="stat-number">{stats.progression_moyenne}%</span>
                    <span className="stat-label">📊 Progression</span>
                </div>
            </div>

            {error && <div className="alert error">{error}</div>}

            {goals.length === 0 ? (
                <div className="empty-state">
                    <p>Aucun objectif pour le moment.</p>
                    <button className="btn-primary" onClick={handleCreate}>
                        Créer votre premier objectif
                    </button>
                </div>
            ) : (
                <div className="goals-list">
                    {goals.map((goal) => (
                        <div key={goal.id} className="goal-card-row">
                            {/* Partie gauche : info */}
                            <div className="goal-card-left">
                                <span className="goal-icon">🎯</span>
                                <div className="goal-info">
                                    <h3>{goal.titre}</h3>
                                    <div className="goal-meta">
                                        <span className={`badge ${getPriorityBadge(goal.niveau_priorite).class}`}>
                                            {getPriorityBadge(goal.niveau_priorite).label}
                                        </span>
                                        {goal.description && <span>{goal.description}</span>}
                                        <span>
                                            📅 {goal.date_fin ? new Date(goal.date_fin).toLocaleDateString() : 'Pas de date'}
                                        </span>
                                        <span className={`badge ${goal.statut === 'termine' ? 'badge-success' : 'badge-warning'}`}>
                                            {goal.statut === 'termine' ? '✅ Terminé' : '⏳ En cours'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Partie centre : progression */}
                            <div className="goal-card-center">
                                <div className="goal-progress">
                                    <div className="goal-progress-bar">
                                        <div 
                                            className="goal-progress-fill" 
                                            style={{ width: `${goal.progression || 0}%` }}
                                        ></div>
                                    </div>
                                    <span className="goal-progress-text">{goal.progression || 0}%</span>
                                </div>
                            </div>

                            {/* Partie droite : actions */}
                            <div className="goal-card-right">
                                {goal.statut !== 'termine' && (
                                    <>
                                        <button 
                                            className="btn-complete"
                                            onClick={() => handleComplete(goal.id)}
                                            title="Marquer comme terminé"
                                        >
                                            ✅
                                        </button>
                                        <button 
                                            className="btn-edit"
                                            onClick={() => handleEdit(goal)}
                                            title="Modifier"
                                        >
                                            ✏️
                                        </button>
                                    </>
                                )}
                                <button 
                                    className="btn-delete"
                                    onClick={() => handleDelete(goal.id)}
                                    title="Supprimer"
                                >
                                    🗑️
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h2>{editingGoal ? 'Modifier l\'objectif' : 'Nouvel objectif'}</h2>

                        {error && <div className="alert error">{error}</div>}

                        <form onSubmit={handleSave}>
                            <div className="form-group">
                                <label htmlFor="goal-titre">Titre *</label>
                                <input
                                    id="goal-titre"
                                    type="text"
                                    name="titre"
                                    value={formData.titre}
                                    onChange={(e) => setFormData({ ...formData, titre: e.target.value })}
                                    required
                                    placeholder="Titre de l'objectif"
                                    maxLength="255"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="goal-description">Description</label>
                                <textarea
                                    id="goal-description"
                                    name="description"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Description (optionnel)"
                                    rows="3"
                                    maxLength="500"
                                />
                            </div>

                            <div className="form-row">
                                <div className="form-group half">
                                    <label htmlFor="goal-priority">Priorité</label>
                                    <select
                                        id="goal-priority"
                                        name="niveau_priorite"
                                        value={formData.niveau_priorite}
                                        onChange={(e) => setFormData({ ...formData, niveau_priorite: parseInt(e.target.value) })}
                                    >
                                        <option value={1}>🔴 Haute</option>
                                        <option value={2}>🟡 Moyenne</option>
                                        <option value={3}>🟢 Basse</option>
                                    </select>
                                </div>

                                <div className="form-group half">
                                    <label htmlFor="goal-date">Date limite</label>
                                    <input
                                        id="goal-date"
                                        type="date"
                                        name="date_fin"
                                        value={formData.date_fin}
                                        onChange={(e) => setFormData({ ...formData, date_fin: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="modal-actions">
                                <button 
                                    type="button" 
                                    className="btn-secondary"
                                    onClick={() => setShowModal(false)}
                                >
                                    Annuler
                                </button>
                                <button 
                                    type="submit" 
                                    className="btn-primary"
                                >
                                    {editingGoal ? 'Modifier' : 'Créer'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Goals;