import { LayoutDashboard, Users, Shield, Swords, History, Trophy } from 'lucide-react';
import './Sidebar.css';

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Dashboard',     id: 'dashboard' },
  { icon: Users,           label: 'Players',       id: 'players'   },
  { icon: Shield,          label: 'Teams',         id: 'teams'     },
  { icon: Swords,          label: 'Matches',       id: 'matches'   },
  { icon: History,         label: 'Match History', id: 'history'   },
];

export default function Sidebar({ active, onSelect }) {
  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar__logo">
        <div className="sidebar__logo-icon">
          <Trophy size={22} />
        </div>
        <div className="sidebar__logo-text">
          <span className="sidebar__logo-title">Cricket</span>
          <span className="sidebar__logo-sub">Organiser</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="sidebar__nav">
        <p className="sidebar__section-label">MAIN MENU</p>
        <ul className="sidebar__list">
          {NAV_ITEMS.map(({ icon: Icon, label, id }) => (
            <li key={id}>
              <button
                className={`sidebar__item ${active === id ? 'sidebar__item--active' : ''}`}
                onClick={() => onSelect(id)}
              >
                <span className="sidebar__item-icon">
                  <Icon size={18} />
                </span>
                <span className="sidebar__item-label">{label}</span>
                {active === id && <span className="sidebar__item-dot" />}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer */}
      <div className="sidebar__footer">
        <div className="sidebar__footer-badge">
          <Trophy size={14} />
          <span>Season 2026</span>
        </div>
      </div>
    </aside>
  );
}
