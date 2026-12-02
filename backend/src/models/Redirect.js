import mongoose from 'mongoose';

const redirectSchema = new mongoose.Schema(
  {
    fromPath: { type: String, required: true, unique: true, trim: true },
    toPath: { type: String, required: true, trim: true },
    statusCode: { type: Number, enum: [301, 302], default: 301 },
    isActive: { type: Boolean, default: true },
    hits: { type: Number, default: 0 },
    notes: { type: String, trim: true, default: '' },
  },
  { timestamps: true, collection: 'redirects' }
);

export const Redirect = mongoose.model('Redirect', redirectSchema);
