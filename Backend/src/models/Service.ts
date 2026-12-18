import mongoose, { type Document, Schema } from 'mongoose';
import type { EntityStatus } from './Category';

export interface IService extends Document {
  title: string;
  slug: string;
  shortDescription?: string;
  description: string;
  highlights: string[];
  image?: string | null;
  status: EntityStatus;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const serviceSchema = new Schema<IService>(
  {
    title: {
      type: String,
      required: [true, 'Service title is required'],
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: [true, 'Service slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    shortDescription: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    description: {
      type: String,
      required: [true, 'Service description is required'],
      trim: true,
    },
    highlights: {
      type: [String],
      default: [],
    },
    image: {
      type: String,
      trim: true,
      default: null,
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    collection: 'services',
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const obj = ret as Record<string, unknown>;
        obj.id = String(obj._id);
        obj.imageUrl = obj.image ?? null;
        obj.isActive = obj.status === 'active';
        delete obj._id;
        delete obj.__v;
        return obj;
      },
    },
  }
);

serviceSchema.index({ status: 1, displayOrder: 1 });

export const Service = mongoose.model<IService>('Service', serviceSchema);
