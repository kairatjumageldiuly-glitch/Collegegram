import type { AuthConfig } from 'convex/server';

const domain = process.env.CLERK_JWT_ISSUER_DOMAIN;
if (!domain || !/^https:\/\/[^/]+\/?$/.test(domain) || /codexgram|proud-escargot-1543/i.test(domain)) {
  throw new Error('Missing or inherited Collegegram Clerk JWT issuer domain');
}

export default {
  providers: [
    {
      domain,
      applicationID: 'convex',
    },
  ],
} satisfies AuthConfig;
