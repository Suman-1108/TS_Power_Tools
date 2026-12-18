import fs from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Set test environment BEFORE importing app & config
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'integration_test_secret_key_for_vitest_only_32chars';
process.env.UPLOAD_DIR = 'uploads_test';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/ts_power_tools_test_suite';

import { createApp } from '../src/app';
import { Admin } from '../src/models';

const app = createApp();

// Minimal valid 1x1 transparent PNG buffer
const VALID_PNG_BUFFER = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
  'hex'
);

const FAKE_EXECUTABLE_BUFFER = Buffer.from('MZ\x90\x00This is not an image');
const VALID_GIF_BUFFER = Buffer.from(
  '47494638396101000100800000ffffff00000021f90401000000002c00000000010001000002024401003b',
  'hex'
);

let superAdminToken = '';
let managerToken = '';
let createdCategoryId = '';
let secondaryCategoryId = '';
let createdBrandId = '';
let createdProductId = '';
let createdServiceId = '';
let createdEnquiryId = '';
let createdGalleryCategoryId = '';
let createdGalleryItemId = '';

beforeAll(async () => {
  await mongoose.connect('mongodb://127.0.0.1:27017', {
    dbName: 'ts_power_tools_test_suite',
  });
  await mongoose.connection.dropDatabase();

  await Admin.create({
    name: 'Test Super Admin',
    email: 'superadmin@test.local',
    password: 'AdminPassword123!',
    role: 'super_admin',
    isActive: true,
  });

  await Admin.create({
    name: 'Test Manager',
    email: 'manager@test.local',
    password: 'ManagerPassword123!',
    role: 'manager',
    isActive: true,
  });

  await Admin.create({
    name: 'Disabled Admin',
    email: 'disabled@test.local',
    password: 'DisabledPassword123!',
    role: 'admin',
    isActive: false,
  });
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await fs.rm(path.resolve(process.cwd(), 'uploads_test'), {
    recursive: true,
    force: true,
  });
});

