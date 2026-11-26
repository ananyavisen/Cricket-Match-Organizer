import './PlaceholderPage.css';

export default function PlaceholderPage({ title, icon: Icon, description }) {
  return (
    <div className="placeholder-page">
      <div className="placeholder-page__content">
        <div className="placeholder-page__icon">
          <Icon size={36} />
        </div>
        <h2 className="placeholder-page__title">{title}</h2>
        <p className="placeholder-page__desc">{description}</p>
        <div className="placeholder-page__badge">Coming Soon</div>
      </div>
    </div>
  );
}
