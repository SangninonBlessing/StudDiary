import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../styles/dashboard.css';

const Profile = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="dashboard-container">
            <div className="dashboard-header">
                <h1>Mon Profil 👤</h1>
                <p>Gérez vos informations personnelles</p>
            </div>

            <div className="dashboard-section" style={{ maxWidth: '600px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #F3F4F6' }}>
                        <span style={{ color: '#6B7280' }}>Nom</span>
                        <span style={{ fontWeight: '500', color: '#1F2937' }}>{user?.nom}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #F3F4F6' }}>
                        <span style={{ color: '#6B7280' }}>Email</span>
                        <span style={{ fontWeight: '500', color: '#1F2937' }}>{user?.email}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #F3F4F6' }}>
                        <span style={{ color: '#6B7280' }}>ID utilisateur</span>
                        <span style={{ fontWeight: '500', color: '#1F2937' }}>#{user?.id}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0' }}>
                        <span style={{ color: '#6B7280' }}>Membre depuis</span>
                        <span style={{ fontWeight: '500', color: '#1F2937' }}>
                            {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'Non disponible'}
                        </span>
                    </div>

                    <hr style={{ border: 'none', borderTop: '1px solid #F3F4F6', margin: '8px 0' }} />

                    <button className="btn-danger" onClick={handleLogout} style={{ alignSelf: 'flex-start' }}>
                        Se déconnecter
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Profile;