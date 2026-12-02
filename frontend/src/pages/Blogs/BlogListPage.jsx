import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Calendar, Search } from 'lucide-react';
import SeoHead from '../../components/common/SeoHead';
import { BLOG_CATEGORIES, BLOG_POSTS } from '../../data/blogs';
import {
  fetchPublicBlogs,
  fetchPublicCategories,
  resolvePublicMedia,
} from '../../services/publicContentService';

export default function BlogListPage() {
  const { categorySlug } = useParams();
  const [posts, setPosts] = useState(BLOG_POSTS);
  const [categories, setCategories] = useState(BLOG_CATEGORIES);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchPublicBlogs()
      .then((list) => {
        if (Array.isArray(list)) setPosts(list);
      })
      .catch(() => {});
    fetchPublicCategories()
      .then((list) => {
        if (Array.isArray(list)) setCategories(list);
      })
      .catch(() => {});
  }, []);

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === categorySlug) || null,
    [categories, categorySlug]
  );

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesCat =
        !activeCategory ||
        post.categories.some((c) => c.slug === activeCategory.slug);
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [posts, activeCategory, searchQuery]);

  const seo = activeCategory
    ? activeCategory.seo
    : {
        title: 'Blogs | Workers Comp Doctor Near Me in NYC',
        description:
          'Read guides and resources on finding Workers’ Compensation doctors, medical specialists involved in work injury claims, and navigating insurance in New York.',
        canonical: 'https://workerscompdoctorsnearme.com/blogs/',
      };

  return (
    <>
      <SeoHead
        title={seo.title}
        description={seo.description}
        canonical={seo.canonical}
      />

      <section className="page-banner">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            {activeCategory ? (
              <>
                <Link to="/blogs/">Blogs</Link>
                <span>/</span>
                <span>{activeCategory.name}</span>
              </>
            ) : (
              <span>Blogs</span>
            )}
          </nav>
          <span className="eyebrow eyebrow-dark">Patient Resources &amp; Guides</span>
          <h1>
            {activeCategory
              ? `${activeCategory.name} Articles`
              : 'Workers’ Compensation Guides & Blog'}
          </h1>
          <p>
            Helpful resources for injured workers navigating medical care, specialty
            providers, and Workers’ Compensation in New York.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="filter-bar">
            <div className="filter-tabs" role="navigation" aria-label="Blog categories">
              <Link
                to="/blogs/"
                className={`filter-tab ${!activeCategory ? 'active' : ''}`}
              >
                All ({posts.length})
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.slug}
                  to={cat.path}
                  className={`filter-tab ${
                    activeCategory?.slug === cat.slug ? 'active' : ''
                  }`}
                >
                  {cat.name} ({cat.count})
                </Link>
              ))}
            </div>

            <div className="search-input-wrap">
              <Search size={16} className="search-input-icon" aria-hidden="true" />
              <input
                type="search"
                className="search-input"
                placeholder="Search articles..."
                aria-label="Search blog articles"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {filteredPosts.length === 0 ? (
            <div className="card text-center">
              <p className="lead">No articles matched your search.</p>
            </div>
          ) : (
            <div className="grid grid-3">
              {filteredPosts.map((post) => (
                <article key={post.id} className="card card-hover blog-card">
                  <Link to={post.path} className="blog-card-media">
                    <img
                      src={resolvePublicMedia(post.featuredImage)}
                      alt={post.title}
                      loading="lazy"
                      decoding="async"
                    />
                  </Link>
                  <div className="blog-card-body">
                    <div className="blog-meta">
                      <span>
                        <Calendar size={13} aria-hidden="true" /> {post.dateFormatted}
                      </span>
                      {post.categories[0] && (
                        <Link
                          to={post.categories[0].path}
                          className="tag-pill tag-pill-accent"
                        >
                          {post.categories[0].name}
                        </Link>
                      )}
                    </div>
                    <h3>
                      <Link to={post.path}>{post.title}</Link>
                    </h3>
                    <p>{post.excerpt}</p>
                    <Link to={post.path} className="btn btn-outline btn-sm">
                      Read Article
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
