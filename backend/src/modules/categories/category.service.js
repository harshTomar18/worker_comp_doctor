import { Category } from '../../models/Category.js';
import { Blog } from '../../models/Blog.js';
import { cleanString, slugify } from '../../utils/sanitize.js';

export async function listPublicCategories() {
  const categories = await Category.find({ isActive: true }).sort({ name: 1 }).lean();
  const counts = await Blog.aggregate([
    { $match: { status: 'published' } },
    { $unwind: '$categories' },
    { $group: { _id: '$categories', count: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [c._id.toString(), c.count]));
  return categories.map((c) => ({
    ...c,
    id: c._id,
    path: `/category/${c.slug}/`,
    count: countMap[c._id.toString()] || 0,
  }));
}

export async function listAdminCategories() {
  return Category.find().sort({ name: 1 }).lean();
}

export async function createCategory(payload) {
  const name = cleanString(payload.name);
  if (!name) {
    const err = new Error('Category name is required.');
    err.statusCode = 400;
    throw err;
  }
  const slug = slugify(payload.slug || name);
  return Category.create({
    name,
    slug,
    description: cleanString(payload.description),
    isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : true,
  });
}

export async function updateCategory(id, payload) {
  const doc = await Category.findById(id);
  if (!doc) {
    const err = new Error('Category not found.');
    err.statusCode = 404;
    throw err;
  }
  if (payload.name !== undefined) doc.name = cleanString(payload.name);
  if (payload.slug !== undefined) doc.slug = slugify(payload.slug);
  if (payload.description !== undefined) doc.description = cleanString(payload.description);
  if (payload.isActive !== undefined) doc.isActive = Boolean(payload.isActive);
  await doc.save();
  return doc;
}

export async function deleteCategory(id) {
  const inUse = await Blog.countDocuments({ categories: id });
  if (inUse > 0) {
    const err = new Error('Cannot delete category while blog posts are assigned to it.');
    err.statusCode = 400;
    throw err;
  }
  const doc = await Category.findByIdAndDelete(id);
  if (!doc) {
    const err = new Error('Category not found.');
    err.statusCode = 404;
    throw err;
  }
  return doc;
}
