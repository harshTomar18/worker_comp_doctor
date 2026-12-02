export default function SearchFilter({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters = [],
  actions,
}) {
  return (
    <div className="admin-toolbar">
      <div className="admin-filter-group">
        <input
          type="search"
          className="admin-input"
          placeholder={searchPlaceholder}
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        {filters.map((f) => (
          <select
            key={f.key}
            className="admin-select"
            aria-label={f.label}
            value={f.value}
            onChange={(e) => f.onChange(e.target.value)}
          >
            {f.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        ))}
      </div>
      {actions && <div className="admin-filter-group">{actions}</div>}
    </div>
  );
}
