import mongoose, { type Document, Schema } from 'mongoose';

export interface ISetting extends Document {
  companyName: string;
  tagline: string;
  heroHeading: string;
  heroSubheading: string;
  aboutSummary: string;
  mission: string;
  vision: string;
  phone: string;
  email: string;
  address: string;
  businessHours: string;
  mapEmbedUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  openingDate: string;
  gstin?: string;
  logo?: string | null;
  seoTitle?: string;
  seoDescription?: string;
  createdAt: Date;
  updatedAt: Date;
}

const settingSchema = new Schema<ISetting>(
  {
    companyName: {
      type: String,
      required: true,
      trim: true,
      default: 'T.S Power Tools',
    },
    tagline: {
      type: String,
      trim: true,
      default: 'Powering Your Land. Empowering Your Future.',
    },
    heroHeading: {
      type: String,
      trim: true,
      default: 'Powering Your Land. Empowering Your Future.',
    },
    heroSubheading: {
      type: String,
      trim: true,
      default:
        'Authorized agricultural, forestry, and landscaping power equipment, genuine spare parts, grass cutting services, and certified workshop maintenance in Kanyakumari, Tamil Nadu.',
    },
    aboutSummary: {
      type: String,
      trim: true,
      default:
        'Established on 26 July 2024 in Melpalai, Kanyakumari, T.S Power Tools supplies dependable agricultural and gardening machinery, genuine OEM spare parts, and skilled field maintenance for farmers, estates, and landowners.',
    },
    mission: {
      type: String,
      trim: true,
      default:
        'To equip farmers, plantation owners, and landscaping professionals with durable, high-performance power tools backed by honest advice, genuine spare parts, and rapid after-sales service.',
    },
    vision: {
      type: String,
      trim: true,
      default:
        'To become the most trusted agricultural and industrial power equipment hub across South Tamil Nadu through reliable machinery, skilled servicing, and lasting customer partnerships.',
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      default: '8807165078',
    },
    email: {
      type: String,
      required: true,
      trim: true,
      default: 'tspowertools2023@gmail.com',
    },
    address: {
      type: String,
      required: true,
      trim: true,
      default:
        'IV-II-47/1, Melpalai, Kizhakkethottam, Edikodu, Kanyakumari, Tamil Nadu – 629152.',
    },
    businessHours: {
      type: String,
      trim: true,
      default: 'Monday – Saturday: 8:30 AM – 7:30 PM',
    },
    mapEmbedUrl: {
      type: String,
      trim: true,
      default:
        'https://www.google.com/maps?q=Melpalai,+Edikodu,+Kanyakumari,+Tamil+Nadu+629152&output=embed',
    },
    instagramUrl: {
      type: String,
      trim: true,
      default: 'https://www.instagram.com/ts_powertools',
    },
    youtubeUrl: {
      type: String,
      trim: true,
      default: 'https://youtube.com/@vinuts-d7n',
    },
    whatsappNumber: {
      type: String,
      trim: true,
      default: '918807165078',
    },
    whatsappDisplay: {
      type: String,
      trim: true,
      default: '+91 8807165078',
    },
    openingDate: {
      type: String,
      trim: true,
      default: '26 July 2024',
    },
    gstin: {
      type: String,
      trim: true,
      default: '',
    },
    logo: {
      type: String,
      trim: true,
      default: null,
    },
    seoTitle: {
      type: String,
      trim: true,
      default: 'T.S Power Tools | Agricultural & Gardening Power Equipment',
    },
    seoDescription: {
      type: String,
      trim: true,
      default:
        'T.S Power Tools in Kanyakumari offers Chain Saws, Brush Cutters, Earth Augers, Mini Tillers, genuine spare parts, and certified repair & grass cutting services.',
    },
  },
  {
    collection: 'settings',
    timestamps: true,
  }
);

export const Setting = mongoose.model<ISetting>('Setting', settingSchema);
