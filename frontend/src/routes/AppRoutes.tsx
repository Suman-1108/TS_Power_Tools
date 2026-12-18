import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AdminLayout, PublicLayout } from '@/components/layout';
import {
  AdminBrandsPage,
  AdminCategoriesPage,
  AdminChangePasswordPage,
  AdminContactInfoPage,
  AdminDashboardPage,
  AdminEnquiriesPage,
  AdminGalleryPage,
  AdminLoginPage,
  AdminProductsPage,
  AdminProfilePage,
  AdminServicesPage,
  AdminWebsiteSettingsPage,
} from '@/pages/admin';
import {
  AboutPage,
  ContactPage,
  GalleryPage,
  HomePage,
  NotFoundPage,
  ProductDetailPage,
  ProductsPage,
  ServicesPage,
} from '@/pages/public';
import { ProtectedRoute } from './ProtectedRoute';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Customer Website */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:slug" element={<ProductDetailPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Admin Authentication */}
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* Protected Admin Dashboard */}
        <Route element={<ProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="brands" element={<AdminBrandsPage />} />
            <Route path="services" element={<AdminServicesPage />} />
            <Route path="gallery" element={<AdminGalleryPage />} />
            <Route path="enquiries" element={<AdminEnquiriesPage />} />
            <Route path="contact-info" element={<AdminContactInfoPage />} />
            <Route path="settings" element={<AdminWebsiteSettingsPage />} />
            <Route path="profile" element={<AdminProfilePage />} />
            <Route
              path="change-password"
              element={<AdminChangePasswordPage />}
            />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>
        </Route>
      </Routes>
    </>
  );
}
