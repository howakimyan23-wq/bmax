// POST /api/tokens — Vercel Function։ Վերադարձնում է կարճաժամկետ Decart token { apiKey, expiresAt }։
import { issueToken, clientIp } from "../lib/tokens.mjs";

export default async function handler(req, res){
  const { status, body } = await issueToken({
    method: req.method,
    origin: req.headers.origin,
    host: req.headers["x-forwarded-host"] || req.headers.host,
    ip: clientIp(req.headers),
  });
  res.setHeader("Cache-Control", "no-store");
  res.status(status).json(body);
}
