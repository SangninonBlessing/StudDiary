import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import '../../styles/auth.css';

const Login = () => {
    const [formData, setFormData] = useState({ email: '', mot_de_passe: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const result = await login(formData.email, formData.mot_de_passe);

        if (result.success) {
            navigate('/dashboard');
        } else {
            setError(result.message || 'Email ou mot de passe incorrect');
        }

        setLoading(false);
    };

    return (
        <div className="auth-page">
            {/* Partie gauche : Illustration / Branding */}
            <div className="auth-left">
                <div className="auth-brand">
                    <h1 className="auth-logo">StudDiary</h1>
                    <p className="auth-tagline">Votre journal d'étude personnel</p>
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
                    <h2>Bienvenue</h2>
                    <p className="auth-subtitle">Connectez-vous pour accéder à votre espace</p>

                    {error && <div className="alert error">{error}</div>}

                    <form onSubmit={handleSubmit}>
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
                                
                                value={formData.mot_de_passe}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <button type="submit" className="btn-primary btn-auth" disabled={loading}>
                            {loading ? 'Connexion en cours...' : 'Se connecter'}
                        </button>
                    </form>

                    <div className="auth-divider">
                        <span>ou</span>
                    </div>

                    <p className="auth-link">
                        Pas encore de compte ? <Link to="/register">S'inscrire</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;