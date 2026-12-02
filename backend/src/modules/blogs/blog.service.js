import { Blog } from '../../models/Blog.js';
import { cleanString, sanitizeHtml, slugify } from '../../utils/sanitize.js';

function mapPublicBlog(doc) {
  const pubDate = doc.publishedAt || doc.createdAt;
  return {
    id: doc._id.toString(),
    slug: doc.slug,
    path: `/${doc.slug}/`,
    title: doc.title,
    date: pubDate ? new Date(pubDate).toISOString() : '',
    dateFormatted: pubDate
      ? new Date(pubDate).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })
      : '',
    excerpt: doc.excerpt || '',
    featuredImage: doc.featuredImage || '',
    categories: (doc.categories || []).map((c) => ({
      id: c._id,
      name: c.name,
      slug: c.slug,
      path: `/category/${c.slug}/`,
    })),
    author: doc.author || '',
    tags: doc.tags || [],
    contentHtml: doc.contentHtml,
    seo: {
      title: doc.seo?.title || doc.title,
      description: doc.seo?.description || doc.excerpt || '',
      keywords: doc.seo?.keywords || '',
      canonical: doc.seo?.canonical || `https://workerscompdoctorsnearme.com/${doc.slug}/`,
      robots: doc.seo?.robots || 'index, follow',
    },
  };
}

export async function listPublicBlogs({ category, search }) {
  const filter = { status: 'published' };
  if (search) {
    const rx = new RegExp(search.trim(), 'i');
    filter.$or = [{ title: rx }, { excerpt: rx }];
  }
  let docs = await Blog.find(filter)
    .populate('categories', 'name slug')
    .sort({ publishedAt: -1, createdAt: -1 })
    .lean();

  if (category) {
    docs = docs.filter((b) =>
      (b.categories || []).some((c) => c.slug === category)
    );
  }
  return docs.map(mapPublicBlog);
}

export async function getPublicBlogBySlug(slug) {
  const doc = await Blog.findOne({ slug, status: 'published' })
    .populate('categories', 'name slug')
    .lean();
  if (!doc) {
    const err = new Error('Blog article not found.');
    err.statusCode = 404;
    throw err;
  }
  return mapPublicBlog(doc);
}

export async function listAdminBlogs({ page = 1, limit = 12, search = '', status = '' }) {
  const filter = {};
  if (status && status !== 'all') filter.status = status;
  if (search) {
    const rx = new RegExp(search.trim(), 'i');
    filter.$or = [{ title: rx }, { slug: rx }, { author: rx }];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    Blog.find(filter)
      .populate('categories', 'name slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Blog.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  };
}

export async function getAdminBlogById(id) {
  const doc = await Blog.findById(id).populate('categories', 'name slug').lean();
  if (!doc) {
    const err = new Error('Blog post not found.');
    err.statusCode = 404;
    throw err;
  }
  return doc;
}

export async function createBlog(payload) {
  const title = cleanString(payload.title);
  const contentHtml = sanitizeHtml(payload.contentHtml || '');
  if (!title || !contentHtml) {
    const err = new Error('Blog title and content are required.');
    err.statusCode = 400;
    throw err;
  }

  const slug = slugify(payload.slug || title);
  if (!slug) {
    const err = new Error('A valid URL slug is required.');
    err.statusCode = 400;
    throw err;
  }

  const status = ['published', 'draft', 'scheduled'].includes(payload.status)
    ? payload.status
    : 'draft';

  return Blog.create({
    title,
    slug,
    excerpt: cleanString(payload.excerpt),
    contentHtml,
    featuredImage: cleanString(payload.featuredImage),
    categories: Array.isArray(payload.categories) ? payload.categories : [],
    author: cleanString(payload.author),
    tags: Array.isArray(payload.tags) ? payload.tags : [],
    seo: {
      title: cleanString(payload.seo?.title) || title,
      description: cleanString(payload.seo?.description),
      keywords: cleanString(payload.seo?.keywords),
      canonical:
        cleanString(payload.seo?.canonical) ||
        `https://workerscompdoctorsnearme.com/${slug}/`,
      robots: cleanString(payload.seo?.robots) || 'index, follow',
    },
    status,
    publishedAt:
      status === 'published'
        ? payload.publishedAt
          ? new Date(payload.publishedAt)
          : new Date()
        : payload.publishedAt
          ? new Date(payload.publishedAt)
          : null,
  });
}

export async function updateBlog(id, payload) {
  const doc = await Blog.findById(id);
  if (!doc) {
    const err = new Error('Blog post not found.');
    err.statusCode = 404;
    throw err;
  }

  if (payload.title !== undefined) doc.title = cleanString(payload.title);
  if (payload.slug !== undefined) doc.slug = slugify(payload.slug);
  if (payload.excerpt !== undefined) doc.excerpt = cleanString(payload.excerpt);
  if (payload.contentHtml !== undefined) doc.contentHtml = sanitizeHtml(payload.contentHtml);
  if (payload.featuredImage !== undefined) doc.featuredImage = cleanString(payload.featuredImage);
  if (Array.isArray(payload.categories)) doc.categories = payload.categories;
  if (payload.author !== undefined) doc.author = cleanString(payload.author);
  if (Array.isArray(payload.tags)) doc.tags = payload.tags;
  if (payload.seo) {
    doc.seo = {
      title: cleanString(payload.seo.title ?? doc.seo?.title),
      description: cleanString(payload.seo.description ?? doc.seo?.description),
      keywords: cleanString(payload.seo.keywords ?? doc.seo?.keywords),
      canonical: cleanString(payload.seo.canonical ?? doc.seo?.canonical),
      robots: cleanString(payload.seo.robots ?? doc.seo?.robots) || 'index, follow',
    };
  }
  if (payload.status !== undefined && ['published', 'draft', 'scheduled'].includes(payload.status)) {
    doc.status = payload.status;
    if (payload.status === 'published' && !doc.publishedAt) {
      doc.publishedAt = new Date();
    }
  }
  if (payload.publishedAt !== undefined) {
    doc.publishedAt = payload.publishedAt ? new Date(payload.publishedAt) : null;
  }

  await doc.save();
  return doc;
}

export async function updateBlogStatus(id, status) {
  if (!['published', 'draft', 'scheduled'].includes(status)) {
    const err = new Error('Invalid blog status.');
    err.statusCode = 400;
    throw err;
  }
  const doc = await Blog.findById(id);
  if (!doc) {
    const err = new Error('Blog post not found.');
    err.statusCode = 404;
    throw err;
  }
  doc.status = status;
  if (status === 'published' && !doc.publishedAt) {
    doc.publishedAt = new Date();
  }
  await doc.save();
  return doc;
}

export async function deleteBlog(id) {
  const doc = await Blog.findByIdAndDelete(id);
  if (!doc) {
    const err = new Error('Blog post not found.');
    err.statusCode = 404;
    throw err;
  }
  return doc;
}
