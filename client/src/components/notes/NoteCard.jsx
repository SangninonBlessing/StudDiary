import React from 'react';
import { useNavigate } from 'react-router-dom';

const NoteCard = ({ note, onDelete, onEdit, onToggleFavorite }) => {
    const navigate = useNavigate();

    const handleClick = () => {
        navigate(`/notes/${note.id}`);
    };

    const colors = {
        '#ffffff': '#FFFFFF',
        '#fef3c7': '#FEF3C7',
        '#dbeafe': '#DBEAFE',
        '#d1fae5': '#D1FAE5',
        '#fce4ec': '#FCE4EC',
        '#f3e8ff': '#F3E8FF',
    };

    const noteColor = note.couleur || '#ffffff';

    return (
        <div 
            className="note-card"
            style={{ backgroundColor: colors[noteColor] || '#FFFFFF' }}
            onClick={handleClick}
        >
            <div className="note-card-header">
                <h3 className="note-title">{note.titre}</h3>
                <div className="note-actions">
                    <button 
                        className="btn-favorite"
                        onClick={(e) => { e.stopPropagation(); onToggleFavorite(note.id); }}
                        title={note.est_favori ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                    >
                        {note.est_favori ? '⭐' : '☆'}
                    </button>
                    <button 
                        className="btn-edit"
                        onClick={(e) => { e.stopPropagation(); onEdit(note); }}
                        title="Modifier"
                    >
                        ✏️
                    </button>
                    <button 
                        className="btn-delete"
                        onClick={(e) => { e.stopPropagation(); onDelete(note.id); }}
                        title="Supprimer"
                    >
                        🗑️
                    </button>
                </div>
            </div>

            <div className="note-card-content">
                {note.contenu && (
                    <p className="note-text">
                        {note.contenu.length > 150 ? note.contenu.substring(0, 150) + '...' : note.contenu}
                    </p>
                )}
            </div>

            <div className="note-card-footer">
                
                <span className="note-date">
                    {new Date(note.date_modification).toLocaleDateString()}
                </span>
            </div>
        </div>
    );
};

export default NoteCard;