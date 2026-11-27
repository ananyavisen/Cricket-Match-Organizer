import { useState, useEffect, useRef } from 'react';
import { X, Shield, AlertCircle, CheckCircle, Search, Users } from 'lucide-react';
import './CreateTeamModal.css';

export default function CreateTeamModal({ isOpen, onClose, onSave, players }) {
  const [teamName, setTeamName]       = useState('');
  const [selected, setSelected]       = useState(new Set());
  const [search, setSearch]           = useState('');
  const [errors, setErrors]           = useState({});
  const [saved, setSaved]             = useState(false);
  const nameInputRef                  = useRef(null);

  // Reset whenever the modal opens
  useEffect(() => {
    if (isOpen) {
      setTeamName('');
      setSelected(new Set());
      setSearch('');
      setErrors({});
      setSaved(false);
      setTimeout(() => nameInputRef.current?.focus(), 80);
    }
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  function togglePlayer(id) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
    // Clear player error on any selection change
    if (errors.players) setErrors((prev) => ({ ...prev, players: '' }));
  }

  function validate() {
    const errs = {};
    if (!teamName.trim())    errs.name    = 'Team name is required.';
    if (selected.size < 2)   errs.players = 'Please select at least 2 players.';
    return errs;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    // Build the full player objects for the team
    const teamPlayers = players.filter((p) => selected.has(p.id));

    onSave({ name: teamName.trim(), players: teamPlayers });
    setSaved(true);
    setTimeout(() => { setSaved(false); onClose(); }, 1000);
  }

  if (!isOpen) return null;

  const filteredPlayers = players.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div
      className="modal-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal modal--team" role="dialog" aria-modal="true" aria-labelledby="team-modal-title">

        {/* ── Header ── */}
        <div className="modal__header">
          <div className="modal__header-left">
            <div className="modal__icon">
              <Shield size={18} />
            </div>
            <div>
              <h2 className="modal__title" id="team-modal-title">Create New Team</h2>
              <p className="modal__subtitle">Name your team and pick the players</p>
            </div>
          </div>
          <button className="modal__close" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        {/* ── Form ── */}
        <form className="modal__form" onSubmit={handleSubmit} noValidate>

          {/* Team Name */}
          <div className={`form-group ${errors.name ? 'form-group--error' : ''}`}>
            <label className="form-label" htmlFor="team-name">
              Team Name <span className="form-required">*</span>
            </label>
            <input
              id="team-name"
              ref={nameInputRef}
              type="text"
              className="form-input"
              placeholder="e.g. Mumbai Indians"
              value={teamName}
              onChange={(e) => {
                setTeamName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
              }}
              maxLength={60}
            />
            {errors.name && (
              <span className="form-error">
                <AlertCircle size={12} /> {errors.name}
              </span>
            )}
          </div>

          {/* Player picker */}
          <div className="form-group">
            <div className="team-players-label-row">
              <label className="form-label">
                Select Players <span className="form-required">*</span>
                <span className="form-optional"> (min. 2)</span>
              </label>
              <span className={`team-counter ${selected.size >= 2 ? 'team-counter--ok' : ''}`}>
                {selected.size} selected
              </span>
            </div>

            {/* Search within modal */}
            {players.length > 0 && (
              <div className="team-player-search">
                <Search size={13} className="team-player-search__icon" />
                <input
                  type="text"
                  className="team-player-search__input"
                  placeholder="Search players…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            )}

            {/* Player list */}
            {players.length === 0 ? (
              <div className="team-no-players">
                <Users size={22} />
                <p>No players added yet. Add players first before creating a team.</p>
              </div>
            ) : filteredPlayers.length === 0 ? (
              <div className="team-no-players team-no-players--search">
                <p>No players match your search.</p>
              </div>
            ) : (
              <div className="team-player-list">
                {filteredPlayers.map((p) => {
                  const isChecked = selected.has(p.id);
                  return (
                    <label
                      key={p.id}
                      className={`team-player-row ${isChecked ? 'team-player-row--checked' : ''}`}
                    >
                      <input
                        type="checkbox"
                        className="team-player-checkbox"
                        checked={isChecked}
                        onChange={() => togglePlayer(p.id)}
                      />
                      <span className={`team-player-avatar team-player-avatar--${p.role?.toLowerCase().replace(/[^a-z]/g, '') ?? 'batsman'}`}>
                        {initials(p.name)}
                      </span>
                      <div className="team-player-info">
                        <span className="team-player-name">{p.name}</span>
                        <span className="team-player-role">{p.role} · Age {p.age}</span>
                      </div>
                      <span className={`team-player-badge badge ${roleBadgeClass(p.role)}`}>{p.role}</span>
                    </label>
                  );
                })}
              </div>
            )}

            {errors.players && (
              <span className="form-error" style={{ marginTop: '4px' }}>
                <AlertCircle size={12} /> {errors.players}
              </span>
            )}
          </div>

          {/* Footer */}
          <div className="modal__footer">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className={`btn-primary ${saved ? 'btn-primary--saved' : ''}`}
              disabled={saved}
            >
              {saved ? <><CheckCircle size={15} /> Saved!</> : 'Save Team'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

/* ── helpers ── */
function initials(name = '') {
  return name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
}

function roleBadgeClass(role) {
  const map = {
    Batsman: 'badge--green',
    Bowler: 'badge--orange',
    'All-rounder': 'badge--purple',
    Wicketkeeper: 'badge--sky',
  };
  return map[role] ?? 'badge--green';
}
