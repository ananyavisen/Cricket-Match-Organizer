import { useState } from 'react';
import { Users, Search, Trash2, UserPlus } from 'lucide-react';
import './PlayersPage.css';

function getRoleInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

/* Colour-class for role badge */
function roleBadgeClass(role) {
  const map = {
    Batsman: 'badge--green',
    Bowler: 'badge--orange',
    'All-rounder': 'badge--purple',
    Wicketkeeper: 'badge--sky',
  };
  return map[role] ?? 'badge--green';
}

export default function PlayersPage({ players, onAddPlayer, onDeletePlayer }) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  const filtered = players.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase());
    const matchesRole =
      roleFilter === 'All' || p.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="players-page">

      {/* Page header */}
      <div className="players-page__header">
        <div>
          <h1 className="players-page__title">Players</h1>
          <p className="players-page__subtitle">
            {players.length} registered player{players.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button className="add-player-btn" onClick={onAddPlayer}>
          <UserPlus size={16} />
          Add Player
        </button>
      </div>

      {/* Toolbar: search + filter */}
      <div className="players-page__toolbar">
        <div className="players-search">
          <Search size={14} className="players-search__icon" />
          <input
            type="text"
            className="players-search__input"
            placeholder="Search players…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="players-filters">
          {['All', 'Batsman', 'Bowler', 'All-rounder', 'Wicketkeeper'].map((r) => (
            <button
              key={r}
              className={`filter-pill ${roleFilter === r ? 'filter-pill--active' : ''}`}
              onClick={() => setRoleFilter(r)}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Players list */}
      {filtered.length === 0 ? (
        <div className="players-empty">
          <div className="players-empty__icon">
            <Users size={32} />
          </div>
          {players.length === 0 ? (
            <>
              <h3 className="players-empty__title">No players yet</h3>
              <p className="players-empty__desc">
                Click <strong>Add Player</strong> to register your first player.
              </p>
            </>
          ) : (
            <>
              <h3 className="players-empty__title">No results found</h3>
              <p className="players-empty__desc">Try a different name or filter.</p>
            </>
          )}
        </div>
      ) : (
        <div className="players-grid">
          {filtered.map((player) => (
            <PlayerCard
              key={player.id}
              player={player}
              onDelete={() => onDeletePlayer(player.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function PlayerCard({ player, onDelete }) {
  const initials = getRoleInitials(player.name);
  const badgeClass = roleBadgeClass(player.role);

  return (
    <div className="player-card">
      <div className="player-card__top">
        {/* Avatar */}
        <div className={`player-card__avatar player-card__avatar--${player.role?.toLowerCase().replace('-', '') ?? 'batsman'}`}>
          {initials}
        </div>

        {/* Delete */}
        <button
          className="player-card__delete"
          onClick={onDelete}
          aria-label={`Remove ${player.name}`}
        >
          <Trash2 size={13} />
        </button>
      </div>

      <h3 className="player-card__name">{player.name}</h3>

      <div className="player-card__meta">
        <span className={`badge ${badgeClass}`}>{player.role}</span>
        <span className="player-card__age">Age {player.age}</span>
      </div>

      <div className="player-card__details">
        <div className="player-card__detail-row">
          <span className="player-card__detail-label">Batting</span>
          <span className="player-card__detail-value">{player.battingStyle}</span>
        </div>
        {player.bowlingStyle && player.bowlingStyle !== 'N/A' && (
          <div className="player-card__detail-row">
            <span className="player-card__detail-label">Bowling</span>
            <span className="player-card__detail-value">{player.bowlingStyle}</span>
          </div>
        )}
      </div>
    </div>
  );
}
