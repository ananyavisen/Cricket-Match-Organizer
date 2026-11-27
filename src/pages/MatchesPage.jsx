import { useState } from 'react';
import { Swords, Trash2, Calendar, MapPin, Shield, PlusCircle, Clock, PlayCircle } from 'lucide-react';
import './MatchesPage.css';

const STATUS_META = {
  upcoming:  { label: 'Upcoming',  cls: 'status--upcoming'  },
  ongoing:   { label: 'Ongoing',   cls: 'status--ongoing'   },
  completed: { label: 'Completed', cls: 'status--completed' },
};

export default function MatchesPage({ matches, onCreateMatch, onDeleteMatch, onOpenScoring }) {
  const [filter, setFilter] = useState('all');

  const filtered = filter === 'all'
    ? matches
    : matches.filter((m) => m.status === filter);

  const counts = {
    all:       matches.length,
    upcoming:  matches.filter((m) => m.status === 'upcoming').length,
    ongoing:   matches.filter((m) => m.status === 'ongoing').length,
    completed: matches.filter((m) => m.status === 'completed').length,
  };

  return (
    <div className="matches-page">

      {/* Header */}
      <div className="matches-page__header">
        <div>
          <h1 className="matches-page__title">Matches</h1>
          <p className="matches-page__subtitle">
            {matches.length} match{matches.length !== 1 ? 'es' : ''} created
          </p>
        </div>
        <button className="create-match-btn" onClick={onCreateMatch}>
          <PlusCircle size={16} />
          Create Match
        </button>
      </div>

      {/* Filter pills */}
      <div className="matches-filters">
        {[
          { key: 'all',       label: 'All'       },
          { key: 'upcoming',  label: 'Upcoming'  },
          { key: 'ongoing',   label: 'Ongoing'   },
          { key: 'completed', label: 'Completed' },
        ].map(({ key, label }) => (
          <button
            key={key}
            className={`filter-pill ${filter === key ? 'filter-pill--active' : ''}`}
            onClick={() => setFilter(key)}
          >
            {label}
            <span className="filter-pill__count">{counts[key]}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      {matches.length === 0 ? (
        <div className="matches-empty">
          <div className="matches-empty__icon"><Swords size={32} /></div>
          <h3 className="matches-empty__title">No matches yet</h3>
          <p className="matches-empty__desc">
            Click <strong>Create Match</strong> to schedule your first match.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="matches-empty">
          <div className="matches-empty__icon"><Swords size={32} /></div>
          <h3 className="matches-empty__title">No {filter} matches</h3>
          <p className="matches-empty__desc">No matches with this status yet.</p>
        </div>
      ) : (
        <div className="matches-list">
          {filtered.map((match) => (
            <MatchCard
              key={match.id}
              match={match}
              onDelete={() => onDeleteMatch(match.id)}
              onOpenScoring={() => onOpenScoring(match)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function MatchCard({ match, onDelete, onOpenScoring }) {
  const { label: statusLabel, cls: statusCls } = STATUS_META[match.status] ?? STATUS_META.upcoming;

  const dateStr = match.date
    ? new Date(match.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : '—';

  return (
    <div className="match-card">
      {/* Top row */}
      <div className="match-card__top">
        <div className="match-card__teams">
          <span className="match-card__team-name">{match.team1?.name ?? '—'}</span>
          <span className="match-card__vs">VS</span>
          <span className="match-card__team-name">{match.team2?.name ?? '—'}</span>
        </div>
        <div className="match-card__top-right">
          <span className={`match-status ${statusCls}`}>{statusLabel}</span>
          <button className="match-card__delete" onClick={onDelete} aria-label="Delete match">
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Meta row */}
      <div className="match-card__meta">
        <span className="match-card__meta-item"><Calendar size={12} /> {dateStr}</span>
        <span className="match-card__meta-sep">·</span>
        <span className="match-card__meta-item"><MapPin size={12} /> {match.venue}</span>
        <span className="match-card__meta-sep">·</span>
        <span className="match-card__meta-item"><Clock size={12} /> {match.overs} overs</span>
      </div>

      {/* Toss */}
      <div className="match-card__toss">
        <Shield size={12} />
        <span>
          <strong>{match.tossWinner?.name ?? '—'}</strong> won the toss and chose to <strong>{match.tossDecision}</strong>
        </span>
      </div>

      {/* Squads + score button */}
      <div className="match-card__bottom">
        <div className="match-card__squads">
          <div className="match-card__squad">
            <span className="match-card__squad-label">{match.team1?.name}</span>
            <span className="match-card__squad-count">{match.team1?.players?.length ?? 0} players</span>
          </div>
          <div className="match-card__squad-divider" />
          <div className="match-card__squad">
            <span className="match-card__squad-label">{match.team2?.name}</span>
            <span className="match-card__squad-count">{match.team2?.players?.length ?? 0} players</span>
          </div>
        </div>

        {/* Open scoring button */}
        {match.status !== 'completed' && (
          <button className="match-card__score-btn" onClick={onOpenScoring}>
            <PlayCircle size={15} />
            {match.status === 'ongoing' ? 'Resume Scoring' : 'Start Scoring'}
          </button>
        )}
      </div>
    </div>
  );
}
