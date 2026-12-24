// Compatibility layer for a frozen, local Winter '26 content snapshot.
// The original visual components and animation bundles are kept intact.
const EDITION_ROUTE = 'routes/($locale).editions.winter2026';
const snapshot = () => window.__remixContext.state.loaderData;
let indexed;

export function editionLoader() {
  const original = snapshot()[EDITION_ROUTE];
  const query = new URLSearchParams(location.search);
  const tier = query.get('quality');
  const valid = ['high', 'medium', 'low', 'fallback'];
  return {
    ...original,
    quality: valid.includes(tier) ? tier : null,
    useFallbackImages: tier === 'fallback' || tier === 'css',
    forceWebGL: query.has('webgl'),
    noBloom: query.has('no-bloom'),
  };
}
export function rootLoader() { return snapshot().root; }
export function emptyLoader() { return {}; }

function entries() {
  if (indexed) return indexed;
  const unique = new Map();
  const visit = (value, chapter = '') => {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) { value.forEach(item => visit(item, chapter)); return; }
    if (value.id?.includes('/Collection/') && value.handle && !chapter) chapter = value.handle;
    if (value.handle && value.title && /\/(?:Collection|Product)\//.test(value.id || '')) {
      if (!unique.has(value.handle)) unique.set(value.handle, {
        id: value.id, handle: value.handle, title: value.headlineTitle || value.title,
        href: `#${value.handle}`, vendor: 'winter2026', isCurrent: true,
        text: `${value.title} ${value.headlineTitle || ''} ${value.descriptionHtml || ''} ${chapter}`.replace(/<[^>]+>/g, ' ').toLowerCase(),
      });
    }
    for (const [key, child] of Object.entries(value)) {
      if (['collections','nestedCollections','xxlCollections','products','organizedContent'].includes(key)) visit(child,chapter);
    }
  };
  visit(snapshot()[EDITION_ROUTE].collections);
  indexed = [...unique.values()];
  return indexed;
}
export async function searchFetch(url, options = {}) {
  const query = new URLSearchParams(options.body).get('q')?.trim().toLowerCase() || '';
  const terms = query.split(/\s+/).filter(Boolean);
  const found = terms.length ? entries().filter(item => terms.every(term => item.text.includes(term))).sort((a,b) => Number(b.title.toLowerCase().includes(query))-Number(a.title.toLowerCase().includes(query))) : [];
  const results = found.map(({text, ...item}) => item);
  return new Response(JSON.stringify(String(url).includes('predictive-search')
    ? {predictiveSearch:{products:results.slice(0,8),queries:[]}}
    : {search:{winter2026:results}}), {headers:{'Content-Type':'application/json'}});
}
