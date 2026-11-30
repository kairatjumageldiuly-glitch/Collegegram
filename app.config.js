const base = require('./app.json').expo;

const inherited = /codexgram|savory-raven-325|proud-escargot-1543/i;
function required(name) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Collegegram configuration missing: ${name}`);
  if (inherited.test(value)) throw new Error(`Collegegram configuration rejects inherited value: ${name}`);
  return value;
}
function httpsUrl(name, suffix) {
  const value = required(name);
  const url = new URL(value);
  if (url.protocol !== 'https:' || !url.hostname.endsWith(suffix) || url.pathname !== '/' || url.search || url.hash) {
    throw new Error(`Invalid Collegegram URL: ${name}`);
  }
  return url;
}

module.exports = () => {
  const clerkKey = required('EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY');
  if (!/^pk_(test|live)_/.test(clerkKey)) throw new Error('Invalid Collegegram Clerk publishable key');
  const encodedDomain = clerkKey.split('_').slice(2).join('_');
  let clerkDomain;
  try { clerkDomain = Buffer.from(encodedDomain, 'base64').toString('utf8').replace(/\$$/, ''); }
  catch { throw new Error('Invalid Collegegram Clerk publishable key'); }
  if (!clerkDomain || inherited.test(clerkDomain) || !/^[a-z0-9.-]+$/i.test(clerkDomain)) {
    throw new Error('Collegegram Clerk publishable key points to an invalid or inherited instance');
  }

  const cloud = httpsUrl('EXPO_PUBLIC_CONVEX_URL', '.convex.cloud');
  const site = httpsUrl('EXPO_PUBLIC_CONVEX_SITE_URL', '.convex.site');
  if (cloud.hostname.replace(/\.convex\.cloud$/, '') !== site.hostname.replace(/\.convex\.site$/, '')) {
    throw new Error('Collegegram Convex cloud and site deployments do not match');
  }
  const dsn = new URL(required('EXPO_PUBLIC_SENTRY_DSN'));
  if (dsn.protocol !== 'https:' || !dsn.hostname.endsWith('.sentry.io') || !/^\/[0-9]+\/?$/.test(dsn.pathname) || dsn.pathname.includes('4512078093942864') || dsn.search || dsn.hash) {
    throw new Error('Invalid or inherited Collegegram Sentry DSN');
  }
  const project = required('SENTRY_PROJECT');
  if (!/^[a-z0-9-]+$/.test(project) || project !== 'collegegram') throw new Error('SENTRY_PROJECT must be the Collegegram project');
  const organization = required('SENTRY_ORG');
  if (!/^[a-z0-9-]+$/.test(organization)) throw new Error('Invalid SENTRY_ORG');
  const projectId = required('COLLEGEGRAM_EAS_PROJECT_ID');
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(projectId) || projectId === 'b4bbfd4e-acc0-4079-8584-78850ec873b9') {
    throw new Error('Invalid or inherited Collegegram EAS project ID');
  }
  for (const name of ['EXPO_PUBLIC_PRIVACY_POLICY_URL', 'EXPO_PUBLIC_TERMS_OF_SERVICE_URL']) {
    const value = process.env[name]?.trim();
    if (value && (inherited.test(value) || new URL(value).protocol !== 'https:')) throw new Error(`Invalid Collegegram legal URL: ${name}`);
  }
  return {
    ...base,
    updates: { ...base.updates, url: `https://u.expo.dev/${projectId}` },
    runtimeVersion: { policy: 'fingerprint' },
    plugins: [...base.plugins, ['@sentry/react-native/expo', { url: 'https://sentry.io/', project, organization }]],
    extra: { ...base.extra, eas: { projectId } },
  };
};
