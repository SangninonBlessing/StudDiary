import React from 'react';
import { useNavigate } from 'react-router-dom';

const SubjectCard = ({ subject, onDelete, onEdit }) => {
    const navigate = useNavigate();

    const handleClick = () => {
        navigate(`/notes?sujet_id=${subject.id}`);
    };

    return (
        <div 
            className="subject-card" 
            
            onClick={handleClick}
        >
            <div className="subject-card-header">
                <h3 className="subject-title">{subject.titre}</h3>
                {subject.est_protege === 1 && (
                    <p className="subject-protected">🔒</p>
                )}
            </div>
            
            {subject.description && (
                <p className="subject-description">{subject.description}</p>
            )}
            
            <div className="subject-card-footer">
                <p className="subject-count">
                    {subject.nombre_notes || 0} notes
                </p>
                
                <p className="subject-date">
                    {new Date(subject.date_creation).toLocaleDateString()}
                </p>
            </div>

            {subject.est_protege !== 1 && (
                <div className="subject-card-actions">
                    <button 
                        className="btn-edit" 
                        onClick={(e) => { e.stopPropagation(); onEdit(subject); }}
                    >
                        ✏️
                    </button>
                    <button 
                        className="btn-delete" 
                        onClick={(e) => { e.stopPropagation(); onDelete(subject.id); }}
                    >
                        🗑️
                    </button>
                </div>
            )}
        </div>
    );
};

export default SubjectCard;