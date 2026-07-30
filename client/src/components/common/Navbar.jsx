import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import logo from '../../assets/images/studdiary-logo.png';

const Navbar = () => {
    const { user, logout, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // 
    const navItems = [
        { path: '/dashboard', label: 'Tableau de bord', icon: '📊' },
        { path: '/subjects', label: 'Sujets', icon: '📁' },
        { path: '/goals', label: 'Objectifs', icon: '🎯' },
    ];

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="navbar-modern">
            <div className="navbar-modern-left">
                <Link to="/dashboard" className="navbar-brand">
                    <img src={logo} alt="StudDiary" className="navbar-logo" />
                </Link>
            </div>

            <div className="navbar-modern-center">
                {isAuthenticated && navItems.map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
                    >
                        <span className="nav-icon">{item.icon}</span>
                        {item.label}
                    </Link>
                ))}
                {/*Lien "Cher Journal" */}
                {isAuthenticated && (
                    <Link 
                        to="/journal" 
                        className={`nav-link ${location.pathname === '/journal' ? 'active' : ''}`}
                    >
                        <span className="nav-icon">📓</span>
                        Cher Journal
                    </Link>
                )}
            </div>

            <div className="navbar-modern-right">
                {isAuthenticated ? (
                    <>
                        <div className="navbar-user">
                            <span className="user-avatar">{user?.nom?.charAt(0) || '👤'}</span>
                            <span className="user-name">{user?.nom}</span>
                        </div>
                        <button className="btn-logout" onClick={handleLogout}>
                            Déconnexion
                        </button>
                    </>
                ) : (
                    <div className="navbar-auth">
                        <Link to="/login" className="btn-login">Connexion</Link>
                        <Link to="/register" className="btn-register">Inscription</Link>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;


/*import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import logo from '../../assets/images/studdiary-logo.png';

const Navbar = () => {
    const { user, logout, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { path: '/dashboard', label: 'Tableau de bord'},
        { path: '/subjects', label: 'Sujets'},
        { path: '/notes', label: 'Notes'},
        { path: '/courses', label: 'Cours'},
    ];

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="navbar-modern">
            <div className="navbar-modern-left">
                <Link to="/dashboard" className="navbar-brand">
                    <img src={logo} alt="StudDiary" className="navbar-logo" />
                </Link>
            </div>

            <div className="navbar-modern-center">
                {isAuthenticated && navItems.map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
                    >
                        <span className="nav-icon">{item.icon}</span>
                        {item.label}
                    </Link>
                ))}
            </div>

            <div className="navbar-modern-right">
                {isAuthenticated ? (
                    <>
                        <div className="navbar-user">
                            <span className="user-avatar">{user?.nom?.charAt(0) || '👤'}</span>
                            <span className="user-name">{user?.nom}</span>
                        </div>
                        <button className="btn-logout" onClick={handleLogout}>
                            Déconnexion
                        </button>
                    </>
                ) : (
                    <div className="navbar-auth">
                        <Link to="/login" className="btn-login">Connexion</Link>
                        <Link to="/register" className="btn-register">Inscription</Link>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
*/

