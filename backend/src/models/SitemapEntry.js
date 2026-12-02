import mongoose from 'mongoose';

const sitemapEntrySchema = new mongoose.Schema(
  {
    path: { type: String, required: true, unique: true, trim: true },
    source: {
      type: String,
      enum: ['core', 'location', 'blog', 'category', 'custom'],
      default: 'custom',
    },
    label: { type: String, trim: true, default: '' },
    changefreq: {
      type: String,
      enum: ['always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never'],
      default: 'weekly',
    },
    priority: { type: Number, min: 0, max: 1, default: 0.8 },
    isActive: { type: Boolean, default: true },
    lastmod: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: 'sitemap_entries' }
);

export const SitemapEntry = mongoose.model('SitemapEntry', sitemapEntrySchema);
