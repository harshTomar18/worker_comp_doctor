import { Link } from 'react-router-dom';
import SeoHead from '../components/common/SeoHead';

export default function NotFoundPage() {
  return (
    <>
      <SeoHead
        title="Page Not Found | Workers Comp Doctor Near Me"
        description="The page you requested could not be found."
      />
      <section className="section">
        <div className="container">
          <div className="card centered-card text-center">
            <h1 className="mb-4">Page Not Found</h1>
            <p className="lead mb-6">
              The page you are looking for may have moved or does not exist.
            </p>
            <div className="centered-actions">
              <Link to="/" className="btn btn-primary">
                Go to Home
              </Link>
              <Link to="/provider-network/" className="btn btn-outline">
                Explore Provider Network
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
