import { WHATSAPP_INTL_NUMBER } from '@/config/constants';
import { sanitizePhoneForWhatsApp } from './formatters';

export function buildWhatsAppUrl(
  message: string,
  phoneNumber: string = WHATSAPP_INTL_NUMBER
): string {
  const cleanPhone = sanitizePhoneForWhatsApp(phoneNumber);
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function getGeneralWhatsAppUrl(phoneNumber?: string): string {
  return buildWhatsAppUrl(
    'Hello T.S Power Tools, I would like to enquire about your power tools and services.',
    phoneNumber
  );
}

export function getProductWhatsAppUrl(
  productName: string,
  model?: string,
  categoryName?: string,
  phoneNumber?: string
): string {
  const details = [
    `Product: ${productName}`,
    model ? `Model: ${model}` : null,
    categoryName ? `Category: ${categoryName}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const message = `Hello T.S Power Tools,\nI am interested in the following equipment:\n${details}\n\nPlease share pricing, availability, and specifications.`;
  return buildWhatsAppUrl(message, phoneNumber);
}

export function getServiceWhatsAppUrl(
  serviceName: string,
  phoneNumber?: string
): string {
  const message = `Hello T.S Power Tools,\nI would like to book / enquire about your "${serviceName}" service.\nPlease share available dates and service details.`;
  return buildWhatsAppUrl(message, phoneNumber);
}

export function getContactWhatsAppUrl(
  payload: {
    name: string;
    phone: string;
    productOrService?: string;
    message: string;
  },
  phoneNumber?: string
): string {
  const lines = [
    'Hello T.S Power Tools,',
    `Name: ${payload.name}`,
    `Phone: ${payload.phone}`,
    payload.productOrService ? `Enquiry For: ${payload.productOrService}` : null,
    `Message: ${payload.message}`,
  ].filter(Boolean);
  return buildWhatsAppUrl(lines.join('\n'), phoneNumber);
}
