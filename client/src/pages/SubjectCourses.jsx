import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { courseService } from '../services/courseService';
import { subjectService } from '../services/subjectService';
import CourseCard from '../components/courses/CourseCard';
import CoursePreview from '../components/courses/CoursePreview';
import CourseUploadModal from '../components/courses/CourseUploadModal';
import '../styles/global.css';

const SubjectCourses = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const [courses, setCourses] = useState([]);
    const [subject, setSubject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState(''); // ✅ AJOUTÉ
    const [showUpload, setShowUpload] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [previewCourse, setPreviewCourse] = useState(null);
    const [formData, setFormData] = useState({
        titre: '',
        description: '',
        fichier: null,
    });

    useEffect(() => {
        loadData();
    }, [id]);

    const loadData = async () => {
        setLoading(true);
        setError('');
        try {
            // Charger le sujet
            const subjectRes = await subjectService.getById(id);
            if (subjectRes.success) {
                setSubject(subjectRes.sujet);
            }

            // Charger les cours du sujet
            const coursesRes = await courseService.getBySujet(id, 1, 100);
            if (coursesRes.success) {
                setCourses(coursesRes.cours || []);
            }
        } catch (err) {
            setError('Erreur lors du chargement des cours');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // RECHERCHE DANS LES COURS
    useEffect(() => {
        const searchCourses = async () => {
            if (searchTerm.trim().length >= 2) {
                setLoading(true);
                try {
                    const response = await courseService.search(searchTerm);
                    if (response.success) {
                        // Filtrer les cours du sujet
                        const filtered = response.cours.filter(c => c.sujet_id === parseInt(id));
                        setCourses(filtered);
                    }
                } catch (err) {
                    console.error(err);
                } finally {
                    setLoading(false);
                }
            } else if (searchTerm.length === 0) {
                loadData();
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

    const handleUpload = async (data) => {
        
        setUploading(true);
        setError('');

        try {
            const response = await courseService.upload(
                data.fichier,
                parseInt(id),
                data.titre,
                data.description
            );

            if (response.success) {
                setShowUpload(false);
                setFormData({ titre: '', description: '', fichier: null });
                loadData();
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

    const handleDownload = async (courseId, filename) => {
        try {
            const response = await courseService.download(courseId);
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

    const handleDelete = async (courseId) => {
        if (!window.confirm('Supprimer ce cours définitivement ?')) return;

        try {
            const response = await courseService.delete(courseId);
            if (response.success) {
                loadData();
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

    if (loading) {
        return <div className="loading">Chargement des cours...</div>;
    }

    return (
        <div className="subject-courses-container">
            <div className="subject-courses-header">
                <h2>📚 Cours</h2>
              
                <div className="subject-courses-actions">
                    <button className="btn-primary" onClick={() => setShowUpload(true)}>
                        + Nouveau cours
                    </button>
                </div>
            </div>
            {/* Barre de recherche */}
            <div className="search-container">
                <input
                    type="text"
                    placeholder="Rechercher dans les cours"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input"
                />
            </div>

            {error && <div className="alert error">{error}</div>}

            {courses.length === 0 ? (
                <div className="empty-state">
                    <p>Aucun cours dans ce sujet.</p>
                    <button className="btn-primary" onClick={() => setShowUpload(true)}>
                        Téléversez votre premier fichier
                    </button>
                </div>
            ) : (
                <div className="courses-grid">
                    {courses.map((course) => (
                        <CourseCard
                            key={course.id}
                            course={course}
                            onDelete={handleDelete}
                            onPreview={handlePreview}
                            onDownload={handleDownload}
                        />
                    ))}
                </div>
            )}

            {/* Modal upload */}
            {showUpload && (
                <CourseUploadModal
                    isOpen={showUpload}
                    onClose={() => setShowUpload(false)}
                    onUpload={handleUpload}
                    sujets={[subject].filter(Boolean)}
                    loading={uploading}
                />
            )}

            {/* Course Preview */}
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

export default SubjectCourses;