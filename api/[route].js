import { handleApiRequest } from '../server/api.js';

// Vercel Serverless Functions only match a single path segment for the /api
// directory (the `[...catch-all]` syntax is Next.js-only). This file handles
// one-segment routes such as /api/health and /api/articles. Deeper routes are
// handled by the sibling nested dynamic files so the original URL is preserved.
export default async function handler(req, res) {
  await handleApiRequest(req, res);
}
