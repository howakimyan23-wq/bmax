// Տեղային սերվեր՝ npm run dev → http://localhost:3000
// Սպասարկում է կայքի ֆայլերը և POST /api/tokens-ը նույն կոդով, ինչ Vercel-ում։
// localhost-ը բրաուզերի համար «անվտանգ» է, դրա համար տեսախցիկն աշխատում է առանց https-ի։
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
if (existsSync(join(root, ".env"))) process.loadEnvFile(join(root, ".env"));
const { issueToken, clientIp } = await import("./lib/tokens.mjs");

const PORT = Number(process.env.PORT || 3000);
const TYPES = { ".html":"text/html; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".mjs":"text/javascript; charset=utf-8",
  ".css":"text/css", ".json":"application/json", ".svg":"image/svg+xml", ".png":"image/png", ".jpg":"image/jpeg", ".jpeg":"image/jpeg", ".webp":"image/webp" };
const PRIVATE = /^\/(node_modules|lib|api|scripts|vendor-src|\.)/;

createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname === "/api/tokens"){
    const { status, body } = await issueToken({ method: req.method, origin: req.headers.origin, host: req.headers.host, ip: clientIp(req.headers) || req.socket.remoteAddress });
    res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    return res.end(JSON.stringify(body));
  }
  let path = decodeURIComponent(url.pathname);
  if (path.endsWith("/")) path += "index.html";
  const file = normalize(join(root, path));
  if (!file.startsWith(root) || PRIVATE.test(path) || /\.env/.test(path)) { res.writeHead(404); return res.end("Not found"); }
  try {
    if (!(await stat(file)).isFile()) throw 0;
    res.writeHead(200, { "Content-Type": TYPES[extname(file)] || "application/octet-stream" });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    res.end(await readFile(join(root, "404.html")).catch(() => "Not found"));
  }
}).listen(PORT, () => console.log(`BMAX → http://localhost:${PORT}`));
