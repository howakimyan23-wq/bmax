// Կարճաժամկետ Decart token-ի ստեղծում։ Մշտական DECART_API_KEY-ը մնում է միայն սերվերում։
// Օգտագործվում է api/tokens.js-ում (Vercel) և dev-server.mjs-ում (տեղային)։
import { createDecartClient } from "@decartai/sdk";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const env = process.env;

/* ---- Կարգավորումներ (env-ից) ---- */
// Մեկ IP-ից ժամում թույլատրվող token-ների քանակը։ Մեկ փորձը սովորաբար 1 token է,
// բայց ավտոմատ վերամիացումն ու կրկնակի փորձն էլ են token վերցնում, դրա համար լռելյայն 10 է (~5 փորձ)։
const TOKENS_PER_HOUR = Number(env.TRYON_TOKENS_PER_HOUR || 10);
// Մեկ սեսիայի առավելագույն տևողությունը Decart-ի կողմից (վրկ)։ Կայքը ինքն է կանգնում 30 վրկ-ից,
// սա լրացուցիչ պաշտպանություն է, եթե բրաուզերը փակվի առանց disconnect-ի։
const MAX_SESSION_SECONDS = Number(env.TRYON_MAX_SESSION_SECONDS || 45);
const ALLOWED_MODELS = ["lucy-vton-latest", "lucy-vton-3.6", "lucy-image-2", "lucy-image-latest"];

/* ---- Սահմանափակում ---- */
// Upstash Redis-ը (Vercel Marketplace-ից, անվճար) պահում է հաշվիչը բոլոր սերվերների համար։
// Եթե այն միացված չէ, օգտագործվում է հիշողության հաշվիչ, որն աշխատում է միայն մեկ սերվերի ներսում։
const redisUrl = env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL;
const redisToken = env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN;
const ratelimit = redisUrl && redisToken
  ? new Ratelimit({ redis: new Redis({ url: redisUrl, token: redisToken }), limiter: Ratelimit.slidingWindow(TOKENS_PER_HOUR, "1 h"), prefix: "bmax-tryon" })
  : null;
if (!ratelimit) console.warn("[tokens] Upstash Redis միացված չէ — սահմանափակումը միայն հիշողության մեջ է");

const memory = new Map();   // ip -> [timestamps]
async function allow(ip){
  if (ratelimit) return (await ratelimit.limit(ip)).success;
  const now = Date.now(), hour = 3600_000;
  const list = (memory.get(ip) || []).filter(t => now - t < hour);
  if (list.length >= TOKENS_PER_HOUR){ memory.set(ip, list); return false; }
  list.push(now); memory.set(ip, list);
  return true;
}

/* ---- Աղբյուրի ստուգում ---- */
// Թույլատրվում են ALLOWED_ORIGINS-ի հասցեները (ստորակետով), իսկ եթե այն դատարկ է՝ միայն նույն կայքը։
function originOk(origin, host){
  if (!origin) return false;
  const list = (env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean);
  if (list.length) return list.includes(origin);
  try { return new URL(origin).host === host; } catch { return false; }
}

let client = null;
/**
 * @param {{ method: string, origin?: string, host?: string, ip: string }} req
 * @returns {Promise<{ status: number, body: object }>}
 */
export async function issueToken({ method, origin, host, ip }){
  if (method !== "POST") return { status: 405, body: { error: "method_not_allowed" } };
  if (!originOk(origin, host)) return { status: 403, body: { error: "forbidden_origin" } };
  if (!env.DECART_API_KEY){
    console.error("[tokens] DECART_API_KEY-ը սահմանված չէ");
    return { status: 500, body: { error: "not_configured" } };
  }
  if (!(await allow(ip))) return { status: 429, body: { error: "rate_limited" } };
  try {
    client ??= createDecartClient({ apiKey: env.DECART_API_KEY });
    const token = await client.tokens.create({
      expiresIn: 60,
      allowedModels: ALLOWED_MODELS,
      allowedOrigins: [origin],
      constraints: { realtime: { maxSessionDuration: MAX_SESSION_SECONDS } },
    });
    return { status: 200, body: { apiKey: token.apiKey, expiresAt: token.expiresAt } };
  } catch (e) {
    console.error("[tokens] Decart token-ը չստեղծվեց:", e?.code || "", e?.message || e);
    return { status: 502, body: { error: "upstream_failed" } };
  }
}

export function clientIp(headers){
  const xff = headers["x-forwarded-for"];
  return (Array.isArray(xff) ? xff[0] : xff || "").split(",")[0].trim() || headers["x-real-ip"] || "unknown";
}
