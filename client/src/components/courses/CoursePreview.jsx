import React, { useState, useEffect } from 'react';
import { courseService } from '../../services/courseService';
import './CoursePreview.css';

const CoursePreview = ({ course, onClose, onDownload }) => {
    const [fileUrl, setFileUrl] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (course) {
            loadFile();
        }
    }, [course]);

    const loadFile = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await courseService.download(course.id);
            if (response.ok) {
                const blob = await response.blob();
                const url = URL.createObjectURL(blob);
                setFileUrl(url);
            } else {
                const data = await response.json();
                setError(data.message || 'Impossible de charger le fichier');
            }
        } catch (err) {
            setError('Erreur lors du chargement du fichier');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = () => {
        if (onDownload) {
            onDownload(course.id, course.nom_fichier);
        }
    };

    const getFileType = (mimeType) => {
        if (!mimeType) return 'other';
        if (mimeType.includes('pdf')) return 'pdf';
        if (mimeType.includes('image')) return 'image';
        if (mimeType.includes('video')) return 'video';
        if (mimeType.includes('audio')) return 'audio';
        if (mimeType.includes('word') || mimeType.includes('document')) return 'document';
        if (mimeType.includes('excel') || mimeType.includes('sheet')) return 'spreadsheet';
        if (mimeType.includes('powerpoint') || mimeType.includes('presentation')) return 'presentation';
        return 'other';
    };

    const fileType = getFileType(course?.type_mime);

    if (!course) return null;

    return (
        <div className="course-preview-overlay" onClick={onClose}>
            <div className="course-preview-container" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="course-preview-header">
                    <div className="course-preview-title">
                        <span className="file-icon">📄</span>
                        <span>{course.titre}</span>
                    </div>
                    <div className="course-preview-actions">
                        <button className="btn-download-preview" onClick={handleDownload}>
                            ⬇️ Télécharger
                        </button>
                        <button className="btn-close-preview" onClick={onClose}>
                            ✕
                        </button>
                    </div>
                </div>

                {/* Contenu du fichier */}
                {loading ? (
                    <div className="course-preview-loading">Chargement du fichier...</div>
                ) : error ? (
                    <div className="course-preview-error">{error}</div>
                ) : fileUrl ? (
                    <>
                        {/* PDF */}
                        {fileType === 'pdf' && (
                            <iframe
                                src={fileUrl}
                                className="course-preview-iframe"
                                title={course.titre}
                            />
                        )}

                        {/* Images */}
                        {fileType === 'image' && (
                            <img 
                                src={fileUrl} 
                                alt={course.titre}
                                className="course-preview-image"
                            />
                        )}

                        {/* Vidéos */}
                        {fileType === 'video' && (
                            <video 
                                controls 
                                className="course-preview-video"
                                src={fileUrl}
                            >
                                Votre navigateur ne supporte pas la lecture vidéo.
                            </video>
                        )}

                        {/* Audios */}
                        {fileType === 'audio' && (
                            <audio 
                                controls 
                                className="course-preview-audio"
                                src={fileUrl}
                            />
                        )}

                        {/* ✅ Documents Office - affiche une page d'info + téléchargement */}
                        {(fileType === 'document' || fileType === 'spreadsheet' || fileType === 'presentation') && (
                            <div className="course-preview-placeholder">
                                <div className="placeholder-icon">📄</div>
                                <h3>{course.titre}</h3>
                                <p>Fichier : {course.nom_fichier}</p>
                                <p>Type : {course.type_mime}</p>
                                <p>📦 {(course.taille_fichier / 1024).toFixed(2)} KB</p>
                                <p style={{ marginTop: '12px', color: '#6B7280' }}>
                                    ⚠️ Ce fichier Office s'ouvre avec Microsoft Word, Excel ou PowerPoint.
                                </p>
                                <button className="btn-primary" onClick={handleDownload} style={{ marginTop: '16px' }}>
                                    ⬇️ Télécharger pour visualiser
                                </button>
                            </div>
                        )}

                        {/* Autres types */}
                        {fileType === 'other' && (
                            <div className="course-preview-placeholder">
                                <div className="placeholder-icon">📄</div>
                                <h3>{course.titre}</h3>
                                <p>Type : {course.type_mime || 'Inconnu'}</p>
                                <p>Taille : {(course.taille_fichier / 1024).toFixed(2)} KB</p>
                                <button className="btn-primary" onClick={handleDownload}>
                                    ⬇️ Télécharger
                                </button>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="course-preview-empty">Aucun aperçu disponible</div>
                )}

                {/* Footer */}
                <div className="course-preview-footer">
                    <span>📁 {course.sujet_titre}</span>
                    <span>📅 {new Date(course.date_upload).toLocaleDateString()}</span>
                    <span>📦 {(course.taille_fichier / 1024).toFixed(2)} KB</span>
                </div>
            </div>
        </div>
    );
};

export default CoursePreview;