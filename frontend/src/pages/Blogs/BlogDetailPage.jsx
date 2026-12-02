import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar } from 'lucide-react';
import SeoHead from '../../components/common/SeoHead';
import AppointmentForm from '../../components/forms/AppointmentForm';
import NotFoundPage from '../NotFoundPage';
import LocationPage from '../Locations/LocationPage';
import { BLOG_POSTS } from '../../data/blogs';
import { SITE } from '../../data/site';
import {
  fetchPublicBlogBySlug,
  fetchPublicBlogs,
  fetchPublicLocationPageBySlug,
  resolvePublicMedia,
} from '../../services/publicContentService';

export default function BlogDetailPage({ post: staticPost }) {
  const { slug } = useParams();
  const targetSlug = staticPost?.slug || slug;
  const [post, setPost] = useState(
    staticPost || BLOG_POSTS.find((p) => p.slug === targetSlug) || null
  );
  const [isLocationPage, setIsLocationPage] = useState(false);
  const [allPosts, setAllPosts] = useState(BLOG_POSTS);
  const [loading, setLoading] = useState(!post);

  useEffect(() => {
    if (!targetSlug) return;
    setIsLocationPage(false);
    fetchPublicBlogBySlug(targetSlug)
      .then((doc) => {
        if (doc) setPost(doc);
      })
      .catch(async () => {
        try {
          const locPage = await fetchPublicLocationPageBySlug(targetSlug);
          if (locPage) setIsLocationPage(true);
        } catch {
          // neither blog nor dynamic location page
        }
      })
      .finally(() => setLoading(false));

    fetchPublicBlogs()
      .then((list) => {
        if (Array.isArray(list)) setAllPosts(list);
      })
      .catch(() => {});
  }, [targetSlug]);

  const relatedPosts = useMemo(
    () => allPosts.filter((p) => p.slug !== post?.slug).slice(0, 3),
    [allPosts, post?.slug]
  );

  const articleSchema = useMemo(() => {
    if (!post) return null;
    return {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      description: post.seo?.description || '',
      datePublished: post.date,
      publisher: {
        '@type': 'Organization',
        name: SITE.name,
        url: SITE.domain,
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': post.seo?.canonical || '',
      },
    };
  }, [post]);

  if (isLocationPage) return <LocationPage locationSlug={targetSlug} />;
  if (loading) return <div className="container section">Loading article...</div>;
  if (!post) return <NotFoundPage />;

  return (
    <>
      <SeoHead
        title={post.seo?.title || post.title}
        description={post.seo?.description || post.excerpt}
        canonical={post.seo?.canonical}
        image={post.featuredImage}
        ogType="article"
        schema={articleSchema}
      />

      <section className="page-banner">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to="/blogs/">Blogs</Link>
            <span>/</span>
            <span>{post.title}</span>
          </nav>
          <div className="flex-wrap mb-4">
            {(post.categories || []).map((cat) => (
              <Link key={cat.slug} to={cat.path} className="eyebrow eyebrow-dark">
                {cat.name}
              </Link>
            ))}
          </div>
          <h1>{post.title}</h1>
          <p className="mt-2 inline-icon-row">
            <Calendar size={15} aria-hidden="true" /> Published {post.dateFormatted}
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container article-layout">
          <article className="article-prose">
            {post.featuredImage && (
              <div className="article-featured-img">
                <img src={resolvePublicMedia(post.featuredImage)} alt={post.title} />
              </div>
            )}

            <div dangerouslySetInnerHTML={{ __html: post.contentHtml }} />

            <div className="mt-8">
              <Link to="/blogs/" className="btn btn-outline">
                <ArrowLeft size={16} aria-hidden="true" />
                Back to All Articles
              </Link>
            </div>
          </article>

          <aside className="sticky-sidebar">
            <div className="form-card form-card-compact">
              <div className="form-card-header">
                <h3>Find Workers Comp Doctors Near You</h3>
                <p className="form-note">Doctor appointments are subject to availability.</p>
              </div>
              <AppointmentForm submitLabel="Submit Request" />
            </div>
          </aside>
        </div>
      </section>

      <section className="section section-surface">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">Keep Reading</span>
            <h2>Related Workers&apos; Compensation Guides</h2>
          </div>

          <div className="grid grid-3">
            {relatedPosts.map((rel) => (
              <article key={rel.id || rel.slug} className="card card-hover blog-card">
                <Link to={rel.path} className="blog-card-media">
                  <img
                    src={resolvePublicMedia(rel.featuredImage)}
                    alt={rel.title}
                    loading="lazy"
                  />
                </Link>
                <div className="blog-card-body">
                  <h3>
                    <Link to={rel.path}>{rel.title}</Link>
                  </h3>
                  <p>{rel.excerpt}</p>
                  <Link to={rel.path} className="btn btn-outline btn-sm">
                    Read Article
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
