import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { courseService } from '../services/courseService';
import { subjectService } from '../services/subjectService';
import CourseCard from '../components/courses/CourseCard';
import CoursePreview from '../components/courses/CoursePreview';
import CourseUploadModal from '../components/courses/CourseUploadModal';
import '../styles/global.css';

const Courses = () => {
    const { user } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    const sujetId = searchParams.get('sujet_id');

    const [courses, setCourses] = useState([]);
    const [sujets, setSujets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0,
    });
    const [showUpload, setShowUpload] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [formData, setFormData] = useState({
        sujet_id: '',
        titre: '',
        description: '',
        fichier: null,
    });
    const [previewCourse, setPreviewCourse] = useState(null);

    // Charger les sujets
    useEffect(() => {
        loadSujets();
    }, []);

    // Charger les cours
    useEffect(() => {
        loadCourses();
    }, [pagination.page, sujetId]);

    const loadSujets = async () => {
        try {
            const response = await subjectService.getAll();
            if (response.success) {
                setSujets(response.sujets);
                if (response.sujets.length > 0 && !formData.sujet_id) {
                    setFormData(prev => ({ ...prev, sujet_id: response.sujets[0].id }));
                }
            }
        } catch (err) {
            console.error('Erreur chargement sujets:', err);
        }
    };

    const loadCourses = async () => {
        setLoading(true);
        setError('');
        try {
            let response;
            if (sujetId) {
                response = await courseService.getBySujet(sujetId, pagination.page, pagination.limit);
            } else {
                response = await courseService.getAll(pagination.page, pagination.limit);
            }
            
            if (response.success) {
                setCourses(response.cours || []);
                setPagination({
                    ...pagination,
                    total: response.pagination?.total || 0,
                    totalPages: response.pagination?.totalPages || 0,
                });
            } else {
                setError(response.message || 'Erreur lors du chargement');
            }
        } catch (err) {
            console.error('Erreur loadCourses:', err);
            setError(err.response?.data?.message || 'Erreur lors du chargement des cours');
        } finally {
            setLoading(false);
        }
    };

    // Recherche
    useEffect(() => {
        const searchCourses = async () => {
            if (searchTerm.trim().length >= 2) {
                setLoading(true);
                try {
                    const response = await courseService.search(searchTerm, 1, 20);
                    if (response.success) {
                        setCourses(response.cours || []);
                        setPagination({
                            ...pagination,
                            total: response.pagination?.total || 0,
                            totalPages: response.pagination?.totalPages || 0,
                            page: 1,
                        });
                    }
                } catch (err) {
                    console.error(err);
                } finally {
                    setLoading(false);
                }
            } else if (searchTerm.length === 0) {
                setPagination({ ...pagination, page: 1 });
                loadCourses();
            }
        };

        const timeout = setTimeout(searchCourses, 300);
        return () => clearTimeout(timeout);
    }, [searchTerm]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData({ ...formData, fichier: file });
            if (!formData.titre) {
                setFormData(prev => ({ ...prev, titre: file.name.replace(/\.[^/.]+$/, '') }));
            }
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!formData.fichier) {
            setError('Veuillez sélectionner un fichier');
            return;
        }
        if (!formData.sujet_id) {
            setError('Veuillez sélectionner un sujet');
            return;
        }
        if (!formData.titre.trim()) {
            setError('Veuillez entrer un titre');
            return;
        }

        setUploading(true);
        setError('');

        try {
            const response = await courseService.upload(
                formData.fichier,
                formData.sujet_id,
                formData.titre,
                formData.description
            );

            if (response.success) {
                setShowUpload(false);
                setFormData({
                    sujet_id: sujets.length > 0 ? sujets[0].id : '',
                    titre: '',
                    description: '',
                    fichier: null,
                });
                loadCourses();
            } else {
                setError(response.message);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de l\'upload');
            console.error(err);
        } finally {
            setUploading(false);
        }
    };

    const handleDownload = async (id, filename) => {
        try {
            const response = await courseService.download(id);
            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = filename || 'fichier';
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

    const handleDelete = async (id) => {
        if (!window.confirm('Supprimer ce cours définitivement ?')) return;

        try {
            const response = await courseService.delete(id);
            if (response.success) {
                loadCourses();
            } else {
                setError(response.message);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de la suppression');
            console.error(err);
        }
    };

    const handlePreview = (course) => {
        setPreviewCourse(course);
    };

    const handleClosePreview = () => {
        setPreviewCourse(null);
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= pagination.totalPages) {
            setPagination({ ...pagination, page: newPage });
        }
    };

    if (loading && courses.length === 0) {
        return <div className="loading">Chargement des cours...</div>;
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>Mes Cours</h1>
                    <div className="search-container">
                        <input
                            type="text"
                            placeholder="Rechercher un cours..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="search-input"
                        />
                    </div>
                    <div className="page-actions">                    
                    <button className="btn-primary" onClick={() => setShowUpload(true)}>
                        + Nouveau cours
                    </button>
                    </div>
            </div>

            {sujetId && (
                <div className="filter-badge">
                    📁 Filtré par sujet : {sujets.find(s => s.id === parseInt(sujetId))?.titre || '...'}
                    <button className="filter-clear" onClick={() => setSearchParams({})}>
                        ✕
                    </button>
                </div>
            )}

            {error && <div className="alert error">{error}</div>}

            {courses.length === 0 ? (
                <div className="empty-state">
                    <p>Aucun cours pour le moment.</p>
                    <button className="btn-primary" onClick={() => setShowUpload(true)}>
                        Uploader votre premier fichier
                    </button>
                </div>
            ) : (
                <>
                    <div className="courses-grid">
                        {courses.map((course) => (
                            <CourseCard
                                key={course.id}
                                course={course}
                                onDelete={handleDelete}
                                onPreview={handlePreview}
                            />
                        ))}
                    </div>

                    {pagination.totalPages > 1 && (
                        <div className="pagination">
                            <button 
                                className="pagination-btn"
                                onClick={() => handlePageChange(pagination.page - 1)}
                                disabled={pagination.page <= 1}
                            >
                                ←
                            </button>
                            <span className="pagination-info">
                                Page {pagination.page} / {pagination.totalPages}
                            </span>
                            <button 
                                className="pagination-btn"
                                onClick={() => handlePageChange(pagination.page + 1)}
                                disabled={pagination.page >= pagination.totalPages}
                            >
                                →
                            </button>
                        </div>
                    )}
                </>
            )}

            
            {showUpload && (
                <div className="modal-overlay" onClick={() => setShowUpload(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h2>📤 Upload un fichier</h2>

                        {error && <div className="alert error">{error}</div>}

                        <form onSubmit={handleUpload}>
                            <div className="form-group">
                                <label>Sujet</label>
                                <select
                                    value={formData.sujet_id}
                                    onChange={(e) => setFormData({ ...formData, sujet_id: e.target.value })}
                                    required
                                >
                                    {sujets.map((s) => (
                                        <option key={s.id} value={s.id}>
                                            {s.titre}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Titre *</label>
                                <input
                                    type="text"
                                    placeholder="Titre du cours"
                                    value={formData.titre}
                                    onChange={(e) => setFormData({ ...formData, titre: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    placeholder="Description (optionnelle)"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows="3"
                                />
                            </div>

                            <div className="form-group">
                                <label>Fichier *</label>
                                <input
                                    type="file"
                                    onChange={handleFileChange}
                                    required
                                    style={{ padding: '8px 0' }}
                                />
                                <small style={{ color: '#6B7280', display: 'block', marginTop: '4px' }}>
                                    Formats acceptés : PDF, images, audio, vidéo, documents Office
                                </small>
                            </div>

                            <div className="modal-actions">
                                <button 
                                    type="button" 
                                    className="btn-secondary"
                                    onClick={() => setShowUpload(false)}
                                    disabled={uploading}
                                >
                                    Annuler
                                </button>
                                <button 
                                    type="submit" 
                                    className="btn-primary"
                                    disabled={uploading}
                                >
                                    {uploading ? 'Upload en cours...' : 'Uploader'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}


            {previewCourse && (
                <CoursePreview
                    course={previewCourse}
                    onClose={handleClosePreview}
                    onDownload={handleDownload}
                />
            )}
        </div>
    );
};

export default Courses;