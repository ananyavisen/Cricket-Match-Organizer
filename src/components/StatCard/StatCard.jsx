import './StatCard.css';

export default function StatCard({ icon: Icon, label, value, color, trend }) {
  return (
    <div className={`stat-card stat-card--${color}`}>
      <div className="stat-card__header">
        <div className="stat-card__icon-wrap">
          <Icon size={20} />
        </div>
        {trend && (
          <span className="stat-card__trend">
            {trend}
          </span>
        )}
      </div>
      <div className="stat-card__body">
        <p className="stat-card__value">{value}</p>
        <p className="stat-card__label">{label}</p>
      </div>
      <div className="stat-card__glow" />
    </div>
  );
}
