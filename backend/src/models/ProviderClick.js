import mongoose from 'mongoose';

const providerClickSchema = new mongoose.Schema(
  {
    providerId: {
      type: String,
      default: '',
      index: true,
    },
    providerName: {
      type: String,
      required: true,
      trim: true,
    },
    specialty: {
      type: String,
      default: '',
      trim: true,
    },
    location: {
      type: String,
      default: '',
      trim: true,
    },
    phone: {
      type: String,
      default: '',
      trim: true,
    },
    buttonType: {
      type: String,
      enum: ['book_appointment', 'call'],
      required: true,
      index: true,
    },
    pagePath: {
      type: String,
      default: '/',
      trim: true,
    },
    ip: {
      type: String,
      default: '',
    },
    userAgent: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

export const ProviderClick = mongoose.model(
  'ProviderClick',
  providerClickSchema,
  'provider_clicks'
);
