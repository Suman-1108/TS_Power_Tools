import mongoose, { type Document, Schema, type Types } from 'mongoose';

export type EnquiryStatus = 'New' | 'Contacted' | 'In Progress' | 'Completed';

export interface IEnquiry extends Document {
  customerName: string;
  phone: string;
  email?: string;
  enquiryType: string;
  product?: Types.ObjectId | null;
  service?: Types.ObjectId | null;
  message: string;
  status: EnquiryStatus;
  adminNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const enquirySchema = new Schema<IEnquiry>(
  {
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      minlength: 8,
      maxlength: 20,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    enquiryType: {
      type: String,
      required: [true, 'Enquiry subject is required'],
      trim: true,
      maxlength: 160,
    },
    product: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
    },
    service: {
      type: Schema.Types.ObjectId,
      ref: 'Service',
      default: null,
    },
    message: {
      type: String,
      required: [true, 'Enquiry message is required'],
      trim: true,
      maxlength: 2000,
    },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'In Progress', 'Completed'],
      default: 'New',
    },
    adminNotes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
  },
  {
    collection: 'enquiries',
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const obj = ret as Record<string, unknown>;
        obj.id = String(obj._id);
        obj.productOrService = obj.enquiryType;
        obj.internalNotes = obj.adminNotes || '';
        obj.productId = obj.product ? String(obj.product) : null;
        obj.serviceId = obj.service ? String(obj.service) : null;
        delete obj._id;
        delete obj.__v;
        return obj;
      },
    },
  }
);

enquirySchema.index({ status: 1, createdAt: -1 });
enquirySchema.index({ customerName: 'text', phone: 'text', enquiryType: 'text' });

export const Enquiry = mongoose.model<IEnquiry>('Enquiry', enquirySchema);
