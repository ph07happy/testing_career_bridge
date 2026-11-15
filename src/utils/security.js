// Application-Level Security Controls — Career Bridge

/**
 * Strips script tags, iframe, and dangerous HTML entities to prevent stored XSS.
 */
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/[<>]/g, (char) => (char === '<' ? '&lt;' : '&gt;'))
    .trim();
};

/**
 * Sanitizes an entire form object before submission.
 */
export const sanitizeObject = (obj) => {
  if (!obj || typeof obj !== 'object') return obj;
  const sanitized = {};
  for (const key of Object.keys(obj)) {
    const val = obj[key];
    if (typeof val === 'string') {
      sanitized[key] = sanitizeInput(val);
    } else if (Array.isArray(val)) {
      sanitized[key] = val.map((item) => (typeof item === 'string' ? sanitizeInput(item) : item));
    } else if (typeof val === 'object' && val !== null) {
      sanitized[key] = sanitizeObject(val);
    } else {
      sanitized[key] = val;
    }
  }
  return sanitized;
};

/**
 * Generates cryptographically secure alphanumeric IDs.
 * Format: PREFIX-XXXXXXXX (e.g. JOB-8F3D1A9C, APP-7B2C5E1F)
 */
export const generateSecureId = (prefix = 'ID') => {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let result = '';
  const randomValues = new Uint32Array(8);
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    window.crypto.getRandomValues(randomValues);
    for (let i = 0; i < 8; i++) {
      result += chars[randomValues[i] % chars.length];
    }
  } else {
    // Fallback if crypto is unavailable
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
  }
  return `${prefix.toUpperCase()}-${result}`;
};

/**
 * Generates a sanitized storage filename with timestamp and clean name.
 */
export const sanitizeStorageFileName = (originalName) => {
  const cleanBase = originalName
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .substring(0, 50);
  const timestamp = Date.now();
  return `${timestamp}_${cleanBase}`;
};

/**
 * Validates external URL to prevent javascript: or data: URI execution.
 */
export const isSafeExternalUrl = (url) => {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};
