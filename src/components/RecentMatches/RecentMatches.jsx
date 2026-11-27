import { Calendar, Inbox, MapPin, Clock } from 'lucide-react';
import './RecentMatches.css';

const STATUS_META = {
  upcoming:  { label: 'Upcoming',  cls: 'rm-status--upcoming'  },
  ongoing:   { label: 'Ongoing',   cls: 'rm-status--ongoing'   },
  completed: { label: 'Completed', cls: 'rm-status--completed' },
};

export default function RecentMatches({ matches = [] }) {
  // Show at most the 5 most recent matches
  const recent = matches.slice(0, 5);

  return (
    <section className="recent-matches">
      <div className="recent-matches__header">
        <div>
          <h2 className="recent-matches__title">Recent Matches</h2>
          <p className="recent-matches__subtitle">Your latest match activity</p>
        </div>
        <span className="recent-matches__count">
          {matches.length} total
        </span>
      </div>

      {recent.length === 0 ? (
        /* ── Empty state ── */
        <div className="recent-matches__empty">
          <div className="recent-matches__empty-icon">
            <Inbox size={40} />
          </div>
          <h3 className="recent-matches__empty-title">No matches yet</h3>
          <p className="recent-matches__empty-desc">
            Once you create your first match, it will appear here.<br />
            Get started by clicking <strong>Create Match</strong> above.
          </p>
          <div className="recent-matches__empty-dots">
            <span /><span /><span />
          </div>
        </div>
      ) : (
        /* ── Match rows ── */
        <div className="recent-matches__list">
          {recent.map((match) => {
            const { label, cls } = STATUS_META[match.status] ?? STATUS_META.upcoming;
            const dateStr = match.date
              ? new Date(match.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
              : '—';

            return (
              <div key={match.id} className="rm-row">
                <div className="rm-row__teams">
                  <span className="rm-row__team">{match.team1?.name ?? '—'}</span>
                  <span className="rm-row__vs">VS</span>
                  <span className="rm-row__team">{match.team2?.name ?? '—'}</span>
                </div>
                <div className="rm-row__meta">
                  <span className="rm-row__meta-item"><Calendar size={11} /> {dateStr}</span>
                  <span className="rm-row__meta-item"><Clock size={11} /> {match.overs}ov</span>
                  <span className="rm-row__meta-item rm-row__venue"><MapPin size={11} /> {match.venue}</span>
                </div>
                <span className={`rm-status ${cls}`}>{label}</span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
