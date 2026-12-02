import mongoose from 'mongoose';

const doctorInquirySchema = new mongoose.Schema(
  {
    doctorName: { type: String, required: true, trim: true },
    clinicName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    specialty: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    insuranceAccepted: [{ type: String, trim: true }],
    notes: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'approved', 'rejected'],
      default: 'pending',
    },
    adminNote: { type: String, trim: true, default: '' },
  },
  { timestamps: true, collection: 'doctor_inquiries' }
);

export const DoctorInquiry = mongoose.model('DoctorInquiry', doctorInquirySchema);
