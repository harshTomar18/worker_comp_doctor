import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import SeoHead from '../../components/common/SeoHead';
import ProviderCard from '../../components/cards/ProviderCard';
import { PROVIDERS, SPECIALTY_FILTERS } from '../../data/providers';
import {
  fetchPublicMaster,
  fetchPublicProviders,
} from '../../services/publicContentService';

export default function ProviderNetworkPage() {
  const [providers, setProviders] = useState(PROVIDERS);
  const [specialtyFilters, setSpecialtyFilters] = useState(SPECIALTY_FILTERS);
  const [activeSpecialty, setActiveSpecialty] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchPublicProviders()
      .then((list) => {
        if (Array.isArray(list)) setProviders(list);
      })
      .catch(() => {});
    fetchPublicMaster('specialty')
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          setSpecialtyFilters(['All', ...list.map((item) => item.name)]);
        }
      })
      .catch(() => {});
  }, []);

  const filteredProviders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return providers.filter((p) => {
      const matchesSpec =
        activeSpecialty === 'All' || p.category === activeSpecialty;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q) ||
        p.specialty.toLowerCase().includes(q);
      return matchesSpec && matchesQuery;
    });
  }, [providers, activeSpecialty, searchQuery]);

  return (
    <>
      <SeoHead
        title="Providers | Workers Comp Doctor Near Me in New York City"
        description="Explore our network of board-certified Workers' Compensation specialists across New York: Chiropractors, Orthopedic Surgeons, Pain Management Specialists, and Physical Therapists."
        canonical="https://workerscompdoctorsnearme.com/provider-network/"
      />

      <section className="page-banner">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Provider Network</span>
          </nav>
          <span className="eyebrow eyebrow-dark">Top Doctor</span>
          <h1>Explore Our Providers Network</h1>
          <p>
            Board-certified specialists committed to delivering the highest quality injury
            care across New York.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="filter-bar">
            <div className="filter-tabs" role="tablist" aria-label="Filter by specialty">
              {specialtyFilters.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={activeSpecialty === cat}
                  className={`filter-tab ${activeSpecialty === cat ? 'active' : ''}`}
                  onClick={() => setActiveSpecialty(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="search-input-wrap">
              <Search size={16} className="search-input-icon" aria-hidden="true" />
              <input
                type="search"
                className="search-input"
                placeholder="Search doctor, borough, or address..."
                aria-label="Search providers"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {filteredProviders.length === 0 ? (
            <div className="card text-center">
              <p className="lead">No doctors found matching your current filter.</p>
              <button
                type="button"
                className="btn btn-outline mt-4"
                onClick={() => {
                  setActiveSpecialty('All');
                  setSearchQuery('');
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-4">
              {filteredProviders.map((provider) => (
                <ProviderCard key={provider.id} provider={provider} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
