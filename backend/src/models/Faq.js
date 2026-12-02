import mongoose from 'mongoose';

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
    category: { type: String, default: 'General', trim: true },
    locationSlug: { type: String, default: 'general', trim: true },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    schemaEligible: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'faqs' }
);

faqSchema.index({ locationSlug: 1, displayOrder: 1, isActive: 1 });

export const Faq = mongoose.model('Faq', faqSchema);
