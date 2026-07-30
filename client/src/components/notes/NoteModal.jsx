import React, { useState, useEffect } from 'react';
import InputField from '../common/InputField';

const NoteModal = ({ 
    isOpen, 
    onClose, 
    onSave, 
    note = null, 
    sujets = [],
    loading = false 
}) => {
    const [formData, setFormData] = useState({
        titre: '',
        contenu: '',
        sujet_id: '',
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (note) {
            setFormData({
                titre: note.titre || '',
                contenu: note.contenu || '',
                sujet_id: note.sujet_id || '',
            });
        } else {
            setFormData({
                titre: '',
                contenu: '',
                sujet_id: sujets.length > 0 ? sujets[0].id : '',
            });
        }
    }, [note, sujets]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        setErrors({ ...errors, [name]: '' });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        // Validation
        const newErrors = {};
        if (!formData.titre.trim()) newErrors.titre = 'Le titre est requis';
        if (!formData.contenu.trim()) newErrors.contenu = 'Le contenu est requis';
        if (!formData.sujet_id) newErrors.sujet_id = 'Le sujet est requis';
        
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        onSave(formData);
    };

    if (!isOpen) return null;

    const modalStyles = {
        overlay: {
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(31, 41, 55, 0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
            animation: 'fadeIn 0.25s',
            padding: '20px',
        },
        content: {
            background: '#FFFFFF',
            padding: '32px',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '550px',
            maxHeight: '90vh',
            overflowY: 'auto',
            animation: 'slideUp 0.3s',
            boxShadow: '0 24px 48px rgba(0,0,0,0.15)',
        },
        title: {
            marginTop: 0,
            marginBottom: '20px',
            color: '#1F2937',
            fontSize: '22px',
            fontWeight: 700,
        },
        actions: {
            display: 'flex',
            gap: '12px',
            marginTop: '24px',
            justifyContent: 'flex-end',
        },
    };

    return (
        <div style={modalStyles.overlay} onClick={onClose}>
            <div style={modalStyles.content} onClick={(e) => e.stopPropagation()}>
                <h2 style={modalStyles.title}>
                    {note ? 'Modifier la note' : 'Nouvelle note'}
                </h2>

                <form onSubmit={handleSubmit}>
                    <InputField
                        label="Titre"
                        name="titre"
                        value={formData.titre}
                        onChange={handleChange}
                        required
                        error={errors.titre}
                        placeholder="Titre de la note"
                    />

                    <div className="form-group">
                        <label>Sujet</label>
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
                            {sujets.length === 0 ? (
                                <option value="">Aucun sujet disponible</option>
                            ) : (
                                sujets.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.titre}
                                    </option>
                                ))
                            )}
                        </select>
                        {errors.sujet_id && (
                            <span style={{ color: '#BE185D', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                                {errors.sujet_id}
                            </span>
                        )}
                    </div>

                    <div className="form-group">
                        <label>Contenu</label>
                        <textarea
                            name="contenu"
                            value={formData.contenu}
                            onChange={handleChange}
                            required
                            placeholder="Écrivez le contenu de votre note..."
                            rows="6"
                            style={{
                                width: '100%',
                                padding: '12px 16px',
                                border: `1.5px solid ${errors.contenu ? '#BE185D' : '#E5E7EB'}`,
                                borderRadius: '8px',
                                fontSize: '14px',
                                resize: 'vertical',
                                fontFamily: 'inherit',
                                background: '#FFFFFF',
                                color: '#1F2937',
                            }}
                        />
                        {errors.contenu && (
                            <span style={{ color: '#BE185D', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                                {errors.contenu}
                            </span>
                        )}
                    </div>

                    <div style={modalStyles.actions}>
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
                            {loading ? 'Enregistrement...' : note ? 'Modifier' : 'Créer'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default NoteModal;