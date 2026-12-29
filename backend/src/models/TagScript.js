import mongoose from 'mongoose';

const targetingSchema = new mongoose.Schema(
  {
    mode: {
      type: String,
      enum: ['all', 'include', 'exclude'],
      default: 'all',
    },
    paths: {
      type: [String],
      default: [],
    },
  },
  { _id: false }
);

const tagScriptSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    type: {
      type: String,
      enum: ['gtm', 'custom'],
      default: 'custom',
    },
    gtmId: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },
    placement: {
      type: String,
      enum: ['head', 'body_start', 'body_end'],
      required: true,
      default: 'head',
    },
    code: {
      type: String,
      required: true,
    },
    detectedIds: {
      type: [String],
      default: [],
    },
    targeting: {
      type: targetingSchema,
      default: () => ({ mode: 'all', paths: [] }),
    },
    status: {
      type: String,
      enum: ['published', 'draft'],
      default: 'published',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    priority: {
      type: Number,
      default: 100,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminUser',
      default: null,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminUser',
      default: null,
    },
  },
  { timestamps: true, collection: 'tag_scripts' }
);

tagScriptSchema.index({ isActive: 1, status: 1, placement: 1, priority: 1 });
tagScriptSchema.index({ gtmId: 1 });

export const TagScript = mongoose.model('TagScript', tagScriptSchema);
