import { useEffect, useState } from "react";

type Message = { id: string; name: string; phone: string; email: string; message: string; createdAt: string };
type ResponseData = { messages?: Message[]; cursor?: string | null; error?: string };

export default function AdminInbox() {
  const [key, setKey] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { document.title = "مدیریت پیام‌ها | Cabinet21"; }, []);

  const load = async (next?: string) => {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/messages" + (next ? "?cursor=" + encodeURIComponent(next) : ""), {
        headers: { Authorization: "Bearer " + key.trim() },
        cache: "no-store",
      });
      const data: ResponseData = await response.json();
      if (!response.ok) {
        if (response.status === 401) { setAuthenticated(false); setMessages([]); setCursor(null); }
        setError(response.status === 401 ? "رمز مدیریت صحیح نیست." : response.status === 429 ? "لطفاً کمی بعد دوباره تلاش کنید." : "صندوق پیام در حال حاضر در دسترس نیست.");
        return;
      }
      setMessages((prev) => next ? [...prev, ...(data.messages || [])] : (data.messages || []));
      setCursor(data.cursor || null);
      setAuthenticated(true);
    } catch {
      setError("ارتباط با سرور برقرار نشد. دوباره تلاش کنید.");
    } finally { setBusy(false); }
  };

  const logout = () => { setKey(""); setMessages([]); setCursor(null); setAuthenticated(false); setError(""); };

  return (
    <main dir="rtl" className="min-h-screen bg-noir px-5 py-12 text-beige-light sm:px-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-gold/25 pb-6">
          <div><p className="mb-2 text-sm text-gold-light">CABINET21 • پنل خصوصی</p><h1 className="text-3xl font-bold">صندوق پیام مشتریان</h1></div>
          <div className="flex gap-2">
            <a href="/" className="rounded-full border border-white/15 px-4 py-3 text-sm">بازگشت به سایت</a>
            {authenticated && <button onClick={logout} className="rounded-full border border-white/15 px-4 py-3 text-sm cursor-pointer">خروج</button>}
          </div>
        </div>
        {!authenticated ? (
          <form onSubmit={(e) => { e.preventDefault(); void load(); }} className="glass-panel mx-auto max-w-md rounded-3xl p-7">
            <h2 className="mb-5 text-xl font-bold">ورود مدیر</h2>
            <label className="mb-2 block text-sm text-beige/80" htmlFor="inbox-key">رمز اختصاصی صندوق پیام</label>
            <input id="inbox-key" required type="password" value={key} onChange={(e) => setKey(e.target.value)} autoComplete="current-password" dir="ltr" className="mb-5 w-full rounded-xl border border-white/15 bg-white/5 p-3" />
            <button type="submit" disabled={busy} className="w-full rounded-full bg-gold-light p-3 font-bold text-noir disabled:opacity-60 cursor-pointer">{busy ? "در حال بررسی..." : "ورود"}</button>
          </form>
        ) : (
          <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-beige/80">{messages.length.toLocaleString("fa-IR")} پیام نمایش داده شده</p>
              <button disabled={busy} onClick={() => void load()} className="rounded-full bg-gold-light px-5 py-3 font-medium text-noir disabled:opacity-60 cursor-pointer">به‌روزرسانی</button>
            </div>
            {messages.length === 0 && !busy && <p className="glass-panel rounded-xl p-6 text-beige/75">هنوز پیامی ثبت نشده است.</p>}
            <div className="space-y-4">
              {messages.map((item) => (
                <article key={item.id} className="glass-panel rounded-2xl p-5 sm:p-7">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">{item.name}</h2><time dateTime={item.createdAt} className="text-sm text-beige/65">{new Date(item.createdAt).toLocaleString("fa-IR", { timeZone: "Asia/Tehran" })}</time></div>
                  <div className="flex flex-wrap gap-3 text-sm">
                    <a dir="ltr" href={"tel:" + item.phone} className="rounded-full border border-gold/30 px-4 py-2 text-gold-light">{item.phone}</a>
                    {item.email && <a dir="ltr" href={"mailto:" + item.email} className="break-all rounded-full border border-gold/30 px-4 py-2 text-gold-light">{item.email}</a>}
                  </div>
                  <p className="mt-5 whitespace-pre-wrap break-words leading-loose text-beige/90">{item.message}</p>
                </article>
              ))}
            </div>
            {cursor && <button className="mt-6 rounded-full border border-gold/40 px-6 py-3 text-gold-light cursor-pointer" disabled={busy} onClick={() => void load(cursor)}>نمایش پیام‌های بیشتر</button>}
          </>
        )}
        {error && <p role="alert" className="mt-5 rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-200">{error}</p>}
      </div>
    </main>
  );
}
