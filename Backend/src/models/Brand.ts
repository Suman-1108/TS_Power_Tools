import mongoose, { type Document, Schema } from 'mongoose';
import type { EntityStatus } from './Category';

export interface IBrand extends Document {
  name: string;
  slug: string;
  description?: string;
  logo?: string | null;
  status: EntityStatus;
  createdAt: Date;
  updatedAt: Date;
}

const brandSchema = new Schema<IBrand>(
  {
    name: {
      type: String,
      required: [true, 'Brand name is required'],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    slug: {
      type: String,
      required: [true, 'Brand slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    logo: {
      type: String,
      trim: true,
      default: null,
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
  },
  {
    collection: 'brands',
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const obj = ret as Record<string, unknown>;
        obj.id = String(obj._id);
        obj.logoUrl = obj.logo ?? null;
        obj.isActive = obj.status === 'active';
        delete obj._id;
        delete obj.__v;
        return obj;
      },
    },
  }
);

brandSchema.index({ status: 1, name: 1 });

export const Brand = mongoose.model<IBrand>('Brand', brandSchema);
