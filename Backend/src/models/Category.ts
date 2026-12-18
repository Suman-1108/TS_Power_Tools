import mongoose, { type Document, Schema } from 'mongoose';

export type EntityStatus = 'active' | 'inactive';

export interface ICategory extends Document {
  name: string;
  slug: string;
  description?: string;
  image?: string | null;
  status: EntityStatus;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<ICategory>(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    slug: {
      type: String,
      required: [true, 'Category slug is required'],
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
    collection: 'categories',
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

categorySchema.index({ status: 1, displayOrder: 1, name: 1 });

export const Category = mongoose.model<ICategory>('Category', categorySchema);
