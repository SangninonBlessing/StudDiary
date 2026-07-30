import React from 'react';

const InputField = ({ 
    label, 
    type = 'text', 
    name, 
    value, 
    onChange, 
    required = false,
    error 
}) => {
    return (
        <div className="form-group">
            <label htmlFor={name}>{label}</label>
            <input
                type={type}
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                required={required}
                className={error ? 'error' : ''}
            />
            {error && <span className="error-message">{error}</span>}
        </div>
    );
};

export default InputField;  