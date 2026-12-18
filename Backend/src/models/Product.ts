import mongoose, { type Document, Schema, type Types } from 'mongoose';

export type AvailabilityStatus =
  | 'In Stock'
  | 'Limited Stock'
  | 'On Order'
  | 'Out of Stock';

export interface IProductSpecification {
  key: string;
  value: string;
}

export interface IProductImage {
  _id?: Types.ObjectId;
  url: string;
  altText?: string;
  isPrimary?: boolean;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  category: Types.ObjectId;
  brand: Types.ObjectId;
  modelNumber: string;
  specifications: IProductSpecification[];
  images: IProductImage[];
  featuredImage?: string | null;
  isFeatured: boolean;
  isAvailable: boolean;
  availabilityStatus: AvailabilityStatus;
  status: 'active' | 'inactive';
  seoTitle?: string;
  seoDescription?: string;
  createdAt: Date;
  updatedAt: Date;
}

const productImageSchema = new Schema<IProductImage>(
  {
    url: { type: String, required: true, trim: true },
    altText: { type: String, trim: true, default: '' },
    isPrimary: { type: Boolean, default: false },
  },
  { _id: true }
);

const productSpecSchema = new Schema<IProductSpecification>(
  {
    key: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const productSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      minlength: 2,
      maxlength: 160,
    },
    slug: {
      type: String,
      required: [true, 'Product slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
    },
    shortDescription: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category reference is required'],
    },
    brand: {
      type: Schema.Types.ObjectId,
      ref: 'Brand',
      required: [true, 'Brand reference is required'],
    },
    modelNumber: {
      type: String,
      required: [true, 'Model number is required'],
      trim: true,
      maxlength: 100,
    },
    specifications: {
      type: [productSpecSchema],
      default: [],
    },
    images: {
      type: [productImageSchema],
      default: [],
    },
    featuredImage: {
      type: String,
      trim: true,
      default: null,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    availabilityStatus: {
      type: String,
      enum: ['In Stock', 'Limited Stock', 'On Order', 'Out of Stock'],
      default: 'In Stock',
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
    seoTitle: {
      type: String,
      trim: true,
      maxlength: 160,
      default: '',
    },
    seoDescription: {
      type: String,
      trim: true,
      maxlength: 320,
      default: '',
    },
  },
  {
    collection: 'products',
    timestamps: true,
  }
);

productSchema.index({ status: 1, isFeatured: 1, createdAt: -1 });
productSchema.index({ category: 1, brand: 1, status: 1 });
productSchema.index({ name: 'text', modelNumber: 'text', description: 'text' });

export const Product = mongoose.model<IProduct>('Product', productSchema);
