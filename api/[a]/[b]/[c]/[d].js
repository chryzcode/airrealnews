import { handleApiRequest } from '../../../../server/api.js';

// Handles four-segment API routes on Vercel, e.g.
// /api/auth/users/:id/reset-password.
export default async function handler(req, res) {
  await handleApiRequest(req, res);
}
