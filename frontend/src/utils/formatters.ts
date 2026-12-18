import { API_ORIGIN, WHATSAPP_INTL_NUMBER } from '@/config/constants';

/**
 * Resolves a backend-relative upload path or full URL into a safe src URL.
 */
export function resolveMediaUrl(path?: string | null): string | null {
  if (!path || !path.trim()) return null;
  const trimmed = path.trim();
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }
  if (trimmed.startsWith('/images/') || trimmed.startsWith('/assets/')) {
    return trimmed;
  }
  const normalized = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${API_ORIGIN}${normalized}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function formatDate(dateString?: string): string {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(dateString?: string): string {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function sanitizePhoneForWhatsApp(phone?: string): string {
  const digits = (phone || WHATSAPP_INTL_NUMBER).replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits || WHATSAPP_INTL_NUMBER;
}

export function normalizeSpecifications(
  specs: Array<{ key: string; value: string }> | Record<string, string> | undefined | null
): Array<{ key: string; value: string }> {
  if (!specs) return [];
  if (Array.isArray(specs)) {
    return specs.filter((item) => item && item.key && item.value);
  }
  return Object.entries(specs)
    .filter(([key, value]) => key.trim() && String(value).trim())
    .map(([key, value]) => ({ key, value: String(value) }));
}
