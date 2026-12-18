export interface ServiceItem {
  id: number | string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  highlights?: string[];
  imageUrl?: string | null;
  iconName?: string;
  isActive: boolean;
  displayOrder?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ServiceQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
}
