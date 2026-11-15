import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import './FormField.css';

export const FormField = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  error,
  hint,
  disabled = false,
  options = [],
  rows = 4,
  min,
  max,
  autoComplete
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const effectiveType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="form-field-wrapper">
      {label && (
        <label htmlFor={name} className="form-field-label">
          <span>
            {label}
            {required && <span className="field-required-star"> *</span>}
          </span>
        </label>
      )}

      <div className="field-input-container">
        {type === 'textarea' ? (
          <textarea
            id={name}
            name={name}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            rows={rows}
            className={`form-textarea ${error ? 'has-error' : ''}`}
          />
        ) : type === 'select' ? (
          <select
            id={name}
            name={name}
            value={value}
            onChange={onChange}
            required={required}
            disabled={disabled}
            className={`form-select ${error ? 'has-error' : ''}`}
          >
            {placeholder && <option value="">{placeholder}</option>}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        ) : (
          <input
            id={name}
            name={name}
            type={effectiveType}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            min={min}
            max={max}
            autoComplete={autoComplete}
            className={`form-input ${error ? 'has-error' : ''} ${isPassword ? 'pr-10' : ''}`}
          />
        )}

        {isPassword && (
          <button
            type="button"
            className="password-toggle-btn"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            tabIndex="-1"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>

      {hint && !error && <span className="field-hint-text">{hint}</span>}
      {error && <span className="field-error-text" role="alert">{error}</span>}
    </div>
  );
};

export default FormField;
