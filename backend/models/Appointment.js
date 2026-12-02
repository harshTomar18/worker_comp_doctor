import mongoose from 'mongoose';

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: '' },
    changedBy: { type: String, default: '' },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const appointmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 150 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 255 },
    zipCode: { type: String, required: true, trim: true, maxlength: 15 },
    accidentDate: { type: String, required: true, trim: true },
    hasAttorney: { type: String, required: true, enum: ['Yes', 'No'] },
    message: { type: String, default: '', trim: true },
    doctorName: { type: String, default: '', trim: true },
    doctorPhone: { type: String, default: '', trim: true },
    refererTitle: { type: String, default: '', trim: true },
    appointmentTime: { type: String, default: '', trim: true },
    appointmentType: { type: String, default: '', trim: true },
    adminNotes: { type: String, default: '', trim: true },
    status: {
      type: String,
      default: 'pending',
      enum: [
        'pending',
        'confirmed',
        'completed',
        'cancelled',
        'new',
        'contacted',
        'scheduled',
        'closed',
      ],
    },
    statusHistory: { type: [statusHistorySchema], default: [] },
  },
  {
    timestamps: true,
    collection: 'appointments',
  }
);

appointmentSchema.index({ createdAt: -1 });
appointmentSchema.index({ status: 1, createdAt: -1 });
appointmentSchema.index({ email: 1 });

export const Appointment = mongoose.model('Appointment', appointmentSchema);