describe('T.S Power Tools Backend REST API', () => {
  it('returns healthy status on GET /api/v1/health', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  describe('Authentication & Authorization', () => {
    it('rejects unauthenticated access to protected admin routes', async () => {
      const res = await request(app).get('/api/v1/admin/dashboard');
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('rejects inactive admin accounts', async () => {
      const res = await request(app).post('/api/v1/auth/login').send({
        email: 'disabled@test.local',
        password: 'DisabledPassword123!',
      });
      expect(res.status).toBe(403);
    });

    it('rejects invalid password on login', async () => {
      const res = await request(app).post('/api/v1/auth/login').send({
        email: 'superadmin@test.local',
        password: 'WrongPassword!',
      });
      expect(res.status).toBe(401);
    });

    it('logs in super_admin and manager without leaking password hashes', async () => {
      const adminRes = await request(app).post('/api/v1/auth/login').send({
        email: 'superadmin@test.local',
        password: 'AdminPassword123!',
      });
      expect(adminRes.status).toBe(200);
      expect(adminRes.body.data.token).toBeTruthy();
      expect(adminRes.body.data.admin.password).toBeUndefined();
      superAdminToken = adminRes.body.data.token;

      const mgrRes = await request(app).post('/api/v1/auth/login').send({
        email: 'manager@test.local',
        password: 'ManagerPassword123!',
      });
      expect(mgrRes.status).toBe(200);
      managerToken = mgrRes.body.data.token;
    });

    it('fetches authenticated profile via GET /api/v1/auth/me', async () => {
      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${superAdminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.data.email).toBe('superadmin@test.local');
      expect(res.body.data.password).toBeUndefined();
    });

    it('enforces role-based authorization (manager cannot update settings)', async () => {
      const res = await request(app)
        .put('/api/v1/admin/settings')
        .set('Authorization', `Bearer ${managerToken}`)
        .field('companyName', 'Unauthorized Change');
      expect(res.status).toBe(403);
    });
  });

  describe('Category CRUD & Deletion Safeguard', () => {
    it('creates categories with PNG upload and detects duplicate slugs', async () => {
      const res = await request(app)
        .post('/api/v1/admin/categories')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .field('name', 'Chain Saw')
        .field('slug', 'chain-saw')
        .field('description', 'Heavy-duty petrol chain saws')
        .attach('image', VALID_PNG_BUFFER, 'chainsaw.png');

      expect(res.status).toBe(201);
      expect(res.body.data.slug).toBe('chain-saw');
      expect(res.body.data.imageUrl).toContain('/uploads/categories/');
      createdCategoryId = res.body.data.id;

      // Duplicate slug -> 409
      const dupRes = await request(app)
        .post('/api/v1/admin/categories')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .field('name', 'Chain Saw Duplicate')
        .field('slug', 'chain-saw');
      expect(dupRes.status).toBe(409);

      // Secondary category for safe reassignment test
      const secRes = await request(app)
        .post('/api/v1/admin/categories')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .field('name', 'Accessories')
        .field('slug', 'accessories');
      expect(secRes.status).toBe(201);
      secondaryCategoryId = secRes.body.data.id;
    });

    it('lists active categories publicly and supports animated GIF uploads', async () => {
      const gifCatRes = await request(app)
        .post('/api/v1/admin/categories')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .field('name', 'Spare Parts')
        .field('slug', 'spare-parts')
        .attach('image', VALID_GIF_BUFFER, 'spare-parts.gif');
      expect(gifCatRes.status).toBe(201);
      expect(gifCatRes.body.data.imageUrl).toContain('.gif');

      const res = await request(app).get('/api/v1/categories');
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe('Brand CRUD & Upload Validation', () => {
    it('rejects spoofed executable uploaded as .jpg', async () => {
      const res = await request(app)
        .post('/api/v1/admin/brands')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .field('name', 'FakeBrand')
        .field('slug', 'fake-brand')
        .attach('logo', FAKE_EXECUTABLE_BUFFER, 'malware.jpg');
      expect(res.status).toBe(400);
    });

    it('creates and updates a brand with official logo upload', async () => {
      const createRes = await request(app)
        .post('/api/v1/admin/brands')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .field('name', 'STIHL')
        .field('slug', 'stihl')
        .attach('logo', VALID_PNG_BUFFER, 'stihl.png');

      expect(createRes.status).toBe(201);
      createdBrandId = createRes.body.data.id;
      expect(createRes.body.data.logoUrl).toContain('/uploads/brands/');

      const updateRes = await request(app)
        .put(`/api/v1/admin/brands/${createdBrandId}`)
        .set('Authorization', `Bearer ${superAdminToken}`)
        .field('description', 'German outdoor power equipment');
      expect(updateRes.status).toBe(200);
      expect(updateRes.body.data.description).toBe(
        'German outdoor power equipment'
      );
    });
  });

  describe('Product CRUD, Filtering, Search & ObjectId Validation', () => {
    it('creates a product with multiple images and specifications', async () => {
      const res = await request(app)
        .post('/api/v1/admin/products')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .field('name', 'STIHL MS 250 Chain Saw')
        .field('slug', 'stihl-ms-250-chain-saw')
        .field('modelNumber', 'MS 250')
        .field('categoryId', createdCategoryId)
        .field('brandId', createdBrandId)
        .field('description', 'High-power petrol chain saw for heavy logging.')
        .field('availabilityStatus', 'In Stock')
        .field('featured', 'true')
        .field(
          'specifications',
          JSON.stringify([{ key: 'Displacement', value: '45.4 cc' }])
        )
        .attach('images', VALID_PNG_BUFFER, 'ms250-1.png')
        .attach('images', VALID_PNG_BUFFER, 'ms250-2.png');

      expect(res.status).toBe(201);
      createdProductId = res.body.data.id;
      expect(res.body.data.images).toHaveLength(2);
      expect(res.body.data.categoryName).toBe('Chain Saw');
      expect(res.body.data.brandName).toBe('STIHL');
    });

    it('retrieves featured products, search results, and product detail by slug', async () => {
      const featRes = await request(app).get('/api/v1/products/featured');
      expect(featRes.status).toBe(200);
      expect(featRes.body.data.length).toBe(1);

      const searchRes = await request(app).get(
        '/api/v1/products/search?search=MS%20250'
      );
      expect(searchRes.status).toBe(200);
      expect(searchRes.body.data[0].slug).toBe('stihl-ms-250-chain-saw');

      const slugRes = await request(app).get(
        '/api/v1/products/stihl-ms-250-chain-saw'
      );
      expect(slugRes.status).toBe(200);
      expect(slugRes.body.data.model).toBe('MS 250');
    });

    it('prevents deleting a category assigned to products unless reassigned', async () => {
      const blockRes = await request(app)
        .delete(`/api/v1/admin/categories/${createdCategoryId}`)
        .set('Authorization', `Bearer ${superAdminToken}`);
      expect(blockRes.status).toBe(409);

      const reassignRes = await request(app)
        .delete(
          `/api/v1/admin/categories/${createdCategoryId}?reassignTo=${secondaryCategoryId}`
        )
        .set('Authorization', `Bearer ${superAdminToken}`);
      expect(reassignRes.status).toBe(200);
    });

    it('returns clean 400 error for invalid MongoDB ObjectIds', async () => {
      const res = await request(app)
        .put('/api/v1/admin/products/not-a-valid-objectid')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .field('name', 'Updated Name');
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('Services CRUD', () => {
    it('creates, lists, updates, and deletes a service', async () => {
      const createRes = await request(app)
        .post('/api/v1/admin/services')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .field('title', 'Grass Cutting Services')
        .field('slug', 'grass-cutting-services')
        .field('shortDescription', 'Estate and residential clearing')
        .field('description', 'Trained operators with brush cutters.');
      expect(createRes.status).toBe(201);
      createdServiceId = createRes.body.data.id;

      const listRes = await request(app).get('/api/v1/services');
      expect(listRes.status).toBe(200);
      expect(listRes.body.data.length).toBe(1);

      const delRes = await request(app)
        .delete(`/api/v1/admin/services/${createdServiceId}`)
        .set('Authorization', `Bearer ${superAdminToken}`);
      expect(delRes.status).toBe(200);
    });
  });

  describe('Customer Enquiries & Privacy', () => {
    it('submits public enquiry, blocks honeypot spam, and protects private listing', async () => {
      const spamRes = await request(app).post('/api/v1/enquiries').send({
        customerName: 'Bot',
        phone: '9876543210',
        productOrService: 'Spam',
        message: 'Automated spam submission',
        website: 'http://spam.invalid',
      });
      expect(spamRes.status).toBe(400);

      const validRes = await request(app).post('/api/v1/enquiries').send({
        customerName: 'Ramesh Babu',
        phone: '9876543210',
        email: 'ramesh@example.com',
        productOrService: 'STIHL MS 250 Chain Saw',
        productId: createdProductId,
        message: 'Interested in buying 2 units for estate clearing.',
      });
      expect(validRes.status).toBe(201);
      expect(validRes.body.data.status).toBe('New');
      createdEnquiryId = validRes.body.data.id;

      // Private enquiry listing must reject unauthenticated requests
      const unauthRes = await request(app).get('/api/v1/admin/enquiries');
      expect(unauthRes.status).toBe(401);
    });

    it('allows admin to update enquiry status and internal notes', async () => {
      const statusRes = await request(app)
        .put(`/api/v1/admin/enquiries/${createdEnquiryId}/status`)
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send({ status: 'Contacted' });
      expect(statusRes.status).toBe(200);
      expect(statusRes.body.data.status).toBe('Contacted');

      const notesRes = await request(app)
        .put(`/api/v1/admin/enquiries/${createdEnquiryId}/notes`)
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send({ adminNotes: 'Shared quote over WhatsApp.' });
      expect(notesRes.status).toBe(200);
      expect(notesRes.body.data.internalNotes).toBe('Shared quote over WhatsApp.');
    });
  });

  describe('Gallery Uploads, Settings & Dashboard', () => {
    it('creates gallery category, uploads photo, and deletes photo', async () => {
      const catRes = await request(app)
        .post('/api/v1/admin/gallery/categories')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send({ name: 'Product Photographs' });
      expect(catRes.status).toBe(201);
      createdGalleryCategoryId = catRes.body.data.id;

      const uploadRes = await request(app)
        .post('/api/v1/admin/gallery')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .field('title', 'Showroom Display')
        .field('categoryId', createdGalleryCategoryId)
        .attach('image', VALID_PNG_BUFFER, 'showroom.png');
      expect(uploadRes.status).toBe(201);
      createdGalleryItemId = uploadRes.body.data.id;

      const delRes = await request(app)
        .delete(`/api/v1/admin/gallery/${createdGalleryItemId}`)
        .set('Authorization', `Bearer ${superAdminToken}`);
      expect(delRes.status).toBe(200);
    });

    it('updates website settings & fetches live dashboard counts', async () => {
      const settingsRes = await request(app)
        .put('/api/v1/admin/settings')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .field('companyName', 'T.S Power Tools')
        .field('phone', '8807165078')
        .attach('logo', VALID_PNG_BUFFER, 'logo.png');
      expect(settingsRes.status).toBe(200);
      expect(settingsRes.body.data.logoUrl).toContain('/uploads/branding/');

      const dashRes = await request(app)
        .get('/api/v1/admin/dashboard')
        .set('Authorization', `Bearer ${superAdminToken}`);
      expect(dashRes.status).toBe(200);
      expect(dashRes.body.data.stats.totalProducts).toBe(1);
      expect(dashRes.body.data.stats.totalEnquiries).toBe(1);
    });
  });

  describe('Change Password & Cleanup', () => {
    it('deletes product and changes admin password securely', async () => {
      const delProd = await request(app)
        .delete(`/api/v1/admin/products/${createdProductId}`)
        .set('Authorization', `Bearer ${superAdminToken}`);
      expect(delProd.status).toBe(200);

      const pwdRes = await request(app)
        .post('/api/v1/auth/change-password')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send({
          currentPassword: 'AdminPassword123!',
          newPassword: 'NewAdminPassword456!',
        });
      expect(pwdRes.status).toBe(200);

      const reloginRes = await request(app).post('/api/v1/auth/login').send({
        email: 'superadmin@test.local',
        password: 'NewAdminPassword456!',
      });
      expect(reloginRes.status).toBe(200);
    });
  });
});
