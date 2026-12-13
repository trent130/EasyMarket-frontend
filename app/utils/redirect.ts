export const DEFAULT_NEXT_PATH = '/dashboard';

/**
 * Returns a safe same-origin path for post-login navigation.
 *
 * `next` comes straight from the query string, so it may be an absolute URL,
 * a protocol-relative URL (`//evil.com`) or a backslash trick (`/\evil.com`,
 * `/%5Cevil.com`) that browsers normalize into one. The value is resolved
 * against `origin` and rejected unless it stays on that origin.
 */
export const getSafeNextPath = (next: string | null | undefined, origin: string): string => {
  if (!next) return DEFAULT_NEXT_PATH;

  try {
    const url = new URL(next, origin);
    if (url.origin !== origin) return DEFAULT_NEXT_PATH;

    // Browsers may decode %5C and treat it as a path separator, so inspect the
    // decoded path as well as the parsed URL.
    const decodedPath = decodeURIComponent(url.pathname).replace(/\\/g, '/');
    if (!decodedPath.startsWith('/') || decodedPath.startsWith('//')) {
      return DEFAULT_NEXT_PATH;
    }

    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return DEFAULT_NEXT_PATH;
  }
};
