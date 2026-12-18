import { z } from 'zod';

export const createEnquirySchema = z
  .object({
    customerName: z.string().trim().min(2, 'Customer name is required').max(120),
    phone: z
      .string()
      .trim()
      .min(8, 'Valid phone number is required')
      .max(20, 'Phone number is too long'),
    email: z
      .string()
      .trim()
      .email('Enter a valid email address')
      .optional()
      .or(z.literal('')),
    enquiryType: z.string().trim().min(2).max(160).optional(),
    productOrService: z.string().trim().min(2).max(160).optional(),
    product: z.string().trim().optional(),
    productId: z.string().trim().optional(),
    service: z.string().trim().optional(),
    serviceId: z.string().trim().optional(),
    message: z.string().trim().min(8, 'Message must be at least 8 characters').max(2000),
    // Optional anti-spam honeypot (must stay empty)
    website: z.string().max(0, 'Spam detected').optional(),
  })
  .refine((data) => Boolean(data.enquiryType || data.productOrService), {
    message: 'Product or service subject is required',
    path: ['enquiryType'],
  });

export const updateEnquiryStatusSchema = z.object({
  status: z.enum(['New', 'Contacted', 'In Progress', 'Completed']),
});

export const updateEnquiryNotesSchema = z.object({
  adminNotes: z.string().trim().max(2000).optional(),
  internalNotes: z.string().trim().max(2000).optional(),
});

export const updateEnquirySchema = z.object({
  status: z.enum(['New', 'Contacted', 'In Progress', 'Completed']),
  adminNotes: z.string().trim().max(2000).optional(),
  internalNotes: z.string().trim().max(2000).optional(),
});
