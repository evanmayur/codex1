/** Reproducible mirror of the public Winter '26 client. No private APIs or credentials. */
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const ROOT = __dirname;
const SOURCE = 'https://www.shopify.com/editions/winter2026';
const CACHE = path.join(ROOT, '.cache', 'editions');
const VENDOR = path.join(ROOT, 'vendor', 'assets');
const MEDIA = path.join(ROOT, 'vendor', 'media');
const manifest = { source: SOURCE, fetchedAt: new Date().toISOString(), modules: [], media: [], remoteMedia: [], modifications: ['Local module and scene asset URLs', 'Disabled analytics provider', 'Optional Theatre editor enabled'] };
const localMap = new Map();
const modules = new Map();
const queued = new Set();
const queue = [];
const refresh = process.argv.includes('--refresh');
let base;
async function fetchCached(url, destination) {
  if (!refresh) { try { return await fs.readFile(destination); } catch {} }
  let lastError;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url, {signal: AbortSignal.timeout(45000)});
      if (!response.ok) throw new Error(`${response.status} ${url}`);
      const data = Buffer.from(await response.arrayBuffer());
      await fs.mkdir(path.dirname(destination), {recursive: true});
      await fs.writeFile(destination, data);
      return data;
    } catch (error) { lastError = error; }
  }
  throw lastError;
}
function discover(text) {
  for (const match of text.matchAll(/["'`]([^"'`\s]+\.(?:js|css))(?:["'`])/g)) {
    let value = match[1];
    if (value.startsWith(base)) value = value.slice(base.length);
    else if (value.startsWith('./')) value = value.slice(2);
    else if (value.startsWith('assets/')) value = value.slice(7);
    else if (value.includes('/') || !/-[\w-]+\.(js|css)$/.test(value)) continue;
    if (!queued.has(value)) { queued.add(value); queue.push(value); }
  }
}
function urlsIn(text) {
  return [...new Set([...text.matchAll(/https:\/\/[^\s"'<>`\\)]+/g)].map(m => m[0].replaceAll('&amp;', '&')))];
}
async function pool(items, action, concurrency = 8) {
  let cursor = 0;
  await Promise.all(Array.from({length: concurrency}, async () => {
    while (cursor < items.length) { const item = items[cursor++]; await action(item); }
  }));
}
function rewrite(text) {
  text = text.replaceAll(base, '/assets/');
  text = text.replaceAll(base.replace(/assets\/$/, ''), '/');
  for (const [url, local] of [...localMap].sort((a,b) => b[0].length-a[0].length)) {
    text = text.replaceAll(url, local).replaceAll(url.replaceAll('&','&amp;'), local);
  }
  return text;
}
async function main() {
  await fs.mkdir(CACHE, {recursive:true});
  await fs.mkdir(VENDOR, {recursive:true});
  await fs.mkdir(MEDIA, {recursive:true});
  let html = (await fetchCached(SOURCE, path.join(CACHE, 'reference.html'))).toString();
  if (!html.includes('The Renaissance Edition')) throw new Error('Reference is not Winter 2026. Refusing to replace the project with a redirect page.');
  base = html.match(/https:\/\/cdn\.shopify\.com\/oxygen-v2\/[^"\s]+\/assets\//)?.[0];
  if (!base) throw new Error('Cannot find the versioned module base URL.');
  manifest.runtimeBase = base;
  const keyHtml = (await fetchCached(SOURCE + '/key', path.join(CACHE, 'key.html'))).toString();
  discover(html);
  discover(keyHtml);
  while (queue.length) {
    const batch = queue.splice(0, 8);
    await pool(batch, async file => {
      const data = await fetchCached(base + file, path.join(CACHE, 'assets', file));
      const text = data.toString();
      modules.set(file, text);
      discover(text);
    });
    console.log(`Runtime: ${modules.size} files, ${queue.length} remaining`);
  }
  const allText = [html, keyHtml, ...modules.values()].join('\n');
  const mediaUrls = urlsIn(allText).filter(url => /\.(glb|ktx2|json|riv|woff2?|svg|txt|js)(\?|$)/.test(url) && /(?:cdn\.shopify\.com\/s\/files|cdn\.shopify\.com\/b\/|editions-winter-2026\.myshopify\.com)/.test(url));
  let count = 0;
  await pool(mediaUrls, async url => {
    const parsed = new URL(url);
    const file = `${path.basename(parsed.pathname, path.extname(parsed.pathname)).slice(0,100)}-${crypto.createHash('sha256').update(url).digest('hex').slice(0,10)}${path.extname(parsed.pathname)}`;
    const data = await fetchCached(url, path.join(MEDIA, file));
    localMap.set(url, `/media/${file}`);
    manifest.media.push({source:url,local:`/media/${file}`,bytes:data.length,sha256:crypto.createHash('sha256').update(data).digest('hex')});
    if (++count % 25 === 0) console.log(`Scene assets: ${count}/${mediaUrls.length}`);
  });
  for (const [file, original] of modules) {
    let text = rewrite(original);
    if (file.startsWith('root-')) {
      const tracker = /r\.jsx\(W,\{service:"editions-winter-2026"[\s\S]*?disableLegacyTracking:!0\}\)/;
      if (!tracker.test(text)) throw new Error('Analytics provider changed; review the new bundle before mirroring.');
      text = text.replace(tracker, 'null');
      text = text.replace('(!(a==="production")||!1)', '(!0)');
      text += '\nexport {rootLoader as clientLoader} from "./local-adapter.js";';
    }
    if (file.startsWith('GlobalNavigationContainer-')) {
      text = 'import {searchFetch as localSearchFetch} from "./local-adapter.js";\n' + text.replaceAll('await fetch(', 'await localSearchFetch(');
      text = text.replace('o({q:t})', 'o({...Object.fromEntries(new URLSearchParams(location.search)),q:t})');
    }
    if (/^\(_locale\)\.editions\.winter2026-[\w-]+\.js$/.test(file) && original.length < 2000) {
      text += '\nexport {editionLoader as clientLoader} from "./local-adapter.js";';
    }
    if (file.startsWith('(_locale).editions.winter2026-D2')) {
      text = text.replace('var C;const[l,c]=h.useState(!1)', 'var C;const localQuery=new URLSearchParams(location.search);s=["high","medium","low","fallback"].includes(localQuery.get("quality"))?localQuery.get("quality"):s;o=s==="fallback"||o;i=localQuery.has("webgl")||i;a=localQuery.has("no-bloom")||a;const[l,c]=h.useState(!1)');
      text = text.replace('O=new URLSearchParams(V.search).has("no-rive")', 'O=new URLSearchParams(V.search).has("no-rive")||new URLSearchParams(V.search).get("quality")==="css"');
    }
    if(file.startsWith('Background-')) {
      text = text.replace('c===!1?It.jsx(fC', '(c===!1||new URLSearchParams(location.search).get("quality")==="css")?It.jsx(fC');
    }
    if(file.startsWith('popupHandlerSingleton-')) text = text.replace('i=1e4,n=100', 'i=6e4,n=100');
    if (file.startsWith('manifest-')) {
      text = text.replaceAll('"hasClientLoader":false', '"hasClientLoader":true');
    }
    if (/^\(_locale\)\./.test(file) && !text.includes('clientLoader')) {
      text += '\nexport {emptyLoader as clientLoader} from "./local-adapter.js";';
    }
    await fs.writeFile(path.join(VENDOR, file), text);
    manifest.modules.push({source:base+file,local:`/assets/${file}`,bytes:Buffer.byteLength(text)});
  }
  html = rewrite(html).replace(/ nonce="[^"]+"/g, '');
  await fs.writeFile(path.join(ROOT, 'index.html'), html);
  await fs.writeFile(path.join(ROOT, 'vendor/key.html'), rewrite(keyHtml).replace(/ nonce="[^"]+"/g, ''));
  const popup = manifest.media.find(asset => /\/popup\.min/.test(asset.source));
  if(popup) {
    await fs.mkdir(path.join(ROOT,'vendor/popup'),{recursive:true});
    await fs.copyFile(path.join(ROOT,'vendor',popup.local),path.join(ROOT,'vendor/popup/main.js'));
  }
  await fs.copyFile(path.join(ROOT,'src/local-adapter.js'),path.join(VENDOR,'local-adapter.js'));
  manifest.remoteMedia = urlsIn(allText).filter(url => /\.(png|jpe?g|webp|mp4|webm|m3u8)(\?|$)/.test(url));
  manifest.modules.sort((a,b)=>a.local.localeCompare(b.local));
  manifest.media.sort((a,b)=>a.local.localeCompare(b.local));
  await fs.writeFile(path.join(ROOT, 'asset-manifest.json'), JSON.stringify(manifest,null,2));
  console.log(`Saved ${manifest.modules.length} runtime files and ${manifest.media.length} local scene assets.`);
  console.log('Responsive images and videos remain on the original CDN. Run npm run build, then npm start.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
