import { Router } from 'express';
import {
  changePassword,
  getCurrentAdmin,
  updateAvatar,
  updateProfile,
} from '../controllers/auth.controller';
import {
  createBrand,
  deleteBrand,
  listBrands,
  toggleBrandStatus,
  updateBrand,
} from '../controllers/brand.controller';
import {
  createCategory,
  deleteCategory,
  listCategories,
  toggleCategoryStatus,
  updateCategory,
} from '../controllers/category.controller';
import { getDashboardOverview } from '../controllers/dashboard.controller';
import {
  deleteEnquiry,
  getEnquiryById,
  listEnquiries,
  updateEnquiry,
  updateEnquiryNotes,
  updateEnquiryStatus,
} from '../controllers/enquiry.controller';
import {
  createGalleryCategory,
  createGalleryItem,
  deleteGalleryCategory,
  deleteGalleryItem,
  updateGalleryItem,
} from '../controllers/gallery.controller';
import {
  createProduct,
  deleteProduct,
  deleteProductImage,
  listProducts,
  updateProduct,
} from '../controllers/product.controller';
import {
  createService,
  deleteService,
  listServices,
  toggleServiceStatus,
  updateService,
} from '../controllers/service.controller';
import {
  updateContactInfo,
  updateWebsiteSettings,
} from '../controllers/settings.controller';
import {
  authenticateAdmin,
  createImageUploader,
  requireRole,
  validateBody,
  verifyUploadedImageSignatures,
} from '../middleware';
import {
  changePasswordSchema,
  updateProfileSchema,
} from '../validators/auth.validator';
import {
  updateEnquiryNotesSchema,
  updateEnquirySchema,
  updateEnquiryStatusSchema,
} from '../validators/enquiry.validator';
import { galleryCategorySchema } from '../validators/gallery.validator';
import { contactInfoSchema } from '../validators/settings.validator';

const router = Router();

const productUpload = createImageUploader('products');
const categoryUpload = createImageUploader('categories');
const brandUpload = createImageUploader('brands');
const serviceUpload = createImageUploader('services');
const galleryUpload = createImageUploader('gallery');
const brandingUpload = createImageUploader('branding');
const avatarUpload = createImageUploader('avatars');

// All /admin routes require valid JWT authentication
router.use(authenticateAdmin);

// Dashboard
router.get('/dashboard', getDashboardOverview);

// Admin Profile & Password
router.get('/profile', getCurrentAdmin);
router.put('/profile', validateBody(updateProfileSchema), updateProfile);
router.put(
  '/profile/avatar',
  avatarUpload.single('avatar'),
  verifyUploadedImageSignatures,
  updateAvatar
);
router.put(
  '/change-password',
  validateBody(changePasswordSchema),
  changePassword
);

// Products Management
router.get('/products', listProducts);
router.post(
  '/products',
  productUpload.array('images', 8),
  verifyUploadedImageSignatures,
  createProduct
);
router.put(
  '/products/:id',
  productUpload.array('images', 8),
  verifyUploadedImageSignatures,
  updateProduct
);
router.delete(
  '/products/:id',
  requireRole('super_admin', 'admin'),
  deleteProduct
);
router.delete(
  '/products/:id/images/:imageId',
  requireRole('super_admin', 'admin'),
  deleteProductImage
);

// Categories Management
router.get('/categories', listCategories);
router.post(
  '/categories',
  categoryUpload.single('image'),
  verifyUploadedImageSignatures,
  createCategory
);
router.put(
  '/categories/:id',
  categoryUpload.single('image'),
  verifyUploadedImageSignatures,
  updateCategory
);
router.patch('/categories/:id/status', toggleCategoryStatus);
router.delete(
  '/categories/:id',
  requireRole('super_admin', 'admin'),
  deleteCategory
);

// Brands Management
router.get('/brands', listBrands);
router.post(
  '/brands',
  brandUpload.single('logo'),
  verifyUploadedImageSignatures,
  createBrand
);
router.put(
  '/brands/:id',
  brandUpload.single('logo'),
  verifyUploadedImageSignatures,
  updateBrand
);
router.patch('/brands/:id/status', toggleBrandStatus);
router.delete(
  '/brands/:id',
  requireRole('super_admin', 'admin'),
  deleteBrand
);

// Services Management
router.get('/services', listServices);
router.post(
  '/services',
  serviceUpload.single('image'),
  verifyUploadedImageSignatures,
  createService
);
router.put(
  '/services/:id',
  serviceUpload.single('image'),
  verifyUploadedImageSignatures,
  updateService
);
router.patch('/services/:id/status', toggleServiceStatus);
router.delete(
  '/services/:id',
  requireRole('super_admin', 'admin'),
  deleteService
);

// Enquiries Management
router.get('/enquiries', listEnquiries);
router.get('/enquiries/:id', getEnquiryById);
router.put('/enquiries/:id', validateBody(updateEnquirySchema), updateEnquiry);
router.put(
  '/enquiries/:id/status',
  validateBody(updateEnquiryStatusSchema),
  updateEnquiryStatus
);
router.put(
  '/enquiries/:id/notes',
  validateBody(updateEnquiryNotesSchema),
  updateEnquiryNotes
);
router.delete(
  '/enquiries/:id',
  requireRole('super_admin', 'admin'),
  deleteEnquiry
);

// Gallery Management (supports single or multiple images)
router.post(
  '/gallery/categories',
  validateBody(galleryCategorySchema),
  createGalleryCategory
);
router.delete(
  '/gallery/categories/:id',
  requireRole('super_admin', 'admin'),
  deleteGalleryCategory
);
router.post(
  '/gallery',
  galleryUpload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'images', maxCount: 10 },
  ]),
  verifyUploadedImageSignatures,
  createGalleryItem
);
router.put(
  '/gallery/:id',
  galleryUpload.single('image'),
  verifyUploadedImageSignatures,
  updateGalleryItem
);
router.delete(
  '/gallery/:id',
  requireRole('super_admin', 'admin'),
  deleteGalleryItem
);

// Website Settings & Contact Information (restricted to admin / super_admin)
router.put(
  '/settings',
  requireRole('super_admin', 'admin'),
  brandingUpload.single('logo'),
  verifyUploadedImageSignatures,
  updateWebsiteSettings
);
router.put(
  '/contact-info',
  requireRole('super_admin', 'admin'),
  validateBody(contactInfoSchema),
  updateContactInfo
);

export default router;
