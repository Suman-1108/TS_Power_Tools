export type EnquiryStatus = 'New' | 'Contacted' | 'In Progress' | 'Completed';

export interface Enquiry {
  id: number | string;
  customerName: string;
  phone: string;
  email?: string;
  subject?: string;
  productOrService: string;
  productId?: number | string | null;
  serviceId?: number | string | null;
  message: string;
  status: EnquiryStatus;
  internalNotes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateEnquiryPayload {
  customerName: string;
  phone: string;
  email?: string;
  productOrService: string;
  productId?: number | string;
  serviceId?: number | string;
  message: string;
}

export interface UpdateEnquiryPayload {
  status: EnquiryStatus;
  internalNotes?: string;
}

export interface EnquiryQueryParams {
  page?: number;
  limit?: number;
  status?: EnquiryStatus | '';
  search?: string;
}
