import { Trophy, Swords, Zap, CheckCircle2, Users, Shield } from 'lucide-react';
import StatCard from '../components/StatCard/StatCard';
import QuickActions from '../components/QuickActions/QuickActions';
import RecentMatches from '../components/RecentMatches/RecentMatches';
import './Dashboard.css';

const STATS = [
  { icon: Trophy,       label: 'Total Matches',     value: '0', color: 'green',  trend: 'All time'  },
  { icon: Zap,          label: 'Upcoming Matches',   value: '0', color: 'gold',   trend: 'Scheduled' },
  { icon: Swords,       label: 'Ongoing Matches',    value: '0', color: 'orange', trend: 'Live now'  },
  { icon: CheckCircle2, label: 'Completed Matches',  value: '0', color: 'blue',   trend: 'Finished'  },
];

const QUICK_ACTIONS = [
  { icon: Swords, label: 'Create Match', description: 'Set up a new cricket match', color: 'green',  actionId: 'create-match'  },
  { icon: Users,  label: 'Add Player',   description: 'Register a new player',      color: 'blue',   actionId: 'add-player'    },
  { icon: Shield, label: 'Create Team',  description: 'Build a new team roster',    color: 'purple', actionId: 'create-team'   },
];

export default function Dashboard({ onAction }) {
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

      {/* Bottom row: quick actions + recent matches */}
      <div className="dashboard__bottom-row">
        <div className="dashboard__recent-col">
          <RecentMatches />
        </div>
        <div className="dashboard__actions-col">
          <QuickActions actions={QUICK_ACTIONS} onAction={onAction} />
        </div>
      </div>
    </div>
  );
}
