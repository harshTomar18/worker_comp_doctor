export default function PageLoader() {
  return (
    <div className="page-loader" role="status" aria-live="polite" aria-label="Loading page">
      <div className="page-loader-card">
        <span className="page-loader-spinner" aria-hidden="true" />
        <span className="page-loader-text">Loading care options...</span>
      </div>
    </div>
  );
}
