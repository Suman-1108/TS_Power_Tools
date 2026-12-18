import { Router } from 'express';
import { getBrandBySlug, listBrands } from '../controllers/brand.controller';
import {
  getCategoryBySlug,
  listCategories,
} from '../controllers/category.controller';
import { createEnquiry } from '../controllers/enquiry.controller';
import {
  listGalleryCategories,
  listGalleryItems,
} from '../controllers/gallery.controller';
import {
  getFeaturedProducts,
  getProductBySlugOrId,
  listProducts,
  searchProducts,
} from '../controllers/product.controller';
import { getServiceBySlug, listServices } from '../controllers/service.controller';
import {
  getContactInfo,
  getWebsiteSettings,
} from '../controllers/settings.controller';
import { enquirySubmissionLimiter, validateBody } from '../middleware';
import { createEnquirySchema } from '../validators/enquiry.validator';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'T.S Power Tools API is healthy',
    data: { status: 'ok', timestamp: new Date().toISOString() },
  });
});

// Products (specific static paths MUST come before :slug)
router.get('/products/featured', getFeaturedProducts);
router.get('/products/search', searchProducts);
router.get('/products/slug/:slug', getProductBySlugOrId);
router.get('/products/:slug', getProductBySlugOrId);
router.get('/products', listProducts);

// Categories
router.get('/categories', listCategories);
router.get('/categories/:slug', getCategoryBySlug);

// Brands
router.get('/brands', listBrands);
router.get('/brands/:slug', getBrandBySlug);

// Services
router.get('/services', listServices);
router.get('/services/:slug', getServiceBySlug);

// Customer Enquiries (Public submission only - never expose private enquiries)
router.post(
  '/enquiries',
  enquirySubmissionLimiter,
  validateBody(createEnquirySchema),
  createEnquiry
);

// Gallery
router.get('/gallery/categories', listGalleryCategories);
router.get('/gallery', listGalleryItems);

// Settings & Contact Info
router.get('/settings', getWebsiteSettings);
router.get('/contact-info', getContactInfo);

export default router;
