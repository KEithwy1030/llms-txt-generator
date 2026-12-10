// Server-side request logger for llms-txt-generator (static site).
// Serves the static files from GitHub raw, after logging one row to Supabase.
// Logging must never break the page: 1.5s timeout, try/catch, fire-and-continue.
// The anon key below is Supabase's public client key; the table's row-level
// security only allows inserts, so it is safe to ship in public code.
const SUPABASE_URL = 'https://hrqlyfsvhjvggnwksbbs.supabase.co/rest/v1/site_requests';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhycWx5ZnN2aGp2Z2dud2tzYmJzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY5MjAxMTUsImV4cCI6MjExMjQ5NjExNX0.AEoTOytPuABEEOxeNewt5uNFExSm9HxKrExr49FlKE4';
const SITE = 'llms-txt-generator-bice.vercel.app';
const REPO_RAW = 'https://raw.githubusercontent.com/KEithwy1030/llms-txt-generator/main/';

const FILES = {
  'index.html': 'text/html; charset=utf-8',
  'llms.txt': 'text/plain; charset=utf-8',
  'robots.txt': 'text/plain; charset=utf-8',
  'sitemap.xml': 'application/xml; charset=utf-8',
};

async function logRequest(req, path) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1500);
  try {
    await fetch(SUPABASE_URL, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': 'Bearer ' + SUPABASE_ANON_KEY,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal',
      },
      body: JSON.stringify({
        site: SITE,
        path: path,
        user_agent: req.headers['user-agent'] || '',
        referer: req.headers['referer'] || '',
        country: req.headers['x-vercel-ip-country'] || null,
      }),
      signal: controller.signal,
    });
  } catch (e) {
    // Logging failure must never break the page.
  } finally {
    clearTimeout(timer);
  }
}

module.exports = async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const file = url.searchParams.get('file') || 'index.html';
  const path = url.searchParams.get('path') || url.pathname || '/';

  // Log first (bounded at 1.5s), then serve. A failed log never blocks the page.
  await logRequest(req, path);

  if (!Object.prototype.hasOwnProperty.call(FILES, file)) {
    res.statusCode = 404;
    res.setHeader('x-served-by', 'log-function');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('404 Not Found');
    return;
  }

  try {
    const upstream = await fetch(REPO_RAW + file);
    if (!upstream.ok) {
      res.statusCode = upstream.status === 404 ? 404 : 502;
      res.setHeader('x-served-by', 'log-function');
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end(upstream.status === 404 ? '404 Not Found' : 'Bad Gateway');
      return;
    }
    const body = await upstream.text();
    res.statusCode = 200;
    res.setHeader('Content-Type', FILES[file]);
    res.setHeader('x-served-by', 'log-function');
    res.end(body);
  } catch (e) {
    res.statusCode = 502;
    res.setHeader('x-served-by', 'log-function');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Bad Gateway');
  }
};
