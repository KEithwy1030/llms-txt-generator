// Server-side request logger for llms-txt-generator (static site).
// Runs at the edge before the page is served, logs one row to Supabase in
// the background, and returns nothing so the platform serves the page as
// usual. Logging must never break or slow the page.
// The anon key below is Supabase's public client key; the table's row-level
// security only allows inserts, so it is safe to ship in public code.
const SUPABASE_URL = 'https://hrqlyfsvhjvggnwksbbs.supabase.co/rest/v1/site_requests';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhycWx5ZnN2aGp2Z2dud2tzYmJzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY5MjAxMTUsImV4cCI6MjExMjQ5NjExNX0.AEoTOytPuABEEOxeNewt5uNFExSm9HxKrExr49FlKE4';
const SITE = 'llms-txt-generator-three-gamma.vercel.app';

export default function middleware(request, event) {
  const path = new URL(request.url).pathname;
  event.waitUntil(
    fetch(SUPABASE_URL, {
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
        user_agent: request.headers.get('user-agent') || '',
        referer: request.headers.get('referer') || '',
        country: request.headers.get('x-vercel-ip-country') || null,
      }),
    }).catch(() => {})
  );
}

export const config = {
  matcher: ['/', '/index.html', '/llms.txt', '/robots.txt', '/sitemap.xml'],
};
