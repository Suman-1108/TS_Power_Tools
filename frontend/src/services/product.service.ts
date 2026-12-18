import type {
  ApiResponse,
  PaginationMeta,
  Product,
  ProductQueryParams,
} from '@/interfaces';
import { axiosInstance, normalizeListResponse } from './axiosInstance';

export interface ProductListResult {
  items: Product[];
  pagination: PaginationMeta;
}

export const productService = {
  async getProducts(params: ProductQueryParams = {}): Promise<ProductListResult> {
    const { data } = await axiosInstance.get('/products', { params });
    return normalizeListResponse<Product>(data, params.page || 1, params.limit || 12);
  },

  async getFeaturedProducts(limit = 6): Promise<Product[]> {
    const { data } = await axiosInstance.get('/products', {
      params: { featured: true, isActive: true, limit },
    });
    return normalizeListResponse<Product>(data, 1, limit).items;
  },

  async getProductBySlug(slug: string): Promise<Product> {
    const { data } = await axiosInstance.get<ApiResponse<Product>>(
      `/products/slug/${encodeURIComponent(slug)}`
    );
    return data.data;
  },

  async getProductById(id: number | string): Promise<Product> {
    const { data } = await axiosInstance.get<ApiResponse<Product>>(`/products/${id}`);
    return data.data;
  },

  async createProduct(formData: FormData): Promise<Product> {
    const { data } = await axiosInstance.post<ApiResponse<Product>>(
      '/admin/products',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return data.data;
  },

  async updateProduct(id: number | string, formData: FormData): Promise<Product> {
    const { data } = await axiosInstance.put<ApiResponse<Product>>(
      `/admin/products/${id}`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return data.data;
  },

  async deleteProduct(id: number | string): Promise<void> {
    await axiosInstance.delete(`/admin/products/${id}`);
  },

  async deleteProductImage(
    productId: number | string,
    imageId: number | string
  ): Promise<void> {
    await axiosInstance.delete(`/admin/products/${productId}/images/${imageId}`);
  },
};
