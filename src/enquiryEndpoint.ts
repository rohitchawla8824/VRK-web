/**
 * Resolve the public enquiry endpoint. Local Vite uses its same-origin proxy.
 * A hosted static site needs the portal's HTTPS origin at build time.
 */
export function resolveEnquiryEndpoint(portalOrigin: string | undefined, development: boolean, useProxy = false): string {
  if (development || useProxy) return '/api/enquiries';
  const value = portalOrigin?.trim();
  // A Node-hosted public site can serve its own /api/enquiries proxy.
  if (!value) return '/api/enquiries';
  const origin = new URL(value);
  if (origin.protocol !== 'https:' || origin.username || origin.password ||
      origin.pathname !== '/' || origin.search || origin.hash ||
      ['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname)) {
    throw new Error('The portal API origin must be a public HTTPS origin.');
  }
  return new URL('/api/enquiries', origin).href;
}
