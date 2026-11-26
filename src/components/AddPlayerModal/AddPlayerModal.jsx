import { useState, useEffect, useRef } from 'react';
import { X, User, AlertCircle, CheckCircle } from 'lucide-react';
import './AddPlayerModal.css';

const ROLES = ['Batsman', 'Bowler', 'All-rounder', 'Wicketkeeper'];
const BATTING_STYLES = ['Right-hand Bat', 'Left-hand Bat'];
const BOWLING_STYLES = ['Right-arm Fast', 'Right-arm Medium', 'Right-arm Off-spin', 'Right-arm Leg-spin', 'Left-arm Fast', 'Left-arm Medium', 'Left-arm Spin', 'N/A'];

const EMPTY_FORM = {
  name: '',
  age: '',
  role: '',
  battingStyle: '',
  bowlingStyle: '',
};

const REQUIRED = ['name', 'age', 'role', 'battingStyle'];

export default function AddPlayerModal({ isOpen, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);
  const firstInputRef = useRef(null);

  // Reset whenever the modal opens
  useEffect(() => {
    if (isOpen) {
      setForm(EMPTY_FORM);
      setErrors({});
      setSaved(false);
      // Focus first field after transition
      setTimeout(() => firstInputRef.current?.focus(), 80);
    }
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    // Clear error on change
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  }

  function validate() {
    const next = {};
    if (!form.name.trim())         next.name        = 'Player name is required.';
    if (!form.age)                 next.age         = 'Age is required.';
    else if (form.age < 5 || form.age > 70)
                                   next.age         = 'Age must be between 5 and 70.';
    if (!form.role)                next.role        = 'Please select a role.';
    if (!form.battingStyle)        next.battingStyle = 'Please select a batting style.';
    return next;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    onSave({
      name: form.name.trim(),
      age: Number(form.age),
      role: form.role,
      battingStyle: form.battingStyle,
      bowlingStyle: form.bowlingStyle || 'N/A',
    });

    setSaved(true);
    setTimeout(() => { setSaved(false); onClose(); }, 1000);
  }

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">

        {/* Header */}
        <div className="modal__header">
          <div className="modal__header-left">
            <div className="modal__icon">
              <User size={18} />
            </div>
            <div>
              <h2 className="modal__title" id="modal-title">Add New Player</h2>
              <p className="modal__subtitle">Fill in the details to register a player</p>
            </div>
          </div>
          <button className="modal__close" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form className="modal__form" onSubmit={handleSubmit} noValidate>

          {/* Player Name */}
          <div className={`form-group ${errors.name ? 'form-group--error' : ''}`}>
            <label className="form-label" htmlFor="player-name">
              Player Name <span className="form-required">*</span>
            </label>
            <input
              id="player-name"
              ref={firstInputRef}
              type="text"
              className="form-input"
              placeholder="e.g. Virat Kohli"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              maxLength={60}
            />
            {errors.name && (
              <span className="form-error">
                <AlertCircle size={12} /> {errors.name}
              </span>
            )}
          </div>

          {/* Age + Role row */}
          <div className="form-row">
            <div className={`form-group ${errors.age ? 'form-group--error' : ''}`}>
              <label className="form-label" htmlFor="player-age">
                Age <span className="form-required">*</span>
              </label>
              <input
                id="player-age"
                type="number"
                className="form-input"
                placeholder="e.g. 24"
                min={5}
                max={70}
                value={form.age}
                onChange={(e) => handleChange('age', e.target.value)}
              />
              {errors.age && (
                <span className="form-error">
                  <AlertCircle size={12} /> {errors.age}
                </span>
              )}
            </div>

            <div className={`form-group ${errors.role ? 'form-group--error' : ''}`}>
              <label className="form-label" htmlFor="player-role">
                Role <span className="form-required">*</span>
              </label>
              <select
                id="player-role"
                className="form-select"
                value={form.role}
                onChange={(e) => handleChange('role', e.target.value)}
              >
                <option value="">Select role…</option>
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
              {errors.role && (
                <span className="form-error">
                  <AlertCircle size={12} /> {errors.role}
                </span>
              )}
            </div>
          </div>

          {/* Batting Style + Bowling Style row */}
          <div className="form-row">
            <div className={`form-group ${errors.battingStyle ? 'form-group--error' : ''}`}>
              <label className="form-label" htmlFor="batting-style">
                Batting Style <span className="form-required">*</span>
              </label>
              <select
                id="batting-style"
                className="form-select"
                value={form.battingStyle}
                onChange={(e) => handleChange('battingStyle', e.target.value)}
              >
                <option value="">Select style…</option>
                {BATTING_STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              {errors.battingStyle && (
                <span className="form-error">
                  <AlertCircle size={12} /> {errors.battingStyle}
                </span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="bowling-style">
                Bowling Style <span className="form-optional">(optional)</span>
              </label>
              <select
                id="bowling-style"
                className="form-select"
                value={form.bowlingStyle}
                onChange={(e) => handleChange('bowlingStyle', e.target.value)}
              >
                <option value="">Select style…</option>
                {BOWLING_STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          {/* Footer actions */}
          <div className="modal__footer">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className={`btn-primary ${saved ? 'btn-primary--saved' : ''}`}
              disabled={saved}
            >
              {saved ? (
                <><CheckCircle size={15} /> Saved!</>
              ) : (
                'Save Player'
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
