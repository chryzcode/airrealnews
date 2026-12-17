import { handleApiRequest } from '../../../server/api.js';

// Handles three-segment API routes on Vercel, e.g. /api/ads/:id/click,
// /api/comments/:id/like, and /api/auth/users/:id.
export default async function handler(req, res) {
  await handleApiRequest(req, res);
}
