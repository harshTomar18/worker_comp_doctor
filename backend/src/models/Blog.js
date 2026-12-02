import mongoose from 'mongoose';

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 260 },
    slug: { type: String, required: true, unique: true, trim: true },
    excerpt: { type: String, default: '', trim: true },
    contentHtml: { type: String, required: true },
    featuredImage: { type: String, default: '', trim: true },
    categories: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
      },
    ],
    author: { type: String, default: '', trim: true },
    tags: { type: [String], default: [] },
    seo: {
      title: { type: String, default: '', trim: true },
      description: { type: String, default: '', trim: true },
      keywords: { type: String, default: '', trim: true },
      canonical: { type: String, default: '', trim: true },
      robots: { type: String, default: 'index, follow', trim: true },
    },
    status: {
      type: String,
      enum: ['published', 'draft', 'scheduled'],
      default: 'draft',
    },
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true, collection: 'blogs' }
);

blogSchema.index({ status: 1, publishedAt: -1 });

export const Blog = mongoose.model('Blog', blogSchema);
