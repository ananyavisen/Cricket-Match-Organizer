import { Bell, Search, ChevronDown } from 'lucide-react';
import './Header.css';

export default function Header() {
  return (
    <header className="header">
      <div className="header__left">
        <div className="header__greeting">
          <span className="header__wave">👋</span>
          <div>
            <h1 className="header__title">Welcome back, Organiser!</h1>
            <p className="header__subtitle">Here's what's happening with your matches today.</p>
          </div>
        </div>
      </div>

      <div className="header__right">
        {/* Search */}
        <div className="header__search">
          <Search size={15} className="header__search-icon" />
          <input
            type="text"
            placeholder="Search matches, players..."
            className="header__search-input"
          />
        </div>

        {/* Notification Bell */}
        <button className="header__icon-btn" aria-label="Notifications">
          <Bell size={18} />
          <span className="header__notif-dot" />
        </button>

        {/* Avatar */}
        <button className="header__avatar-btn">
          <div className="header__avatar">
            <span>OA</span>
          </div>
          <div className="header__avatar-info">
            <span className="header__avatar-name">Organiser</span>
            <span className="header__avatar-role">Admin</span>
          </div>
          <ChevronDown size={14} className="header__avatar-chevron" />
        </button>
      </div>
    </header>
  );
}
