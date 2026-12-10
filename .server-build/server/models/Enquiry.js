import mongoose, { Schema } from 'mongoose';
const enquirySchema = new Schema({
    name: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    email: { type: String, trim: true, lowercase: true, maxlength: 254, default: '' },
    company: { type: String, trim: true, maxlength: 120, default: '' },
    property: { type: String, required: true, trim: true, maxlength: 80 },
    location: { type: String, required: true, trim: true, maxlength: 120 },
    cameras: { type: Number, min: 0, max: 10000, default: null },
    service: { type: String, trim: true, maxlength: 100, default: '' },
    message: { type: String, trim: true, maxlength: 1500, default: '' },
    consent: { type: Boolean, required: true, validate: { validator: (value) => value === true, message: 'Consent is required.' } },
    planId: { type: String, trim: true, enum: ['', 'monthly', 'quarterly', 'half-yearly', 'annual'], default: '' },
    planName: { type: String, trim: true, maxlength: 30, default: '' },
    duration: { type: String, trim: true, maxlength: 20, default: '' },
    price: { type: Number, min: 0, default: null },
    monthlyRate: { type: Number, min: 0, default: null },
}, { timestamps: true, versionKey: false });
export const Enquiry = mongoose.model('Enquiry', enquirySchema);
