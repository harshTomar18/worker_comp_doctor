import mongoose from 'mongoose';

const pageContentSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      enum: ['home', 'about', 'specialty'],
      index: true,
    },
    data: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
      default: {},
    },
    updatedBy: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { timestamps: true }
);

export const PageContent = mongoose.model('PageContent', pageContentSchema, 'page_contents');
