import type { Enquiry } from './enquiry.types';
import type { Product } from './product.types';

export interface ContactInfo {
  phone: string;
  whatsappDisplay: string;
  whatsappNumber: string;
  email: string;
  address: string;
  businessHours?: string;
  mapEmbedUrl?: string;
  instagramUrl: string;
  youtubeUrl: string;
}

export interface WebsiteSettings {
  businessName: string;
  tagline: string;
  heroHeading: string;
  heroSubheading: string;
  establishedDate: string;
  aboutSummary: string;
  mission: string;
  vision: string;
  logoUrl?: string | null;
  seoTitle?: string;
  seoDescription?: string;
}

export interface DashboardStats {
  totalProducts: number;
  activeProducts: number;
  totalCategories: number;
  totalBrands: number;
  totalEnquiries: number;
  newEnquiries: number;
}

export interface DashboardOverview {
  stats: DashboardStats;
  recentEnquiries: Enquiry[];
  recentProducts: Product[];
}
