import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import AppRoutes from './routes/AppRoutes';
import Navbar from './components/common/Navbar';
import './styles/global.css';

function App() {
    return (
        <Router>
            <AuthProvider>
                <div className="app-wrapper">
                    <Navbar />
                    <div className="app-content-wrapper">
                        <AppRoutes />
                    </div>
                </div>
            </AuthProvider>
        </Router>
    );
}

export default App;