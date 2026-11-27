import { Shield, Trash2, Users, PlusCircle } from 'lucide-react';
import './TeamsPage.css';

export default function TeamsPage({ teams, onCreateTeam, onDeleteTeam }) {
  return (
    <div className="teams-page">

      {/* Page header */}
      <div className="teams-page__header">
        <div>
          <h1 className="teams-page__title">Teams</h1>
          <p className="teams-page__subtitle">
            {teams.length} team{teams.length !== 1 ? 's' : ''} created
          </p>
        </div>
        <button className="create-team-btn" onClick={onCreateTeam}>
          <PlusCircle size={16} />
          Create Team
        </button>
      </div>

      {/* Teams list / empty state */}
      {teams.length === 0 ? (
        <div className="teams-empty">
          <div className="teams-empty__icon">
            <Shield size={32} />
          </div>
          <h3 className="teams-empty__title">No teams yet</h3>
          <p className="teams-empty__desc">
            Click <strong>Create Team</strong> to build your first squad.
          </p>
        </div>
      ) : (
        <div className="teams-grid">
          {teams.map((team) => (
            <TeamCard key={team.id} team={team} onDelete={() => onDeleteTeam(team.id)} />
          ))}
        </div>
      )}
    </div>
  );
}

function TeamCard({ team, onDelete }) {
  return (
    <div className="team-card">
      {/* Card top */}
      <div className="team-card__top">
        <div className="team-card__icon">
          <Shield size={20} />
        </div>
        <button
          className="team-card__delete"
          onClick={onDelete}
          aria-label={`Delete ${team.name}`}
        >
          <Trash2 size={13} />
        </button>
      </div>

      <h3 className="team-card__name">{team.name}</h3>

      <div className="team-card__meta">
        <Users size={13} />
        <span>{team.players.length} player{team.players.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Player list */}
      <div className="team-card__players">
        {team.players.map((p) => (
          <div key={p.id} className="team-card__player-row">
            <span className={`tc-avatar tc-avatar--${p.role?.toLowerCase().replace(/[^a-z]/g, '') ?? 'batsman'}`}>
              {initials(p.name)}
            </span>
            <div className="tc-info">
              <span className="tc-name">{p.name}</span>
              <span className="tc-role">{p.role}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function initials(name = '') {
  return name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
}
