import { useState, useEffect, useRef } from 'react';
import { X, Swords, AlertCircle, CheckCircle } from 'lucide-react';
import './CreateMatchModal.css';

const EMPTY = {
  team1Id:      '',
  team2Id:      '',
  date:         '',
  venue:        '',
  overs:        '',
  tossWinnerId: '',
  tossDecision: '',
};

export default function CreateMatchModal({ isOpen, onClose, onSave, teams }) {
  const [form,   setForm]   = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saved,  setSaved]  = useState(false);
  const firstRef            = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setForm(EMPTY);
      setErrors({});
      setSaved(false);
      setTimeout(() => firstRef.current?.focus(), 80);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  function set(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  }

  // When team selection changes, reset toss winner if it's no longer valid
  function setTeam(field, value) {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      const validIds = [next.team1Id, next.team2Id].filter(Boolean);
      if (next.tossWinnerId && !validIds.includes(next.tossWinnerId)) {
        next.tossWinnerId = '';
      }
      return next;
    });
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  }

  function validate() {
    const e = {};
    if (!form.team1Id)                        e.team1Id      = 'Please select Team 1.';
    if (!form.team2Id)                        e.team2Id      = 'Please select Team 2.';
    if (form.team1Id && form.team1Id === form.team2Id)
                                              e.team2Id      = 'Team 1 and Team 2 must be different.';
    if (!form.date)                           e.date         = 'Match date is required.';
    if (!form.venue.trim())                   e.venue        = 'Venue is required.';
    if (!form.overs)                          e.overs        = 'Number of overs is required.';
    else if (Number(form.overs) < 1 || Number(form.overs) > 50)
                                              e.overs        = 'Overs must be between 1 and 50.';
    if (!form.tossWinnerId)                   e.tossWinnerId = 'Please select the toss winner.';
    if (!form.tossDecision)                   e.tossDecision = 'Please select Bat or Bowl.';
    return e;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    const team1 = teams.find((t) => t.id === form.team1Id);
    const team2 = teams.find((t) => t.id === form.team2Id);
    const tossWinner = teams.find((t) => t.id === form.tossWinnerId);

    onSave({
      team1,
      team2,
      date:         form.date,
      venue:        form.venue.trim(),
      overs:        Number(form.overs),
      tossWinner,
      tossDecision: form.tossDecision,
    });

    setSaved(true);
    setTimeout(() => { setSaved(false); onClose(); }, 1000);
  }

  if (!isOpen) return null;

  // Toss winner options: only the two selected teams
  const tossOptions = [form.team1Id, form.team2Id]
    .filter(Boolean)
    .map((id) => teams.find((t) => t.id === id))
    .filter(Boolean);

  return (
    <div
      className="modal-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal modal--match" role="dialog" aria-modal="true" aria-labelledby="match-modal-title">

        {/* Header */}
        <div className="modal__header">
          <div className="modal__header-left">
            <div className="modal__icon">
              <Swords size={18} />
            </div>
            <div>
              <h2 className="modal__title" id="match-modal-title">Create New Match</h2>
              <p className="modal__subtitle">Set up match details, teams, and toss</p>
            </div>
          </div>
          <button className="modal__close" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        {/* No teams warning */}
        {teams.length < 2 && (
          <div className="match-no-teams-banner">
            <AlertCircle size={15} />
            You need at least 2 teams to create a match. Go to&nbsp;<strong>Teams</strong>&nbsp;to create them first.
          </div>
        )}

        {/* Form */}
        <form className="modal__form" onSubmit={handleSubmit} noValidate>

          {/* Team 1 & Team 2 */}
          <div className="form-row">
            <div className={`form-group ${errors.team1Id ? 'form-group--error' : ''}`}>
              <label className="form-label" htmlFor="match-team1">
                Team 1 <span className="form-required">*</span>
              </label>
              <select
                id="match-team1"
                ref={firstRef}
                className="form-select"
                value={form.team1Id}
                onChange={(e) => setTeam('team1Id', e.target.value)}
              >
                <option value="">Select team…</option>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
              {errors.team1Id && <span className="form-error"><AlertCircle size={12} /> {errors.team1Id}</span>}
            </div>

            <div className={`form-group ${errors.team2Id ? 'form-group--error' : ''}`}>
              <label className="form-label" htmlFor="match-team2">
                Team 2 <span className="form-required">*</span>
              </label>
              <select
                id="match-team2"
                className="form-select"
                value={form.team2Id}
                onChange={(e) => setTeam('team2Id', e.target.value)}
              >
                <option value="">Select team…</option>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
              {errors.team2Id && <span className="form-error"><AlertCircle size={12} /> {errors.team2Id}</span>}
            </div>
          </div>

          {/* VS divider (decorative, only when both selected) */}
          {form.team1Id && form.team2Id && form.team1Id !== form.team2Id && (
            <div className="match-vs-row">
              <span className="match-vs-line" />
              <span className="match-vs-badge">VS</span>
              <span className="match-vs-line" />
            </div>
          )}

          {/* Date & Venue */}
          <div className="form-row">
            <div className={`form-group ${errors.date ? 'form-group--error' : ''}`}>
              <label className="form-label" htmlFor="match-date">
                Match Date <span className="form-required">*</span>
              </label>
              <input
                id="match-date"
                type="date"
                className="form-input"
                value={form.date}
                onChange={(e) => set('date', e.target.value)}
              />
              {errors.date && <span className="form-error"><AlertCircle size={12} /> {errors.date}</span>}
            </div>

            <div className={`form-group ${errors.overs ? 'form-group--error' : ''}`}>
              <label className="form-label" htmlFor="match-overs">
                Overs <span className="form-required">*</span>
              </label>
              <input
                id="match-overs"
                type="number"
                className="form-input"
                placeholder="e.g. 20"
                min={1}
                max={50}
                value={form.overs}
                onChange={(e) => set('overs', e.target.value)}
              />
              {errors.overs && <span className="form-error"><AlertCircle size={12} /> {errors.overs}</span>}
            </div>
          </div>

          <div className={`form-group ${errors.venue ? 'form-group--error' : ''}`}>
            <label className="form-label" htmlFor="match-venue">
              Venue <span className="form-required">*</span>
            </label>
            <input
              id="match-venue"
              type="text"
              className="form-input"
              placeholder="e.g. Wankhede Stadium, Mumbai"
              value={form.venue}
              onChange={(e) => set('venue', e.target.value)}
              maxLength={80}
            />
            {errors.venue && <span className="form-error"><AlertCircle size={12} /> {errors.venue}</span>}
          </div>

          {/* Toss */}
          <div className="match-toss-section">
            <p className="match-toss-heading">Toss</p>
            <div className="form-row">
              <div className={`form-group ${errors.tossWinnerId ? 'form-group--error' : ''}`}>
                <label className="form-label" htmlFor="match-toss-winner">
                  Toss Winner <span className="form-required">*</span>
                </label>
                <select
                  id="match-toss-winner"
                  className="form-select"
                  value={form.tossWinnerId}
                  onChange={(e) => set('tossWinnerId', e.target.value)}
                  disabled={tossOptions.length === 0}
                >
                  <option value="">Select team…</option>
                  {tossOptions.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
                {errors.tossWinnerId && <span className="form-error"><AlertCircle size={12} /> {errors.tossWinnerId}</span>}
              </div>

              <div className={`form-group ${errors.tossDecision ? 'form-group--error' : ''}`}>
                <label className="form-label" htmlFor="match-toss-decision">
                  Decision <span className="form-required">*</span>
                </label>
                <select
                  id="match-toss-decision"
                  className="form-select"
                  value={form.tossDecision}
                  onChange={(e) => set('tossDecision', e.target.value)}
                >
                  <option value="">Select…</option>
                  <option value="Bat">Bat</option>
                  <option value="Bowl">Bowl</option>
                </select>
                {errors.tossDecision && <span className="form-error"><AlertCircle size={12} /> {errors.tossDecision}</span>}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="modal__footer">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button
              type="submit"
              className={`btn-primary ${saved ? 'btn-primary--saved' : ''}`}
              disabled={saved || teams.length < 2}
            >
              {saved ? <><CheckCircle size={15} /> Saved!</> : 'Save Match'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
