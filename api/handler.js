import { handleApiRequest } from '../server/api.js';

// Single shared Vercel Function for the entire ARN API.
//
// Vercel's plain (non-Next.js) Serverless Functions only match a single path
// segment and do not support `[...catch-all]` or nested dynamic segments, so a
// single entry point is used instead. `vercel.json` rewrites every `/api/*`
// request here, forwarding the original sub-path in the `arn_path` query param
// (Vercel overwrites `req.url` with the rewrite destination, so the real path
// must travel in the query string). We restore the original URL before handing
// off to the shared router so `handleApiRequest` sees the true pathname.
export default async function handler(req, res) {
  const host = req.headers.host || 'localhost';
  const url = new URL(req.url, `http://${host}`);
  const arnPath = url.searchParams.get('arn_path');

  if (arnPath) {
    url.searchParams.delete('arn_path');
    const search = url.searchParams.toString();
    req.url = `/api/${arnPath}${search ? `?${search}` : ''}`;
  }

  await handleApiRequest(req, res);
}
