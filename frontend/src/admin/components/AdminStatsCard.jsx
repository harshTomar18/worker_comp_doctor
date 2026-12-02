export default function AdminStatsCard({ label, value, subtitle, icon: Icon }) {
  return (
    <div className="admin-stat-card">
      <div>
        <div className="admin-stat-label">{label}</div>
        <div className="admin-stat-value">{value}</div>
        {subtitle && <div className="admin-stat-sub">{subtitle}</div>}
      </div>
      {Icon && (
        <span className="admin-stat-icon" aria-hidden="true">
          <Icon size={20} />
        </span>
      )}
    </div>
  );
}
