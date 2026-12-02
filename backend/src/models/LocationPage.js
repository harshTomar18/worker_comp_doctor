import mongoose from 'mongoose';

const conditionSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const stepSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const faqItemSchema = new mongoose.Schema(
  {
    q: { type: String, trim: true, default: '' },
    a: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const internalLinkSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true, default: '' },
    url: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const locationPageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, trim: true },
    path: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: '' },
    state: { type: String, trim: true, default: '' },
    hero: {
      eyebrow: { type: String, trim: true, default: '' },
      title: { type: String, trim: true, default: '' },
      description: { type: String, trim: true, default: '' },
    },
    trustBadges: [{ type: String, trim: true }],
    networkHeading: { type: String, trim: true, default: '' },
    networkDescription: { type: String, trim: true, default: '' },
    about: {
      eyebrow: { type: String, trim: true, default: '' },
      title: { type: String, trim: true, default: '' },
      image: { type: String, trim: true, default: '' },
      content: { type: String, default: '' },
      paragraphs: [{ type: String, trim: true }],
    },
    conditionsEyebrow: { type: String, trim: true, default: '' },
    conditionsTitle: { type: String, trim: true, default: '' },
    conditions: [conditionSchema],
    processEyebrow: { type: String, trim: true, default: 'How It Works' },
    processTitle: { type: String, trim: true, default: '' },
    steps: [stepSchema],
    faqTitle: { type: String, trim: true, default: '' },
    faqs: [faqItemSchema],
    ctaBanner: {
      title: { type: String, trim: true, default: '' },
      description: { type: String, trim: true, default: '' },
    },
    internalLinksHeading: {
      type: String,
      trim: true,
      default: 'Explore Nearby Workers Comp Doctors & Specialties',
    },
    internalLinks: [internalLinkSchema],
    seo: {
      title: { type: String, trim: true, default: '' },
      description: { type: String, trim: true, default: '' },
      keywords: { type: String, trim: true, default: '' },
      canonical: { type: String, trim: true, default: '' },
      robots: { type: String, trim: true, default: 'index, follow' },
      schemaJson: { type: String, default: '' },
      autoGenerateSchema: { type: Boolean, default: true },
    },
    status: {
      type: String,
      enum: ['published', 'draft'],
      default: 'published',
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'location_pages' }
);

export const LocationPage = mongoose.model('LocationPage', locationPageSchema);
