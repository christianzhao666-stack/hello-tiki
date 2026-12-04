// Internal Worker: turns a validated contact-form submission into an email to the site owner.
// It has NO public route and workers.dev is disabled; the only caller is the Pages Function
// (functions/api/contact.js) through the MAILER service binding, which has already verified Turnstile.
//
// Deployed separately from Pages (see workers/contact-mailer/README.md). Bindings:
//   send_email   EMAIL        (restricted with allowed_destination_addresses to the owner's inbox only)
//   secret_text  OWNER_EMAIL  (the owner's inbox; kept out of this public repo)
const FROM = { email: 'contact@mail.hellomasami.com', name: 'Hello Masami 留言表单' };

const clean = (s, max) => String(s ?? '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, max);

export default {
  async fetch(request, env) {
    if (request.method !== 'POST') return json({ ok: false, error: 'method' }, 405);
    let data;
    try { data = await request.json(); } catch { return json({ ok: false, error: 'bad_request' }, 400); }

    const name = clean(data.name, 80);
    const email = clean(data.email, 120);
    const message = String(data.message ?? '').replace(/\r\n/g, '\n').trim().slice(0, 5000);
    const lang = clean(data.lang, 10);
    const country = clean(data.country, 4);
    if (!name || !message || !/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]+$/.test(email)) {
      return json({ ok: false, error: 'invalid' }, 400);
    }

    const when = new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Tokyo', hour12: false });
    const text = [
      `来自 Hello Masami 联系页的留言（${lang || '?'}）`,
      '',
      `姓名：${name}`,
      `邮箱：${email}`,
      `时间：${when}（东京时间）${country ? ` · 国家/地区：${country}` : ''}`,
      '',
      '—— 留言 ——',
      message,
      '',
      '直接回复这封邮件，就会回到访客的邮箱。',
    ].join('\n');
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const html = `<p>来自 Hello Masami 联系页的留言（${esc(lang || '?')}）</p>
<p><b>姓名：</b>${esc(name)}<br><b>邮箱：</b>${esc(email)}<br><b>时间：</b>${esc(when)}（东京时间）${country ? ` · 国家/地区：${esc(country)}` : ''}</p>
<hr><div style="white-space:pre-wrap">${esc(message)}</div>
<hr><p style="color:#888">直接回复这封邮件，就会回到访客的邮箱。</p>`;

    try {
      await env.EMAIL.send({
        to: env.OWNER_EMAIL,
        from: FROM,
        replyTo: email,
        subject: `Hello Masami 留言：${name}`,
        text,
        html,
      });
      return json({ ok: true });
    } catch (err) {
      console.error('send failed', err && err.code, err && err.message);
      return json({ ok: false, error: 'send_failed' }, 502);
    }
  },
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}
