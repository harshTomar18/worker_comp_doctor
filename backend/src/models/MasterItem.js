import mongoose from 'mongoose';

const masterItemSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      enum: ['specialty', 'location'],
    },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, trim: true },
    city: { type: String, trim: true, default: '' },
    state: { type: String, trim: true, default: '' },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'master_items' }
);

masterItemSchema.index({ type: 1, slug: 1 }, { unique: true });

export const MasterItem = mongoose.model('MasterItem', masterItemSchema);
