import { Calendar, Inbox } from 'lucide-react';
import './RecentMatches.css';

export default function RecentMatches() {
  return (
    <section className="recent-matches">
      <div className="recent-matches__header">
        <div>
          <h2 className="recent-matches__title">Recent Matches</h2>
          <p className="recent-matches__subtitle">Your latest match activity</p>
        </div>
        <button className="recent-matches__view-all">
          <Calendar size={14} />
          View All
        </button>
      </div>

      {/* Empty state */}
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
          <span />
          <span />
          <span />
        </div>
      </div>
    </section>
  );
}
