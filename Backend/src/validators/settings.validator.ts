import { z } from 'zod';

export const contactInfoSchema = z.object({
  phone: z.string().trim().min(8, 'Phone number is required'),
  whatsappDisplay: z.string().trim().optional(),
  whatsappNumber: z.string().trim().min(10, 'WhatsApp number is required'),
  email: z.string().trim().email('Valid email is required'),
  address: z.string().trim().min(8, 'Business address is required'),
  businessHours: z.string().trim().optional(),
  mapEmbedUrl: z.string().trim().optional(),
  instagramUrl: z.string().trim().url('Invalid Instagram URL'),
  youtubeUrl: z.string().trim().url('Invalid YouTube URL'),
});
