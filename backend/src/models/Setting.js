import mongoose from 'mongoose';

const settingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'site' },
    siteName: { type: String, default: '' },
    phoneDisplay: { type: String, default: '' },
    appointmentPhoneDisplay: { type: String, default: '' },
    email: { type: String, default: '' },
    address: { type: String, default: '' },
    hours: { type: String, default: '' },
    disclaimer: { type: String, default: '' },
  },
  { timestamps: true, collection: 'settings' }
);

export const Setting = mongoose.model('Setting', settingSchema);
