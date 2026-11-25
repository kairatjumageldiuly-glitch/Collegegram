const inherited = /codexgram|savory-raven-325|proud-escargot-1543/i;
function required(name: string, value: string | undefined) {
  if (!value?.trim() || inherited.test(value)) throw new Error(`Collegegram configuration missing or inherited: ${name}`);
  return value.trim();
}
function convexUrl(name: string, value: string | undefined, suffix: string) {
  const url = new URL(required(name, value));
  if (url.protocol !== 'https:' || !url.hostname.endsWith(suffix) || url.pathname !== '/' || url.search || url.hash) {
    throw new Error(`Invalid Collegegram URL: ${name}`);
  }
  return url;
}

export const clerkPublishableKey = required('EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY', process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY);
if (!/^pk_(test|live)_/.test(clerkPublishableKey)) throw new Error('Invalid Collegegram Clerk publishable key');
export const convexCloudUrl = convexUrl('EXPO_PUBLIC_CONVEX_URL', process.env.EXPO_PUBLIC_CONVEX_URL, '.convex.cloud');
export const convexSiteUrl = convexUrl('EXPO_PUBLIC_CONVEX_SITE_URL', process.env.EXPO_PUBLIC_CONVEX_SITE_URL, '.convex.site');
if (convexCloudUrl.hostname.replace(/\.convex\.cloud$/, '') !== convexSiteUrl.hostname.replace(/\.convex\.site$/, '')) {
  throw new Error('Collegegram Convex cloud and site deployments do not match');
}
export const sentryDsn = required('EXPO_PUBLIC_SENTRY_DSN', process.env.EXPO_PUBLIC_SENTRY_DSN);
if (!/^https:\/\/.+\.sentry\.io\/[0-9]+\/?$/.test(sentryDsn) || sentryDsn.includes('4512078093942864')) throw new Error('Invalid or inherited Collegegram Sentry DSN');

export function legalUrl(name: string, value: string | undefined) {
  if (!value?.trim()) return null;
  if (inherited.test(value)) throw new Error(`Inherited Collegegram legal URL: ${name}`);
  const url = new URL(value);
  if (url.protocol !== 'https:') throw new Error(`Invalid Collegegram legal URL: ${name}`);
  return url.toString();
}
