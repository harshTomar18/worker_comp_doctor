export const GTM_ID_PATTERN = /^GTM-[A-Z0-9]{4,12}$/i;

export function normalizeGtmId(raw = '') {
  return String(raw || '').trim().toUpperCase();
}

export function isValidGtmId(raw = '') {
  return GTM_ID_PATTERN.test(normalizeGtmId(raw));
}

export function buildGtmHeadSnippet(gtmId) {
  const id = normalizeGtmId(gtmId);
  return `<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${id}');</script>
<!-- End Google Tag Manager -->`;
}

export function buildGtmBodySnippet(gtmId) {
  const id = normalizeGtmId(gtmId);
  return `<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${id}"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->`;
}

export function detectTagIds(code = '', explicitGtmId = '') {
  const src = String(code || '');
  const found = new Set();

  if (explicitGtmId && isValidGtmId(explicitGtmId)) {
    found.add(normalizeGtmId(explicitGtmId));
  }

  const directPatterns = [
    /\bGTM-[A-Z0-9]{4,12}\b/gi,
    /\bG-[A-Z0-9]{6,14}\b/gi,
    /\bAW-\d{6,14}\b/gi,
    /\bUA-\d{4,10}-\d{1,4}\b/gi,
    /\bDC-\d{6,12}\b/gi,
  ];

  for (const rx of directPatterns) {
    const matches = src.match(rx);
    if (matches) {
      for (const m of matches) {
        found.add(m.toUpperCase());
      }
    }
  }

  // Meta / Facebook Pixel ID
  const fbRx = /fbq\(\s*['"]init['"]\s*,\s*['"](\d{8,20})['"]/gi;
  let match;
  while ((match = fbRx.exec(src)) !== null) {
    found.add(`FB-${match[1]}`);
  }

  // Microsoft Clarity Project ID
  const clarityRx = /clarity\.ms\/tag\/([a-z0-9]+)/gi;
  while ((match = clarityRx.exec(src)) !== null) {
    found.add(`CLARITY-${match[1].toUpperCase()}`);
  }

  return Array.from(found);
}

export function normalizeRoutePath(raw = '/', { isPrefix = false } = {}) {
  let p = String(raw || '/').split('?')[0].split('#')[0].trim().toLowerCase();
  if (!p) return '/';
  if (!p.startsWith('/')) p = `/${p}`;
  if (!isPrefix && p !== '/' && !p.endsWith('/') && !/\.[a-z0-9]{1,8}$/i.test(p)) {
    p = `${p}/`;
  }
  return p;
}

export function parseTargetingPaths(rawPaths) {
  let list = [];
  if (Array.isArray(rawPaths)) {
    list = rawPaths;
  } else if (typeof rawPaths === 'string') {
    list = rawPaths.split(/[\n,]+/);
  }

  const seen = new Set();
  const normalized = [];
  for (const item of list) {
    const trimmed = String(item || '').trim();
    if (!trimmed) continue;
    const hasWildcard = trimmed.endsWith('*');
    const clean = hasWildcard
      ? `${normalizeRoutePath(trimmed.slice(0, -1), { isPrefix: true })}*`
      : normalizeRoutePath(trimmed);
    if (!seen.has(clean)) {
      seen.add(clean);
      normalized.push(clean);
    }
  }
  return normalized;
}

export function matchesTargeting(targeting, pathname = '/') {
  const normPath = normalizeRoutePath(pathname);
  // Never inject marketing/custom scripts inside admin routes
  if (normPath === '/admin/' || normPath.startsWith('/admin/')) {
    return false;
  }

  const mode = targeting?.mode || 'all';
  const paths = Array.isArray(targeting?.paths) ? targeting.paths : [];
  if (mode === 'all' || paths.length === 0) {
    return true;
  }

  const matched = paths.some((rawPattern) => {
    const pattern = String(rawPattern || '').trim().toLowerCase();
    if (!pattern) return false;
    if (pattern.endsWith('*')) {
      const prefix = normalizeRoutePath(pattern.slice(0, -1), { isPrefix: true });
      return normPath.startsWith(prefix);
    }
    return normPath === normalizeRoutePath(pattern);
  });

  return mode === 'include' ? matched : !matched;
}
