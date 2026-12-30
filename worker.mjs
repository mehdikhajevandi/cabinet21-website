const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "private, no-store, max-age=0",
  "x-content-type-options": "nosniff",
  "x-robots-tag": "noindex, nofollow",
};
const reply = (status, data) => Response.json(data, { status, headers: JSON_HEADERS });
const digits = s => s.replace(/[۰-۹]/g, c => String(c.charCodeAt(0)-1776)).replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632));
const encode = new TextEncoder();
async function adminAllowed(request, secret) {
  const auth = request.headers.get("authorization") || "";
  if (!auth.startsWith("Bearer ") || auth.length > 256) return false;
  const [a,b] = await Promise.all([crypto.subtle.digest("SHA-256", encode.encode(auth.slice(7))), crypto.subtle.digest("SHA-256", encode.encode(secret))]);
  const x = new Uint8Array(a), y = new Uint8Array(b);
  let diff = 0;
  for (let i=0;i<x.length;i++) diff |= x[i]^y[i];
  return diff === 0;
}
async function init(db) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS inbox (
    seq INTEGER PRIMARY KEY AUTOINCREMENT,
    id TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`).run();
}
async function bodyLimited(request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("no body");
  const decoder = new TextDecoder("utf-8", {fatal:true});
  let size=0, raw="";
  try {
    while (true) {
      const {done,value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 16000) { await reader.cancel(); throw new Error("too large"); }
      raw += decoder.decode(value,{stream:true});
    }
    raw += decoder.decode();
    return JSON.parse(raw);
  } finally { reader.releaseLock(); }
}
async function inbox(request, env, url) {
  if (!env.INBOX_DB || typeof env.ADMIN_INBOX_KEY !== "string" || env.ADMIN_INBOX_KEY.length < 24 || env.ADMIN_INBOX_KEY.length > 200) return reply(503,{error:"not_configured"});
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  if (request.method === "POST") {
    const origin = request.headers.get("origin");
    if (origin && origin !== url.origin) return reply(403,{error:"origin"});
    if (!(request.headers.get("content-type")||"").includes("application/json")) return reply(415,{error:"content_type"});
    if (!(await env.CONTACT_LIMIT.limit({key:ip})).success) return reply(429,{error:"rate_limited"});
    let b;
    try { b=await bodyLimited(request); } catch { return reply(400,{error:"invalid"}); }
    if (!b || typeof b!=="object" || Array.isArray(b) || b.website) return reply(400,{error:"invalid"});
    const field = n => typeof b[n]==="string" ? b[n].trim() : "";
    const name=field("name"), phone=digits(field("phone")).replace(/[\s()-]/g,""), email=field("email"), message=field("message");
    if (!name || name.length>120 || !/^\+?[0-9]{7,16}$/.test(phone) || email.length>254 || (email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) || !message || message.length>4000) return reply(400,{error:"invalid"});
    await init(env.INBOX_DB);
    const result=await env.INBOX_DB.prepare("INSERT INTO inbox (id,name,phone,email,message,created_at) VALUES (?,?,?,?,?,?)").bind(crypto.randomUUID(),name,phone,email,message,new Date().toISOString()).run();
    if (!result.success || result.meta?.changes!==1) return reply(503,{error:"storage_unavailable"});
    return reply(201,{ok:true});
  }
  if (request.method==="GET") {
    if (!(await env.ADMIN_LIMIT.limit({key:ip})).success) return reply(429,{error:"rate_limited"});
    if (!await adminAllowed(request,env.ADMIN_INBOX_KEY)) return reply(401,{error:"unauthorized"});
    const cursor=url.searchParams.get("cursor");
    if (cursor && (!/^\d{1,15}$/.test(cursor) || !Number.isSafeInteger(Number(cursor)))) return reply(400,{error:"invalid"});
    await init(env.INBOX_DB);
    const columns="seq,id,name,phone,email,message,created_at AS createdAt";
    const q=cursor ? env.INBOX_DB.prepare("SELECT "+columns+" FROM inbox WHERE seq < ? ORDER BY seq DESC LIMIT 26").bind(Number(cursor)) : env.INBOX_DB.prepare("SELECT "+columns+" FROM inbox ORDER BY seq DESC LIMIT 26");
    const result=await q.all();
    if (!result.success) return reply(503,{error:"storage_unavailable"});
    const rows=result.results.slice(0,25);
    return reply(200,{messages:rows.map(({seq,...message})=>message),cursor:result.results.length>25?String(rows.at(-1).seq):null});
  }
  return new Response(JSON.stringify({error:"method"}), {status:405,headers:{...JSON_HEADERS,allow:"GET, POST"}});
}
export default {
  async fetch(request,env) {
    const url=new URL(request.url);
    if (url.pathname==="/api/messages") {
      try { return await inbox(request,env,url); }
      catch { return reply(503,{error:"storage_unavailable"}); }
    }
    if (url.pathname==="/api" || url.pathname.startsWith("/api/")) return reply(404,{error:"not_found"});
    if (url.pathname==="/admin" || url.pathname==="/admin/") {
      const asset=new URL("/index.html",url.origin);
      const response=await env.ASSETS.fetch(new Request(asset,request));
      const headers=new Headers(response.headers);
      headers.set("x-robots-tag","noindex, nofollow");
      headers.set("cache-control","private, no-store");
      headers.set("referrer-policy","no-referrer");
      return new Response(response.body,{status:response.status,headers});
    }
    return env.ASSETS.fetch(request);
  }
};
