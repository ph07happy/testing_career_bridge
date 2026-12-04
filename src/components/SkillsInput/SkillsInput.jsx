import React, { useState, useMemo } from 'react';
import { Plus, X, Sparkles, Briefcase } from 'lucide-react';
import './SkillsInput.css';

const normalizeSkillList = (val) => {
  if (Array.isArray(val)) {
    return val.map((s) => String(s || '').trim()).filter(Boolean);
  }
  return String(val || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
};

const normalizeSuggestions = (suggestions = []) => {
  const seen = new Set();
  const list = [];
  suggestions.forEach((item) => {
    const obj =
      typeof item === 'string'
        ? { name: item.trim(), count: 0, fromEmployers: false }
        : {
            name: String(item?.name || '').trim(),
            count: Number(item?.count || 0),
            fromEmployers: Boolean(item?.fromEmployers)
          };
    if (!obj.name) return;
    const key = obj.name.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      list.push(obj);
    }
  });
  return list;
};

export const SkillsInput = ({
  label,
  name = 'skills',
  value = '',
  onChange,
  suggestions = [],
  suggestionsTitle = 'Suggested Skills',
  placeholder = 'Type a skill and press Enter or comma, or click suggestions below',
  hint,
  error,
  required = false,
  loadingSuggestions = false
}) => {
  const [draft, setDraft] = useState('');
  const [focused, setFocused] = useState(false);

  const selectedSkills = useMemo(() => normalizeSkillList(value), [value]);
  const selectedLower = useMemo(
    () => new Set(selectedSkills.map((s) => s.toLowerCase())),
    [selectedSkills]
  );

  const normalizedSuggestions = useMemo(() => normalizeSuggestions(suggestions), [suggestions]);

  const emitChange = (nextList) => {
    if (onChange) {
      onChange({
        target: {
          name,
          value: nextList.join(', ')
        }
      });
    }
  };

  const addSkills = (rawText) => {
    const incoming = normalizeSkillList(rawText);
    if (incoming.length === 0) return;

    const next = [...selectedSkills];
    const seen = new Set(selectedLower);
    let changed = false;

    incoming.forEach((skill) => {
      const key = skill.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        next.push(skill);
        changed = true;
      }
    });

    if (changed) {
      emitChange(next);
    }
  };

  const removeSkill = (skillToRemove) => {
    const next = selectedSkills.filter(
      (s) => s.toLowerCase() !== skillToRemove.toLowerCase()
    );
    emitChange(next);
  };

  const handleDraftChange = (e) => {
    const val = e.target.value;
    if (val.includes(',')) {
      const parts = val.split(',');
      const last = parts.pop();
      addSkills(parts);
      setDraft(last || '');
    } else {
      setDraft(val);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      if (draft.trim()) {
        e.preventDefault();
        addSkills(draft);
        setDraft('');
      }
    } else if (e.key === 'Backspace' && !draft && selectedSkills.length > 0) {
      removeSkill(selectedSkills[selectedSkills.length - 1]);
    }
  };

  const handleBlur = () => {
    if (draft.trim()) {
      addSkills(draft);
      setDraft('');
    }
    setFocused(false);
  };

  const availableSuggestions = useMemo(
    () => normalizedSuggestions.filter((s) => !selectedLower.has(s.name.toLowerCase())),
    [normalizedSuggestions, selectedLower]
  );

  const autocompleteMatches = useMemo(() => {
    const q = draft.trim().toLowerCase();
    if (!q) return [];
    return availableSuggestions.filter((s) => s.name.toLowerCase().includes(q)).slice(0, 8);
  }, [availableSuggestions, draft]);

  const quickChips = useMemo(() => availableSuggestions.slice(0, 16), [availableSuggestions]);

  return (
    <div className="form-field-wrapper skills-input-wrapper">
      {label && (
        <label htmlFor={`${name}-draft`} className="form-field-label">
          <span>
            {label}
            {required && <span className="field-required-star"> *</span>}
          </span>
        </label>
      )}

      <div className={`skills-box ${focused ? 'is-focused' : ''} ${error ? 'has-error' : ''}`}>
        {selectedSkills.length > 0 && (
          <div className="skills-selected-tags">
            {selectedSkills.map((skill) => (
              <span key={skill} className="skill-tag-pill">
                <span>{skill}</span>
                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  className="skill-tag-remove"
                  aria-label={`Remove ${skill}`}
                >
                  <X size={13} />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="skills-draft-row">
          <input
            id={`${name}-draft`}
            type="text"
            value={draft}
            onChange={handleDraftChange}
            onKeyDown={handleKeyDown}
            onFocus={() => setFocused(true)}
            onBlur={handleBlur}
            placeholder={placeholder}
            className="skills-draft-input"
            autoComplete="off"
          />
          {draft.trim() && (
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                addSkills(draft);
                setDraft('');
              }}
              className="btn btn-outline btn-sm skills-add-inline-btn"
            >
              <Plus size={14} />
              <span>Add</span>
            </button>
          )}
        </div>

        {focused && autocompleteMatches.length > 0 && (
          <div className="skills-autocomplete-menu" role="listbox">
            {autocompleteMatches.map((item) => (
              <button
                key={item.name}
                type="button"
                className="skills-autocomplete-option"
                onMouseDown={(e) => {
                  e.preventDefault();
                  addSkills(item.name);
                  setDraft('');
                }}
              >
                <span>{item.name}</span>
                {item.fromEmployers && item.count > 0 && (
                  <span className="skill-demand-badge">
                    {item.count} {item.count === 1 ? 'job' : 'jobs'}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Suggestions panel */}
      <div className="skills-suggestions-panel">
        <div className="skills-suggestions-header">
          <Sparkles size={14} />
          <span>{suggestionsTitle}</span>
        </div>

        {loadingSuggestions ? (
          <span className="skills-suggestions-loading">Loading employer skill suggestions...</span>
        ) : quickChips.length > 0 ? (
          <div className="skills-suggestions-chips">
            {quickChips.map((item) => (
              <button
                key={item.name}
                type="button"
                className={`skill-suggestion-chip ${item.fromEmployers ? 'is-employer-skill' : ''}`}
                onClick={() => addSkills(item.name)}
                title={
                  item.fromEmployers && item.count > 0
                    ? `Requested in ${item.count} active job posting${item.count > 1 ? 's' : ''}`
                    : `Add ${item.name}`
                }
              >
                <Plus size={12} />
                <span>{item.name}</span>
                {item.fromEmployers && item.count > 0 && (
                  <span className="skill-chip-count">
                    <Briefcase size={10} />
                    {item.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        ) : (
          <span className="skills-suggestions-empty">
            All suggested skills have been added, or type any custom skill above.
          </span>
        )}
      </div>

      {hint && !error && <span className="field-hint-text">{hint}</span>}
      {error && (
        <span className="field-error-text" role="alert">
          {error}
        </span>
      )}
    </div>
  );
};

export default SkillsInput;
