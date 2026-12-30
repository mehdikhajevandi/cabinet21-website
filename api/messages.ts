import { get, list, put } from "@vercel/blob";
import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";

type Request = IncomingMessage & { body?: unknown; query?: Record<string, string | string[]> };
type Message = { id: string; name: string; phone: string; email: string; message: string; createdAt: string };
const PREFIX = "cabinet21-inbox/";
const requests = new Map<string, { count: number; until: number }>();

function send(res: ServerResponse, status: number, data: unknown) {
  res.statusCode = status;
  res.setHeader("Cache-Control", "private, no-store, max-age=0");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(data));
}
function rateLimit(key: string, max: number, period = 60000) {
  const now = Date.now();
  if (requests.size > 2000) for (const [k, v] of requests) if (v.until <= now) requests.delete(k);
  if (requests.size > 5000) return false;
  let entry = requests.get(key);
  if (!entry || entry.until <= now) entry = { count: 0, until: now + period };
  entry.count++;
  requests.set(key, entry);
  return entry.count <= max;
}
function clientKey(req: Request) {
  const raw = String(req.headers["x-vercel-forwarded-for"] || req.socket.remoteAddress || "unknown").split(",")[0].trim();
  return createHash("sha256").update(raw).digest("hex");
}
function digits(value: string) {
  return value.replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 1776)).replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 1632));
}
function adminAllowed(req: Request, secret: string) {
  const auth = req.headers.authorization || "";
  if (!auth.startsWith("Bearer ") || auth.length > 256) return false;
  return timingSafeEqual(createHash("sha256").update(auth.slice(7)).digest(), createHash("sha256").update(secret).digest());
}

export default async function handler(req: Request, res: ServerResponse) {
  const secret = process.env.ADMIN_INBOX_KEY;
  if (!secret || secret.length < 24) return send(res, 503, { error: "not_configured" });
  const ip = clientKey(req);
  if (req.method === "POST") {
    if (!rateLimit("post:" + ip, 6)) return send(res, 429, { error: "rate_limited" });
    const origin = req.headers.origin;
    if (origin && origin !== "https://" + req.headers.host) return send(res, 403, { error: "origin" });
    if (!String(req.headers["content-type"] || "").includes("application/json")) return send(res, 415, { error: "content_type" });
    try {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      if (!body || typeof body !== "object" || JSON.stringify(body).length > 16000) return send(res, 400, { error: "invalid" });
      const b = body as Record<string, unknown>;
      if (b.website) return send(res, 400, { error: "invalid" });
      const field = (n: string) => typeof b[n] === "string" ? (b[n] as string).trim() : "";
      const name = field("name"), phone = digits(field("phone")).replace(/[\s()-]/g, ""), email = field("email"), message = field("message");
      if (!name || name.length > 120 || !/^\+?[0-9]{7,16}$/.test(phone) || email.length > 254 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) || !message || message.length > 4000) return send(res, 400, { error: "invalid" });
      const id = randomUUID();
      const record: Message = { id, name, phone, email, message, createdAt: new Date().toISOString() };
      // Unique sortable object names contain no customer details. Private storage is mandatory.
      const key = PREFIX + String(9999999999999 - Date.now()).padStart(13, "0") + "-" + id + ".json";
      await put(key, JSON.stringify(record), { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: false });
      return send(res, 201, { ok: true });
    } catch {
      return send(res, 503, { error: "storage_unavailable" });
    }
  }

  if (req.method === "GET") {
    if (!rateLimit("admin:" + ip, 30)) return send(res, 429, { error: "rate_limited" });
    if (!adminAllowed(req, secret)) return send(res, 401, { error: "unauthorized" });
    try {
      const cursor = typeof req.query?.cursor === "string" ? req.query.cursor : undefined;
      const page = await list({ prefix: PREFIX, limit: 25, cursor });
      const messages = await Promise.all(page.blobs.map(async (blob) => {
        const result = await get(blob.pathname, { access: "private" });
        return result?.statusCode === 200 ? await new Response(result.stream).json() as Message : null;
      }));
      return send(res, 200, { messages: messages.filter(Boolean), cursor: page.hasMore ? page.cursor : null });
    } catch {
      return send(res, 503, { error: "storage_unavailable" });
    }
  }
  res.setHeader("Allow", "GET, POST");
  return send(res, 405, { error: "method" });
}
