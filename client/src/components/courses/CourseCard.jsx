import React from 'react';
import { useNavigate } from 'react-router-dom';

const CourseCard = ({ course, onDelete, onPreview, onDownload }) => {
    const navigate = useNavigate();

    // Si course est undefined, on retourne null
    if (!course) {
        return null;
    }

    const handleCardClick = () => {
        
        if (onPreview) {
            onPreview(course);
        } else {
            navigate(`/courses/${course.id}`);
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

    const handleDownloadClick = (e) => {
        e.stopPropagation();
        if (onDownload) {
            onDownload(course.id, course.nom_fichier);
        }
    };

    const handleDeleteClick = (e) => {
        e.stopPropagation();
        if (onDelete) {
            onDelete(course.id);
        }
    };

    const handlePreviewClick = () => {
        if (onPreview) {
            onPreview(course);
        } else {
            navigate(`/courses/${course.id}`);
        }
    };

    return (
        <div className="course-card" onClick={handleCardClick}>
            <div className="course-card-header">
                <span className="course-icon">{getIconByType(course.type_mime)}</span>
                <div className="course-card-actions">
                    <button 
                        className="btn-download"
                        onClick={handleDownloadClick}
                        title="Télécharger"
                    >
                        ⬇️
                    </button>
                    <button 
                        className="btn-delete"
                        onClick={handleDeleteClick}
                        title="Supprimer"
                    >
                        🗑️
                    </button>
                </div>
            </div>
            
            <h3 className="course-title">{course.titre}</h3>
            
            {course.description && (
                <p className="course-description">{course.description}</p>
            )}
            
            <div className="course-card-footer">
                <p className="course-size">{formatFileSize(course.taille_fichier)}</p>
                <p className="course-file">{course.nom_fichier}</p>
                <p className="course-date">
                    {new Date(course.date_upload).toLocaleDateString()}
                </p>              
            </div>
        </div>
    );
};

export default CourseCard;