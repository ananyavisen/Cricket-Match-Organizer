import { Trophy, Swords, Zap, CheckCircle2, Users, Shield } from 'lucide-react';
import StatCard from '../components/StatCard/StatCard';
import QuickActions from '../components/QuickActions/QuickActions';
import RecentMatches from '../components/RecentMatches/RecentMatches';
import './Dashboard.css';

const QUICK_ACTIONS = [
  { icon: Swords, label: 'Create Match', description: 'Set up a new cricket match', color: 'green',  actionId: 'create-match' },
  { icon: Users,  label: 'Add Player',   description: 'Register a new player',      color: 'blue',   actionId: 'add-player'   },
  { icon: Shield, label: 'Create Team',  description: 'Build a new team roster',    color: 'purple', actionId: 'create-team'  },
];

export default function Dashboard({ onAction, matches = [] }) {
  const total     = matches.length;
  const upcoming  = matches.filter((m) => m.status === 'upcoming').length;
  const ongoing   = matches.filter((m) => m.status === 'ongoing').length;
  const completed = matches.filter((m) => m.status === 'completed').length;

  const STATS = [
    { icon: Trophy,       label: 'Total Matches',    value: String(total),     color: 'green',  trend: 'All time'  },
    { icon: Zap,          label: 'Upcoming Matches',  value: String(upcoming),  color: 'gold',   trend: 'Scheduled' },
    { icon: Swords,       label: 'Ongoing Matches',   value: String(ongoing),   color: 'orange', trend: 'Live now'  },
    { icon: CheckCircle2, label: 'Completed Matches', value: String(completed), color: 'blue',   trend: 'Finished'  },
  ];

  return (
    <div className="dashboard">
      {/* Stats row */}
      <section className="dashboard__stats-section">
        <div className="dashboard__section-header">
          <h2 className="dashboard__section-title">Overview</h2>
          <span className="dashboard__section-badge">Season 2026</span>
        </div>
        <div className="dashboard__stats-grid">
          {STATS.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </div>
      </section>

      {/* Bottom row */}
      <div className="dashboard__bottom-row">
        <div className="dashboard__recent-col">
          <RecentMatches matches={matches} />
        </div>
        <div className="dashboard__actions-col">
          <QuickActions actions={QUICK_ACTIONS} onAction={onAction} />
        </div>
      </div>
    </div>
  );
}
