export function toSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Escapes user-supplied search queries before compiling a RegExp
 * to prevent ReDoS or invalid regex exceptions.
 */
export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Strips MongoDB operator keys ($ / .) from untrusted objects to prevent NoSQL injection.
 */
export function sanitizeMongoPayload<T>(input: T): T {
  if (Array.isArray(input)) {
    return input.map((item) => sanitizeMongoPayload(item)) as unknown as T;
  }
  if (input && typeof input === 'object' && !(input instanceof Date)) {
    const clean: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
      if (key.startsWith('$') || key.includes('.')) {
        continue;
      }
      clean[key] = sanitizeMongoPayload(value);
    }
    return clean as T;
  }
  return input;
}
