import mongoose from 'mongoose';

const providerSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: 180 },
    specialty: { type: String, required: true, trim: true, maxlength: 120 },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    location: { type: String, required: true, trim: true, maxlength: 100 },
    address: { type: String, required: true, trim: true, maxlength: 300 },
    city: { type: String, default: '', trim: true },
    state: { type: String, default: '', trim: true },
    zipCode: { type: String, default: '', trim: true },
    phone: { type: String, default: '', trim: true },
    email: { type: String, default: '', trim: true, lowercase: true },
    website: { type: String, default: '', trim: true },
    description: { type: String, default: '', trim: true },
    experience: { type: String, default: '', trim: true },
    services: { type: [String], default: [] },
    availability: { type: String, default: '', trim: true },
    image: { type: String, default: '', trim: true },
    insurance: { type: [String], default: ["Workers' Comp"] },
    verified: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'providers' }
);

providerSchema.index({ category: 1, location: 1, isActive: 1 });
providerSchema.index({ featured: 1, isActive: 1 });

export const Provider = mongoose.model('Provider', providerSchema);
