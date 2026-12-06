const FALLBACK_SITE_URL = 'https://suryapamungkas.vercel.app';

/**
 * Returns the normalized canonical site origin without a trailing slash.
 */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return FALLBACK_SITE_URL;
  return raw.replace(/\/+$/, '');
}

/**
 * Returns the server-only contact email address or null when unset.
 */
export function getContactToEmail(): string | null {
  const value = process.env.CONTACT_TO_EMAIL?.trim();
  return value && value.length > 0 ? value : null;
}
