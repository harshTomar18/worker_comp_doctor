import mongoose from 'mongoose';

const crmOutboxEventSchema = new mongoose.Schema(
  {
    externalLeadId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    idempotencyKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    leadType: {
      type: String,
      enum: ['appointment', 'doctor_inquiry'],
      required: true,
    },
    leadCollection: {
      type: String,
      enum: ['appointments', 'doctor_inquiries'],
      required: true,
    },
    payload: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'processing', 'synced', 'failed'],
      default: 'pending',
    },
    crmLeadId: {
      type: String,
      default: '',
      trim: true,
    },
    isDuplicate: {
      type: Boolean,
      default: false,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    maxAttempts: {
      type: Number,
      default: 10,
    },
    nextAttemptAt: {
      type: Date,
      default: Date.now,
    },
    lockedAt: {
      type: Date,
      default: null,
    },
    syncedAt: {
      type: Date,
      default: null,
    },
    lastHttpStatus: {
      type: Number,
      default: null,
    },
    lastError: {
      type: String,
      default: '',
    },
    lastResponse: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'crm_outbox_events',
  }
);

crmOutboxEventSchema.index({ status: 1, nextAttemptAt: 1 });
crmOutboxEventSchema.index({ createdAt: -1 });

export const CrmOutboxEvent = mongoose.model(
  'CrmOutboxEvent',
  crmOutboxEventSchema
);
