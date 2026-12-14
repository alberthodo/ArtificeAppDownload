// Which cookie notice a visitor gets, from the country Vercel reads from their IP address (the address
// itself is never kept or returned). site/js/analytics.js asks this before it starts PostHog.
//   opt-in:  the EU, the rest of the EEA, the UK and Switzerland, and anywhere the country is unknown.
//            Nothing is stored in the browser until the visitor chooses Accept all.
//   opt-out: everywhere else. Visits are remembered unless the visitor chooses Only necessary.
const ASK_FIRST = new Set([
  // European Union
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU',
  'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  // the rest of the European Economic Area, the United Kingdom (and its Crown Dependencies) and Switzerland
  'IS', 'LI', 'NO', 'GB', 'GG', 'JE', 'IM', 'CH',
]);

export function GET(request) {
  const country = (request.headers.get('x-vercel-ip-country') || '').toUpperCase();
  const consent = /^[A-Z]{2}$/.test(country) && !ASK_FIRST.has(country) ? 'opt-out' : 'opt-in';
  return Response.json({ consent }, { headers: { 'Cache-Control': 'private, no-store' } });
}
