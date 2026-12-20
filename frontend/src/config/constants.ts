import { PUBLIC_ASSETS } from '@/assets';
import type { ContactInfo, WebsiteSettings } from '@/interfaces';

const DEFAULT_API_BASE_URL = import.meta.env.DEV
  ? 'http://localhost:5000/api/v1'
  : '/api/v1';

const rawApiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '').trim();
const isRemoteBrowser =
  typeof window !== 'undefined' &&
  !/^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);
const isLocalApiUrl = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(
  rawApiBaseUrl
);

export const API_BASE_URL =
  rawApiBaseUrl && !(isRemoteBrowser && isLocalApiUrl)
    ? rawApiBaseUrl
    : DEFAULT_API_BASE_URL;

export const API_ORIGIN = API_BASE_URL.replace(/\/api\/v\d+\/?$/, '');

export const WHATSAPP_INTL_NUMBER =
  import.meta.env.VITE_WHATSAPP_NUMBER || '918807165078';

export const DEFAULT_LOGO_PATH = PUBLIC_ASSETS.logo;

export const DEFAULT_CONTACT_INFO: ContactInfo = {
  phone: '8807165078',
  whatsappDisplay: '+91 8807165078',
  whatsappNumber: WHATSAPP_INTL_NUMBER,
  email: 'tspowertools2023@gmail.com',
  address:
    'IV-II-47/1, Melpalai, Kizhakkethottam, Edikodu, Kanyakumari, Tamil Nadu – 629152.',
  businessHours: 'Monday – Saturday: 8:30 AM – 7:30 PM',
  mapEmbedUrl:
    'https://www.google.com/maps?q=Melpalai,+Edikodu,+Kanyakumari,+Tamil+Nadu+629152&output=embed',
  instagramUrl: 'https://www.instagram.com/ts_powertools',
  youtubeUrl: 'https://youtube.com/@vinuts-d7n',
};

export const DEFAULT_WEBSITE_SETTINGS: WebsiteSettings = {
  businessName: 'T.S Power Tools',
  tagline: 'Powering Your Land. Empowering Your Future.',
  heroHeading: 'Powering Your Land. Empowering Your Future.',
  heroSubheading:
    'Authorized agricultural, forestry, and landscaping power equipment, genuine spare parts, grass cutting services, and certified workshop maintenance in Kanyakumari, Tamil Nadu.',
  establishedDate: '26 July 2024',
  aboutSummary:
    'Established on 26 July 2024 in Melpalai, Kanyakumari, T.S Power Tools supplies dependable agricultural and gardening machinery, genuine OEM spare parts, and skilled field maintenance for farmers, estates, and landowners.',
  mission:
    'To equip farmers, plantation owners, and landscaping professionals with durable, high-performance power tools backed by honest advice, genuine spare parts, and rapid after-sales service.',
  vision:
    'To become the most trusted agricultural and industrial power equipment hub across South Tamil Nadu through reliable machinery, skilled servicing, and lasting customer partnerships.',
  logoUrl: DEFAULT_LOGO_PATH,
  seoTitle: 'T.S Power Tools | Agricultural & Gardening Power Equipment',
  seoDescription:
    'T.S Power Tools in Kanyakumari offers Chain Saws, Brush Cutters, Earth Augers, Mini Tillers, genuine spare parts, and certified repair & grass cutting services.',
};

export const CORE_PRODUCT_CATEGORIES = [
  'Chain Saw',
  'Brush Cutter',
  'Earth Auger',
  'Mini Tiller',
  'Hedge Trimmer',
  'Petrol Blower',
  'Sprayer',
  'Nylon Trimmer Line',
  'Spare Parts',
  'Accessories',
] as const;

export const CORE_BRANDS = [
  'Kisan Kraft',
  'Husqvarna',
  'NIKKO',
  'STIHL',
  'EMAS',
  'G45',
] as const;

export const CORE_SERVICES = [
  'Equipment Sales',
  'Spare Parts',
  'Grass Cutting Services',
  'Equipment Maintenance',
  'Repair Services',
] as const;

export const ENQUIRY_STATUSES = [
  'New',
  'Contacted',
  'In Progress',
  'Completed',
] as const;

export const AVAILABILITY_STATUSES = [
  'In Stock',
  'Limited Stock',
  'On Order',
  'Out of Stock',
] as const;
