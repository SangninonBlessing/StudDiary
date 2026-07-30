import React, { useState } from 'react';

const CourseUploadModal = ({ 
    isOpen, 
    onClose, 
    onUpload, 
    sujets = [],
    loading = false 
}) => {
    const [formData, setFormData] = useState({
        sujet_id: sujets.length > 0 ? sujets[0].id : '',
        titre: '',
        description: '',
        fichier: null,
    });
    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        setErrors({ ...errors, [name]: '' });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData({ ...formData, fichier: file });
            if (!formData.titre) {
                setFormData(prev => ({ ...prev, titre: file.name.replace(/\.[^/.]+$/, '') }));
            }
            setErrors({ ...errors, fichier: '' });
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        const newErrors = {};
        if (!formData.fichier) newErrors.fichier = 'Veuillez sélectionner un fichier';
        if (!formData.titre.trim()) newErrors.titre = 'Le titre est requis';
        if (!formData.sujet_id) newErrors.sujet_id = 'Veuillez sélectionner un sujet';
        
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        onUpload(formData);
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <h2>Téléverser un fichier</h2>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Sujet *</label>
                        <select
                            name="sujet_id"
                            value={formData.sujet_id}
                            onChange={handleChange}
                            style={{
                                width: '100%',
                                padding: '12px 16px',
                                border: `1.5px solid ${errors.sujet_id ? '#BE185D' : '#E5E7EB'}`,
                                borderRadius: '8px',
                                fontSize: '14px',
                                background: '#FFFFFF',
                                color: '#1F2937',
                            }}
                        >
                            {sujets.map((s) => (
                                <option key={s.id} value={s.id}>
                                    {s.titre}
                                </option>
                            ))}
                        </select>
                        {errors.sujet_id && (
                            <span style={{ color: '#BE185D', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                                {errors.sujet_id}
                            </span>
                        )}
                    </div>

                    <div className="form-group">
                        <label>Titre *</label>
                        <input
                            type="text"
                            name="titre"
                            value={formData.titre}
                            onChange={handleChange}
                            placeholder="Titre du cours"
                            style={{
                                width: '100%',
                                padding: '12px 16px',
                                border: `1.5px solid ${errors.titre ? '#BE185D' : '#E5E7EB'}`,
                                borderRadius: '8px',
                                fontSize: '14px',
                                transition: 'border-color 0.3s',
                            }}
                        />
                        {errors.titre && (
                            <span style={{ color: '#BE185D', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                                {errors.titre}
                            </span>
                        )}
                    </div>

                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Description (optionnelle)"
                            rows="3"
                            style={{
                                width: '100%',
                                padding: '12px 16px',
                                border: '1.5px solid #E5E7EB',
                                borderRadius: '8px',
                                fontSize: '14px',
                                resize: 'vertical',
                                fontFamily: 'inherit',
                            }}
                        />
                    </div>

                    <div className="form-group">
                        <label>Fichier *</label>
                        <input
                            type="file"
                            onChange={handleFileChange}
                            style={{
                                width: '100%',
                                padding: '8px 0',
                                border: `1.5px solid ${errors.fichier ? '#BE185D' : '#E5E7EB'}`,
                                borderRadius: '8px',
                            }}
                        />
                        {errors.fichier && (
                            <span style={{ color: '#BE185D', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                                {errors.fichier}
                            </span>
                        )}
                        <small style={{ color: '#6B7280', display: 'block', marginTop: '4px' }}>
                            Formats acceptés : PDF, images, audio, vidéo, documents Office
                        </small>
                    </div>

                    <div className="modal-actions">
                        <button 
                            type="button" 
                            className="btn-secondary"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Annuler
                        </button>
                        <button 
                            type="submit" 
                            className="btn-primary"
                            disabled={loading}
                        >
                            {loading ? 'Téléversement en cours...' : 'Téléverser'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CourseUploadModal;