import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import Dashboard from '../pages/Dashboard';
import Subjects from '../pages/Subjects';
import Notes from '../pages/Notes';
import Courses from '../pages/Courses';
import Goals from '../pages/Goals';
import Quiz from '../pages/Quiz';
import Profile from '../pages/Profile';
import NoteDetail from '../pages/NoteDetail';
import CourseDetail from '../pages/CourseDetail';
import SubjectDetail from '../pages/SubjectDetail';
import SubjectNotes from '../pages/SubjectNotes';
import SubjectCourses from '../pages/SubjectCourses';
import SubjectQuiz from '../pages/SubjectQuiz';
import JournalRedirect from '../pages/JournalRedirect';
import QuizCreate from '../pages/QuizCreate';
import QuizEdit from '../pages/QuizEdit';
import QuizTake from '../pages/QuizTake';
import QuizResult from '../pages/QuizResult';


const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return <div className="loading">Chargement...</div>;
    }

    return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const AppRoutes = () => {
    const { isAuthenticated } = useAuth();

    return (
        <Routes>
            {/* ========== ROUTES PUBLIQUES ========== */}
            <Route path="/login" element={
                isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />
            } />
            <Route path="/register" element={
                isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />
            } />

            {/* ========== ROUTES PROTÉGÉES ========== */}

            {/* Dashboard */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={
                <ProtectedRoute><Dashboard /></ProtectedRoute>
            } />

            {/* Liste des Sujets */}
            <Route path="/subjects" element={
                <ProtectedRoute><Subjects /></ProtectedRoute>
            } />

            {/* Détail d'un sujet avec sous-routes */}
            <Route path="/subjects/:id" element={
                <ProtectedRoute><SubjectDetail /></ProtectedRoute>
            }>
                <Route index element={<Navigate to="notes" replace />} />
                <Route path="notes" element={<SubjectNotes />} />
                <Route path="courses" element={<SubjectCourses />} />
                <Route path="quiz" element={<SubjectQuiz />} />
            </Route>

             {/* Quiz */}
            <Route path="/quiz/create" element={
                <ProtectedRoute><QuizCreate /></ProtectedRoute>
            } />

            <Route path="/quiz/edit/:id" element={
                <ProtectedRoute><QuizEdit /></ProtectedRoute>
            } />

            <Route path="/quiz/:id/take" element={
                <ProtectedRoute><QuizTake /></ProtectedRoute>
            } />
            <Route path="/quiz/:id/result" element={
                <ProtectedRoute><QuizResult /></ProtectedRoute>
            } />

            {/* Objectifs */}
            <Route path="/goals" element={
                <ProtectedRoute><Goals /></ProtectedRoute>
            } />

            {/* Journal */}
            <Route path="/journal" element={
                <ProtectedRoute><JournalRedirect /></ProtectedRoute>
            } />

            {/* Profil */}
            <Route path="/profile" element={
                <ProtectedRoute><Profile /></ProtectedRoute>
            } />

            {/* Routes temporaires (à supprimer quand SubjectDetail sera complet) */}
            <Route path="/notes" element={
                <ProtectedRoute><Notes /></ProtectedRoute>
            } />
            <Route path="/notes/:id" element={
                <ProtectedRoute><NoteDetail /></ProtectedRoute>
            } />
            <Route path="/courses" element={
                <ProtectedRoute><Courses /></ProtectedRoute>
            } />
            <Route path="/courses/:id" element={
                <ProtectedRoute><CourseDetail /></ProtectedRoute>
            } />
            <Route path="/quiz" element={
                <ProtectedRoute><Quiz /></ProtectedRoute>
            } />

            {/* 404 - Route inconnue */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
    );
};

export default AppRoutes;