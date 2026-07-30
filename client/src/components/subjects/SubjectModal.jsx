import React, { useState, useEffect } from 'react';
import InputField from '../common/InputField';

const SubjectModal = ({ 
    isOpen, 
    onClose, 
    onSave, 
    subject = null, 
    loading = false 
}) => {
    const [formData, setFormData] = useState({
        titre: '',
        description: '',
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (subject) {
            setFormData({
                titre: subject.titre || '',
                description: subject.description || '',
            });
        } else {
            setFormData({
                titre: '',
                description: '',
            });
        }
    }, [subject]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        setErrors({ ...errors, [name]: '' });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log("🔍 SubjectModal - handleSubmit appelé", formData); // ← Ajoute ce log

        // Validation
        if (!formData.titre.trim()) {
            setErrors({ titre: 'Le titre est requis' });
            return;
        }

        onSave(formData);
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <h2>{subject ? 'Modifier le sujet' : 'Nouveau sujet'}</h2>

                {errors.general && <div className="alert error">{errors.general}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Titre *</label>
                        <input
                            type="text"
                            name="titre"
                            value={formData.titre}
                            onChange={handleChange}
                            placeholder="Titre du sujet"
                            maxLength="100"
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
                            placeholder="Description du sujet (optionnel)"
                            rows="3"
                            maxLength="500"
                            style={{
                                width: '100%',
                                padding: '12px 16px',
                                border: '1.5px solid #E5E7EB',
                                borderRadius: '8px',
                                fontSize: '14px',
                                resize: 'vertical',
                                fontFamily: 'inherit',
                                transition: 'border-color 0.3s',
                            }}
                        />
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
                            {loading ? 'Enregistrement...' : subject ? 'Modifier' : 'Créer'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SubjectModal;