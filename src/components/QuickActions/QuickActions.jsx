import { Plus } from 'lucide-react';
import './QuickActions.css';

export default function QuickActions({ actions, onAction }) {
  return (
    <section className="quick-actions">
      <div className="quick-actions__header">
        <h2 className="quick-actions__title">Quick Actions</h2>
        <p className="quick-actions__desc">Get things done fast</p>
      </div>
      <div className="quick-actions__grid">
        {actions.map(({ icon: Icon, label, color, description, actionId }) => (
          <button
            key={label}
            className={`qa-btn qa-btn--${color}`}
            onClick={() => onAction?.(actionId)}
          >
            <div className="qa-btn__icon">
              <Icon size={20} />
            </div>
            <div className="qa-btn__text">
              <span className="qa-btn__label">{label}</span>
              <span className="qa-btn__desc">{description}</span>
            </div>
            <div className="qa-btn__plus">
              <Plus size={14} />
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
