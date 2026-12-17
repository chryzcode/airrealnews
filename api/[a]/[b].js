import { handleApiRequest } from '../../server/api.js';

// Handles two-segment API routes on Vercel, e.g. /api/auth/login and
// /api/articles/:id. Vercel routes nested dynamic segments to this file, so
// req.url keeps the real pathname for the router in handleApiRequest.
export default async function handler(req, res) {
  await handleApiRequest(req, res);
}
