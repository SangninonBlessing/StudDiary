import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { courseService } from '../services/courseService';
import '../styles/global.css';

const CourseDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadCourse();
    }, [id]);

    const loadCourse = async () => {
        setLoading(true);
        try {
            const response = await courseService.getById(id);
            if (response.success) {
                setCourse(response.cours);
            } else {
                setError('Cours non trouvé');
            }
        } catch (err) {
            setError('Erreur lors du chargement du cours');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleBack = () => {
        navigate(-1); // Retour à la page précédente
    };

    const handleDownload = async () => {
        try {
            const response = await courseService.download(course.id);
            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = course.nom_fichier || 'fichier';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);
            } else {
                const data = await response.json();
                setError(data.message || 'Erreur lors du téléchargement');
            }
        } catch (err) {
            setError('Erreur lors du téléchargement');
            console.error(err);
        }
    };

    const formatFileSize = (bytes) => {
        if (!bytes) return 'Inconnu';
        const sizes = ['o', 'Ko', 'Mo', 'Go'];
        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
    };

    const getIconByType = (mimeType) => {
        if (!mimeType) return '📄';
        if (mimeType.includes('pdf')) return '📄';
        if (mimeType.includes('image')) return '🖼️';
        if (mimeType.includes('audio')) return '🎵';
        if (mimeType.includes('video')) return '🎬';
        if (mimeType.includes('word')) return '📝';
        if (mimeType.includes('excel')) return '📊';
        if (mimeType.includes('powerpoint')) return '📽️';
        return '📄';
    };

    if (loading) return <div className="loading">Chargement du cours...</div>;
    if (error) return <div className="alert error">{error}</div>;
    if (!course) return <div className="alert error">Cours non trouvé</div>;

    return (
        <div className="course-detail-container">
            <button className="btn-back" onClick={handleBack}>
                ← Retour
            </button>

            <div className="course-detail-card">
                <div className="course-detail-header">
                    <div className="course-detail-icon">
                        {getIconByType(course.type_mime)}
                    </div>
                    <h1>{course.titre}</h1>
                    <div className="course-detail-meta">
                        <span>📁 {course.sujet_titre || 'Sans sujet'}</span>
                        <span>📅 {new Date(course.date_upload).toLocaleDateString()}</span>
                        <span>📦 {formatFileSize(course.taille_fichier)}</span>
                        <span>📄 {course.nom_fichier}</span>
                    </div>
                </div>

                {course.description && (
                    <div className="course-detail-description">
                        <h3>Description</h3>
                        <p>{course.description}</p>
                    </div>
                )}

                <div className="course-detail-actions">
                    <button className="btn-primary" onClick={handleDownload}>
                        ⬇️ Télécharger le fichier
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CourseDetail;