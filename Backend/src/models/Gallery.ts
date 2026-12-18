import mongoose, { type Document, Schema, type Types } from 'mongoose';
import type { EntityStatus } from './Category';

export interface IGalleryCategory extends Document {
  name: string;
  slug: string;
  description?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const galleryCategorySchema = new Schema<IGalleryCategory>(
  {
    name: {
      type: String,
      required: [true, 'Gallery category name is required'],
      trim: true,
      maxlength: 80,
    },
    slug: {
      type: String,
      required: [true, 'Gallery category slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    collection: 'gallery_categories',
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const obj = ret as Record<string, unknown>;
        obj.id = String(obj._id);
        delete obj._id;
        delete obj.__v;
        return obj;
      },
    },
  }
);

export const GalleryCategory = mongoose.model<IGalleryCategory>(
  'GalleryCategory',
  galleryCategorySchema
);

export interface IGallery extends Document {
  title: string;
  image: string;
  category: Types.ObjectId;
  altText?: string;
  caption?: string;
  featured: boolean;
  displayOrder: number;
  status: EntityStatus;
  createdAt: Date;
  updatedAt: Date;
}

const gallerySchema = new Schema<IGallery>(
  {
    title: {
      type: String,
      required: [true, 'Photo title is required'],
      trim: true,
      maxlength: 140,
    },
    image: {
      type: String,
      required: [true, 'Image path is required'],
      trim: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'GalleryCategory',
      required: [true, 'Gallery category is required'],
    },
    altText: {
      type: String,
      trim: true,
      default: '',
    },
    caption: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    featured: {
      type: Boolean,
      default: false,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
  },
  {
    collection: 'galleries',
    timestamps: true,
  }
);

gallerySchema.index({ status: 1, category: 1, displayOrder: 1, createdAt: -1 });

export const Gallery = mongoose.model<IGallery>('Gallery', gallerySchema);
