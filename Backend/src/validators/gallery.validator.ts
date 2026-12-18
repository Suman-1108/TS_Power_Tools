import { z } from 'zod';

export const galleryCategorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required').max(80),
  slug: z.string().trim().optional(),
  description: z.string().trim().max(300).optional(),
});
