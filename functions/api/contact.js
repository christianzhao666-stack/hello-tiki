// POST /api/contact : the Hello Masami contact form.
//
// browser -> this Pages Function (Turnstile siteverify, validation, honeypot)
//         -> MAILER service binding (workers/contact-mailer) -> Cloudflare Email Service -> the owner's inbox.
// The owner's address lives only inside the mailer Worker; it is never sent to the browser.
//
// Env: TURNSTILE_SECRET (Pages secret), MAILER (service binding, see wrangler.toml).

const ALLOWED_HOSTS = new Set(['hellomasami.com', 'www.hellomasami.com', 'hellomasami.pages.dev']);
const LANGS = new Set(['zh-cn', 'ja', 'en', 'vi']);
const EMAIL_RE = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]+$/;

const reply = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

export async function onRequestPost({ request, env }) {
  // Same-origin only (the form is posted by our own page).
  const origin = request.headers.get('origin');
  if (origin) {
    let host = '';
    try { host = new URL(origin).hostname; } catch { /* fall through */ }
    if (!ALLOWED_HOSTS.has(host) && !host.endsWith('.hellomasami.pages.dev')) return reply({ ok: false, error: 'forbidden' }, 403);
  }

  const type = request.headers.get('content-type') || '';
  if (!type.includes('application/json')) return reply({ ok: false, error: 'bad_request' }, 400);
  let data;
  try { data = await request.json(); } catch { return reply({ ok: false, error: 'bad_request' }, 400); }
  if (!data || typeof data !== 'object') return reply({ ok: false, error: 'bad_request' }, 400);

  // Honeypot (hidden field humans never fill) and "too fast to be a person": pretend success, send nothing.
  if (typeof data.website === 'string' && data.website.trim() !== '') return reply({ ok: true });
  if (Number.isFinite(data.elapsed) && data.elapsed < 1500) return reply({ ok: true });

  const name = String(data.name ?? '').replace(/[\r\n\t]+/g, ' ').trim();
  const email = String(data.email ?? '').trim();
  const message = String(data.message ?? '').trim();
  if (!name || name.length > 80 || !EMAIL_RE.test(email) || email.length > 120 || !message || message.length > 5000) {
    return reply({ ok: false, error: 'invalid' }, 400);
  }

  // Turnstile: browser token -> siteverify (fail closed).
  const token = data.token;
  if (typeof token !== 'string' || token.length === 0 || token.length > 2048 || !env.TURNSTILE_SECRET) {
    return reply({ ok: false, error: 'verify' }, 403);
  }
  let result;
  try {
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      signal: AbortSignal.timeout(10_000),
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET,
        response: token,
        remoteip: request.headers.get('cf-connecting-ip') || '',
      }),
    });
    if (!r.ok) throw new Error(`siteverify ${r.status}`);
    result = await r.json();
  } catch {
    return reply({ ok: false, error: 'verify' }, 403);
  }
  if (!result.success || result.action !== 'contact' || !ALLOWED_HOSTS.has(result.hostname)) {
    return reply({ ok: false, error: 'verify' }, 403);
  }

  const lang = LANGS.has(data.lang) ? data.lang : '';
  try {
    const res = await env.MAILER.fetch('https://mailer.internal/send', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name, email, message, lang, country: request.cf?.country || '' }),
    });
    if (!res.ok) return reply({ ok: false, error: 'send_failed' }, 502);
  } catch {
    return reply({ ok: false, error: 'send_failed' }, 502);
  }
  return reply({ ok: true });
}

// Anything but POST: no.
export async function onRequest() {
  return reply({ ok: false, error: 'method' }, 405);
}
