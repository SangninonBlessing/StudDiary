import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import '../../styles/auth.css';

const Register = () => {
    const navigate = useNavigate(); 
    const { register } = useAuth();
    const [formData, setFormData] = useState({
        nom: '',
        email: '',
        mot_de_passe: '',
        confirmation_mot_de_passe: ''
    });
    const [message, setMessage] = useState({ text: '', type: '' });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setMessage({ text: '', type: '' });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        if (formData.mot_de_passe !== formData.confirmation_mot_de_passe) {
            setMessage({ text: 'Les mots de passe ne correspondent pas', type: 'error' });
            setLoading(false);
            return;
        }

        if (formData.mot_de_passe.length < 8) {
            setMessage({ text: 'Le mot de passe doit contenir au moins 8 caractères', type: 'error' });
            setLoading(false);
            return;
        }

        const result = await register(formData);

        if (result.success) {
            setMessage({ text: 'Inscription réussie ! Redirection vers la connexion...', 
                type: 'success'
            });

            // Rediriger vers la page de connexion après 2 secondes
            setTimeout(() => {
                navigate('/login');
            }, 2000);

            // Réinitialiser le formulaire
            setFormData({
                nom: '',
                email: '',
                mot_de_passe: '',
                confirmation_mot_de_passe: ''
            });
        } else {
            setMessage({ text: result.message || 'Erreur lors de l\'inscription', type: 'error' });
        }

        setLoading(false);
    };

    return (
        <div className="auth-page">
            {/* Partie gauche : Illustration / Branding */}
            <div className="auth-left">
                <div className="auth-brand">
                    <h1 className="auth-logo">StudDiary</h1>
                    <p className="auth-tagline">Rejoignez la communauté</p>
                </div>
                <div className="auth-illustration">
                    <div className="auth-features">
                        <div className="feature-item">
                            <span className="feature-icon">📒</span>
                            <span>Prenez des notes organisées</span>
                        </div>
                        <div className="feature-item">
                            <span className="feature-icon">📖</span>
                            <span>Gérez vos cours et ressources</span>
                        </div>
                        <div className="feature-item">
                            <span className="feature-icon">✅</span>
                            <span>Suivez vos objectifs d'étude</span>
                        </div>
                        <div className="feature-item">
                            <span className="feature-icon">🏆</span>
                            <span>Révisez avec des quiz</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Partie droite : Formulaire */}
            <div className="auth-right">
                <div className="auth-card">
                    <h2>Créer un compte</h2>
                    <p className="auth-subtitle">Rejoignez la communauté StudDiary</p>

                    {message.text && (
                        <div className={`alert ${message.type}`}>{message.text}</div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Nom complet</label>
                            <input
                                type="text"
                                name="nom"
                                
                                value={formData.nom}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Email</label>
                            <input
                                type="email"
                                name="email"
                                
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Mot de passe</label>
                            <input
                                type="password"
                                name="mot_de_passe"
                                placeholder="Minimum 8 caractères"
                                value={formData.mot_de_passe}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Confirmer le mot de passe</label>
                            <input
                                type="password"
                                name="confirmation_mot_de_passe"
                                placeholder="Confirmez votre mot de passe"
                                value={formData.confirmation_mot_de_passe}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <button type="submit" className="btn-primary btn-auth" disabled={loading}>
                            {loading ? 'Inscription en cours...' : 'S\'inscrire'}
                        </button>
                    </form>

                    <div className="auth-divider">
                        <span>ou</span>
                    </div>

                    <p className="auth-link">
                        Déjà un compte ? <Link to="/login">Se connecter</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;