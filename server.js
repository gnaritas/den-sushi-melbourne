// DEN — Melbourne FL. Static site + contact relay + funnel pixel.
// Stdlib only. Node 18+.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const PUB = path.join(__dirname, 'public');
const LABEL = 'den-sushi-melbourne';

const GIF_1PX = Buffer.from(
  'R0lGODlhAQABAIAAAMLCwgAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==',
  'base64');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

function send(res, code, type, body, extra) {
  const h = Object.assign({ 'Content-Type': type, 'Content-Length': body.length }, extra || {});
  res.writeHead(code, h);
  res.end(body);
}

function iso() { return new Date().toISOString(); }
function ua(req) { return String(req.headers['user-agent'] || '').slice(0, 60); }

// ---- contact relay -> Brevo HTTP API (SMTP is dead from Railway egress) ----
const BREVO_KEY = process.env['BREVO_API' + '_KEY'];
const RELAY_TO = 'jarvis+websites@onsmalltalk.com';

function relayContact(fields) {
  const name = (fields.name || '').slice(0, 120);
  const email = (fields.email || '').slice(0, 160);
  const phone = (fields.phone || '').slice(0, 60);
  const message = (fields.message || '').slice(0, 2000);
  if (!name || !email || !message) return Promise.resolve(false);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return Promise.resolve(false);
  if (!BREVO_KEY) return Promise.resolve(false);
  const text = `Website contact from DEN demo\n\nName: ${name}\nEmail: ${email}\nPhone: ${phone || '-'}\n\n${message}\n`;
  const payload = {
    sender: { name: 'DEN website', email: 'jarvis+websites@onsmalltalk.com' },
    to: [{ email: RELAY_TO }],
    subject: `[DEN] Website message from ${name}`,
    textContent: text,
    htmlContent: '<pre style="font-family:ui-monospace,monospace">' +
      text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</pre>',
  };
  return fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'accept': 'application/json', 'content-type': 'application/json', 'api-key': BREVO_KEY },
    body: JSON.stringify(payload),
  }).then(r => r.ok).catch(() => false);
}

const server = http.createServer((req, res) => {
  res.setHeader('x-robots-tag', 'noindex, nofollow');

  const url = new URL(req.url, 'http://localhost');
  const params = new URLSearchParams(url.search);

  // ---- health probe ----
  if (url.pathname === '/healthz') {
    return send(res, 200, 'text/plain', 'ok', { 'Cache-Control': 'no-store' });
  }

  // ---- funnel pixel: GET /open?t=<token> -> 200 image/gif 43B ----
  if (url.pathname === '/open') {
    console.log('OPEN ' + LABEL + ' ' + JSON.stringify({
      t: params.get('t') || 'none', ua: ua(req), ts: iso(),
    }));
    return send(res, 200, 'image/gif', GIF_1PX, { 'Cache-Control': 'no-store' });
  }

  // ---- utm click lines (any GET carrying utm_ params) ----
  const utm = params.get('utm_content');
  if (utm) {
    console.log('CLICK ' + LABEL + ' ' + JSON.stringify({
      c: utm.slice(0, 80), path: url.pathname, ua: ua(req), ts: iso(),
    }));
  }

  // ---- contact form POST -> Brevo relay -> 303 thanks ----
  if (url.pathname === '/contact' && req.method === 'POST') {
    let body = '';
    req.on('data', c => { body += c; if (body.length > 20000) req.destroy(); });
    req.on('end', () => {
      const fields = Object.fromEntries(new URLSearchParams(body));
      relayContact(fields).then(ok => {
        console.log('CONTACT ' + LABEL + ' ' + JSON.stringify({
          name: (fields.name || '').slice(0, 60),
          email_ok: /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(fields.email || ''),
          ok: ok, t: fields.t || 'none', ts: iso(),
        }));
        if (ok) {
          res.writeHead(303, { Location: '/thanks.html' });
          return res.end();
        }
        send(res, 502, 'text/html; charset=utf-8', Buffer.from(
          '<!doctype html><meta charset="utf-8"><title>Message not sent</title>' +
          '<p style="font-family:Georgia,serif;max-width:40ch;margin:15vh auto">' +
          'The message could not be sent right now. Please write to ' +
          '<a href="mailto:Reservations@denegad.com">Reservations@denegad.com</a> directly.</p>', 'utf8'));
      });
    });
    return;
  }

  // ---- static ----
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return send(res, 405, 'text/plain; charset=utf-8', Buffer.from('Method Not Allowed'));
  }
  let p = decodeURIComponent(url.pathname);
  if (p === '/') p = '/index.html';
  let file = path.normalize(path.join(PUB, p));
  if (!file.startsWith(PUB)) {
    return send(res, 400, 'text/plain; charset=utf-8', Buffer.from('Bad Request'));
  }
  if (!path.extname(file)) {
    const cand = file + '.html';
    if (fs.existsSync(cand) && fs.statSync(cand).isFile()) file = cand;
    else if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) {
      const nf = path.join(PUB, '404.html');
      fs.readFile(nf, (e2, buf) => send(res, 404, 'text/html; charset=utf-8',
        e2 ? Buffer.from('<!doctype html><title>404</title><p>Not found</p>') : buf));
      return;
    }
    fs.readFile(file, (e3, buf) => {
      if (e3) return send(res, 500, 'text/plain; charset=utf-8', Buffer.from('Server Error'));
      send(res, 200, TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', buf);
    });
  });
});

server.listen(PORT, () => console.log('den-sushi-melbourne listening on ' + PORT));
