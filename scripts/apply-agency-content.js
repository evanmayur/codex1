// Reapply editable agency copy to the frozen SSR data and matching client bundles.
// Original scene handles and media stay intact so animation timelines keep working.
const fs = require('node:fs');
const path = require('node:path');
const agency = require('../src/agency-content.cjs');
const root = path.resolve(__dirname, '..');
const baseline = path.join(root, 'backup/renaissance');
const snapshot = JSON.parse(fs.readFileSync(path.join(baseline, 'content-snapshot.json'), 'utf8'));
const edition = snapshot['routes/($locale).editions.winter2026'];
const replacements = new Map();
const mail = `mailto:${agency.email}`;
const logo = '/media/fifthavenue-logo.png';
const reelPhoto = {
  src: '/media/coral-sneaker-reel.png',
  alt: 'Coral sneaker Reel campaign with a filmstrip, reach card and engagement chart',
  width: 1672,
  height: 941,
  loading: 'lazy',
  decoding: 'async',
};
const reelContainer = 'media-wrapper relative w-full col-span-full pt-50';
const linkedinContainer = 'media-wrapper relative w-full col-span-full global-lg:col-start-6 global-lg:col-span-6';
const linkedinPhotos = [
  {src: '/media/linkedin-better-brief.png', alt: 'LinkedIn post asking what makes a better design brief, with a reply from Alex Chen.', width: 1230, height: 1278},
  {src: '/media/linkedin-lead-campaign.png', alt: 'Design Leaders Forum campaign showing a sponsored LinkedIn post, lead form and sales follow-up.', width: 1217, height: 1293},
];
const campaignPhoto = {
  src: '/media/hibiscus-campaign-laptop.png',
  alt: 'A sunlit laptop displays a hibiscus drink campaign and content calendar',
  width: 1672,
  height: 941,
  className: 'block w-full h-auto aspect-video object-cover',
};
const add = (old, value) => {
  if (typeof old !== 'string' || !old || old === value) return;
  replacements.set(old, value);
  // The client adds tracking parameters to some URLs after loading the snapshot.
  if (value.startsWith('mailto:') && /^https?:/.test(old)) replacements.set(old.split('?')[0], value);
};
const walk = (value, callback) => {
  if (!value || typeof value !== 'object') return;
  callback(value);
  Object.values(value).forEach(child => walk(child, callback));
};
edition.collections.forEach((chapter, chapterIndex) => {
  const [name, description, list] = agency.chapters[chapterIndex];
  const topics = list.split('|');
  const assigned = new Map();
  let nestedIndex = 0;
  walk(chapter, item => {
    if (item.id?.includes('/Collection/')) {
      const heading = item.handle === chapter.handle ? name : topics[nestedIndex++ % topics.length];
      add(item.title, heading);
      add(item.descriptionHtml, `<p>${description}</p>`);
    }
    if (item.id?.includes('/Product/')) {
      if (!assigned.has(item.id)) assigned.set(item.id, topics[assigned.size % topics.length]);
      const topic = assigned.get(item.id);
      add(item.title, topic);
      add(item.headlineTitle, topic);
      add(item.eyebrow, name);
      add(item.descriptionHtml, `<p>${topic} shaped around your brand, your audience, and your business goals. We bring strategy, creative execution, and ongoing review together to help you move forward.</p>`);
    }
    if (Array.isArray(item.ctas)) item.ctas.forEach(cta => {
      add(cta.title, 'Discuss your project');
      add(cta.url, mail);
    });
    if (item.richText && item.label) {
      add(item.label, topics[nestedIndex++ % topics.length]);
      add(item.richText, `<p>${description}</p>`);
      add(item.url, mail);
      add(item.urlTitle, 'Discuss your project');
    }
  });
  // A repeated source title may also occur in another chapter; top-level names win.
});
edition.collections.forEach((chapter, i) => add(chapter.title, agency.chapters[i][0]));
edition.topSkills.forEach((skill, index) => {
  const topic = agency.chapters[0][2].split('|')[index % 20];
  add(skill.richText, `Let's talk about ${topic.toLowerCase()} for your brand.`);
  add(skill.url, mail);
});
walk(edition.collections, item => {
  for (const [key, value] of Object.entries(item)) {
    if (['url', 'href'].includes(key) && typeof value === 'string' && /^https:\/\/(?:admin|help|apps|hardware|www)\.shopify\.com\//.test(value) && !replacements.has(value)) add(value, mail);
  }
});
add(edition.hero.subtitle, agency.subtitle);
add(edition.hero.tagline, 'F – M');
add(snapshot.root.canonicalUrl, '/');
add(edition.socialShare.title, `${agency.name} | Digital Marketing Agency`);
add(edition.socialShare.description, agency.description);
add(edition.socialShare.shareImage.url, logo);
add(edition.shopInfo.name, `${agency.name} | Digital Marketing Agency`);
add(edition.shopInfo.description, agency.description);
add(edition.globalContent.termsOfService, 'Start a conversation');
add(edition.globalContent.termsOfServiceUrl, mail);
add(edition.globalContent.privacyPolicy, agency.email);
add(edition.globalContent.privacyPolicyUrl, mail);
add(edition.globalContent.sidekickSkillsCtaLabel, 'Discuss your project');
add(edition.globalContent.emailModalHeading, 'Let’s talk about your brand');
add(edition.globalContent.emailModalSubheading, `Tell us what you have in mind at ${agency.email}.`);
add(edition.globalContent.emailModalPrivacyText, `<p>Send your project enquiry to <a href="${mail}">${agency.email}</a>.</p>`);
add(edition.storeURL, mail);
const menuChapters = [0, 1, 2, 3, 4, 5, 6, 7, 10, 11];
edition.allEditionsDropdownItems.forEach((item, index) => {
  const chapterIndex = menuChapters[index];
  add(item.name, chapterIndex === 2 ? 'Creative agency' : agency.chapters[chapterIndex][0]);
  add(item.description, agency.chapters[chapterIndex][0]);
  add(item.logoUrl, logo);
  add(item.url, `#${edition.collections[chapterIndex].handle}`);
});
for (const [old, value] of Object.entries({
  'Shopify Editions': agency.name,
  'Shopify Editions | Winter ’26': `${agency.name} | Digital Marketing Agency`,
  'Shopify Editions | Winter \'26': `${agency.name} | Digital Marketing Agency`,
  'The Renaissance Edition': agency.name,
  '© Shopify Inc': `© ${agency.name}`,
  'Shopify.com': 'Contact us',
  'Start for free': 'Let’s talk',
  'Start free trial': 'Let’s talk',
  'Editions': 'Services',
  'All Editions': 'All services',
  'View all Editions': 'Explore our services',
  'Winter ’26 results': 'Our services',
  'The next era of commerce': agency.subtitle,
})) add(old, value);
const escapeHtml = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#x27;');
let html = fs.readFileSync(path.join(baseline, 'index.html'), 'utf8');
// Decode the streamed flat hydration array, replace only complete string values,
// then re-encode it. Never change graph pointers, keys, IDs, handles or media paths.
html = html.replace(/window\.__remixContext\.streamController\.enqueue\(("(?:\\.|[^"\\])*")\);/g, (_, encoded) => {
  const flat = JSON.parse(JSON.parse(encoded));
  const updated = flat.map(value => typeof value === 'string' && replacements.has(value) ? replacements.get(value) : value);
  return `window.__remixContext.streamController.enqueue(${JSON.stringify(JSON.stringify(updated) + '\n').replaceAll('<', '\\u003c')});`;
});
const scripts = [];
html = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, script => `__AGENCY_SCRIPT_${scripts.push(script) - 1}__`);
// The original rich-text renderer inserts tooltip markup around inline links.
// Match those rendered blocks by their opening prose, then replace the complete
// block so the server markup and React's plain agency paragraphs agree.
const plain = value => value.replace(/<[^>]*>/g, '').replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const richCopy = [...replacements].filter(([old]) => old.startsWith('<')).map(([old, value]) => {
  const beforeLink = old.split(/<a\b/)[0];
  return {text: plain(old), prefix: plain(beforeLink), value};
}).sort((a, b) => b.prefix.length - a.prefix.length);
html = html.replace(/(<div\b[^>]*class="rich-text[^\"]*"[^>]*>)([\s\S]*?)(<\/div>)/g, (block, open, content, close) => {
  const text = plain(content);
  const match = richCopy.find(item => text === item.text || (item.prefix.length > 18 && text.startsWith(item.prefix)));
  return match ? open + match.value + close : block;
});
// SSR contains the same content as markup; replace longer rich-text values first.
for (const [old, value] of [...replacements].sort((a, b) => b[0].length - a[0].length)) {
  if (old.startsWith('<')) html = html.split(old).join(value);
  else {
    html = html.split(`>${escapeHtml(old)}<`).join(`>${escapeHtml(value)}<`);
    for (const attribute of ['content', 'title', 'aria-label', 'alt', 'href', 'src']) {
      html = html.split(`${attribute}="${escapeHtml(old)}"`).join(`${attribute}="${escapeHtml(value)}"`);
    }
  }
}
const titleSvg = '<svg aria-hidden="true" class="title origin-top-left" viewBox="0 0 2927 1269" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><text class="title__word title__word--the" x="0" y="365" font-size="440" font-weight="700" letter-spacing="-20">Fifthavenue</text><text class="title__word title__word--ren" x="0" y="810" font-size="560" font-weight="700" letter-spacing="-20">Media</text><text class="title__word title__word--edition" x="0" y="1190" font-size="285" font-weight="700" letter-spacing="-10">Ideas. Impact. Growth.</text></svg>';
html = html.replace(/<svg aria-hidden="true" class="(title origin-top-left|davinci-lines__title)"[\s\S]*?<\/svg>/g, (_, className) => titleSvg.replace('title origin-top-left', className));
html = html.replace(/(<a[^>]+class="[^"]*back-to-top[^"]*"[^>]*>)<svg[\s\S]*?<\/svg>/g, '$1<span class="agency-logo" role="img" aria-label="Fifthavenue Media logo"></span>');
html = html.replace(/<link[^>]+rel="alternate"[^>]*>/g, '');
html = html.replace(/<meta name="twitter:(?:site|account_id)"[^>]*>/g, '');
html = html.replace(/(<meta property="og:site_name" content=")[^"]*/g, `$1${agency.name}`);
html = html.replace(/(<link[^>]+rel="(?:icon|apple-touch-icon)"[^>]+href=")[^"]*/g, `$1${logo}`);
html = html.replace(/(<a\b[^>]*href=")[^"]*("[^>]*data-component-name="(?:start-free-trial|shopify-com)"[^>]*>)/g, `$1${mail}$2`);
html = html.replace(/(<a\b[^>]*data-component-name="(?:start-free-trial|shopify-com)"[^>]*href=")[^"]*/g, `$1${mail}`);
html = html.replace(/href="https:\/\/www\.shopify\.com\/editions"/g, 'href="#sidekick"');
html = html.replace(/<header\b[\s\S]*?<\/header>/g, header => header.replaceAll('target="_blank"', 'target="_self"'));
// The static page and the interactive card must render the same photo.
const introCard = /(<article\b[^>]*\bid="sidekick-video"[^>]*><div\b[^>]*>)[\s\S]*?(<\/div><\/article>)/;
if (!introCard.test(html)) throw new Error('Social media intro card missing from the snapshot');
const photoTag = '<img src="' + campaignPhoto.src + '" alt="' + campaignPhoto.alt +
  '" width="' + campaignPhoto.width + '" height="' + campaignPhoto.height + '" class="' + campaignPhoto.className + '"/>';
html = html.replace(introCard, (_, open, close) => open + photoTag + close);
const pulseMedia = /(<article\b[^>]*\bid="sidekick-pulse"[^>]*>(?:(?!<\/article>)[\s\S])*?)<div class="media-wrapper relative w-full col-span-full pt-50">[\s\S]*?(<\/article>)/;
if (!pulseMedia.test(html)) throw new Error('Instagram marketing media slot missing');
const reelImage = Object.entries(reelPhoto).map(([key, value]) => key + '="' + escapeHtml(String(value)) + '"').join(' ');
html = html.replace(pulseMedia, (_, copy, close) => copy +
  '<div class="' + reelContainer + '"><div class="instagram-reel-stage"><div class="instagram-reel-float"><img ' +
  reelImage + '/></div></div></div>' + close);
const linkedinMedia = /(<article\b[^>]*\bid="sidekick-builds-workflows-in-shopify-flow"[^>]*>(?:(?!<\/article>)[\s\S])*?)<div class="media-wrapper [^"]+">[\s\S]*?(<\/article>)/;
if (!linkedinMedia.test(html)) throw new Error('LinkedIn marketing media slot missing');
const linkedinImages = linkedinPhotos.map(({src, alt, width, height}) =>
  '<img src="' + src + '" alt="' + escapeHtml(alt) + '" width="' + width + '" height="' + height + '" loading="lazy" decoding="async"/>'
).join('');
html = html.replace(linkedinMedia, (_, copy, close) => copy + '<div class="' + linkedinContainer +
  '"><div class="linkedin-story"><div class="linkedin-story-track">' + linkedinImages + '</div></div></div>' + close);
html = html.replace(/__AGENCY_SCRIPT_(\d+)__/g, (_, index) => scripts[Number(index)]);
fs.writeFileSync(path.join(root, 'index.html'), html);

for (const filename of fs.readdirSync(path.join(baseline, 'assets'))) {
  let source = fs.readFileSync(path.join(baseline, 'assets', filename), 'utf8');
  // Only brand/UI constants are replaced in code. Content titles live in loader data.
  for (const [old, value] of replacements) {
    if (/Shopify Editions|Shopify Inc|Shopify\.com|The Renaissance Edition|Start for free|Start free trial|^All Editions$|^View all Editions$/.test(old)) source = source.split(JSON.stringify(old)).join(JSON.stringify(value));
  }
  if (filename.startsWith('GlobalNavigationContainer')) {
    source = source.replaceAll('target:"_blank"', 'target:"_self"');
    source = source.replace('to:xe({baseUrl:re,locale:o,path:"editions"})', 'to:"#sidekick"');
    source = source.replace('n.jsx(Tt,{className:"size-24 global-lg:size-18"})', 'n.jsx("span",{className:"agency-logo",role:"img","aria-label":"Fifthavenue Media logo"})');
    source = source.replace('href:Ye({...e,language:e.language.toLowerCase()})', `href:${JSON.stringify(mail)}`);
    source = source.replace('href:`${re}/${e.localeShopifyDotCom?e.localeShopifyDotCom:""}`', `href:${JSON.stringify(mail)}`);
  }
  if (filename.startsWith('root-')) {
    source = source.replace('...ce()', '...[]');
    source = source.replace(/https:\/\/cdn\.shopify\.com\/s\/files\/1\/0951\/3130\/4218\/files\/favicon_\d+\.png\?v=\d+/g, logo);
  }
  if (filename.startsWith('meta-')) {
    source = source.replace('{name:"twitter:site",content:"Shopify"},', '').replace('{name:"twitter:account_id",content:"17136315"},', '').replace('{property:"og:site_name",content:"Shopify"}', `{property:"og:site_name",content:${JSON.stringify(agency.name)}}`);
  }
  if (filename.startsWith('(_locale).editions.winter2026-D2')) {
    const pulsePlayer = '(t||n)&&r.jsx(de,{className:"w-full col-span-full pt-50",productMedia:t,mobileMedia:n,handle:e.handle,imageSizes:i,srcSetOptions:s})';
    if (source.split(pulsePlayer).length !== 2) throw new Error('Instagram marketing component changed');
    source = 'import {createInstagramReel} from "/assets/instagram-reel.js";\n' + source.replace(
      'function rr({product:e})', 'const InstagramReel=createInstagramReel(h,' + JSON.stringify(reelPhoto) + ',' + JSON.stringify(reelContainer) + ');function rr({product:e})'
    ).replace(pulsePlayer, 'r.jsx(InstagramReel,{})');
    const workflowPlayer = '(t||n)&&r.jsx(de,{className:"w-full col-span-full global-lg:col-start-6 global-lg:col-span-6",productMedia:t,mobileMedia:n,handle:e.handle,imageSizes:i,srcSetOptions:s})';
    if (source.split(workflowPlayer).length !== 2) throw new Error('LinkedIn marketing component changed');
    source = 'import {createLinkedInStory} from "/assets/linkedin-story.js";\n' + source.replace(
      'function fr({product:e})', 'const LinkedInStory=createLinkedInStory(h,' + JSON.stringify(linkedinPhotos) + ',' + JSON.stringify(linkedinContainer) + ');function fr({product:e})'
    ).replace(workflowPlayer, 'r.jsx(LinkedInStory,{})');
    const introColumn = 'className:"col-span-full global-lg:col-span-5 lg:col-span-4",children:';
    if (!source.includes(introColumn)) throw new Error('Social media intro component changed');
    source = source.replace(introColumn, introColumn + 'e.handle==="sidekick-video"?r.jsx("img",' + JSON.stringify(campaignPhoto) + '):');
    const start = source.indexOf('Un=function({className:t})');
    const end = source.indexOf('};function Wr', start);
    if (start < 0 || end < 0) throw new Error('Hero title component changed; review before applying copy.');
    const lines = [
      ['the', 365, 440, 'Fifthavenue'],
      ['ren', 810, 560, 'Media'],
      ['edition', 1190, 285, 'Ideas. Impact. Growth.'],
    ].map(([word, y, size, text]) => `r.jsx("text",{className:"title__word title__word--${word}",x:0,y:${y},fontSize:${size},fontWeight:700,letterSpacing:${word === 'edition' ? -10 : -20},children:${JSON.stringify(text)}})`).join(',');
    source = source.slice(0, start) + `Un=function({className:t}){return r.jsxs("svg",{"aria-hidden":"true",className:t,viewBox:"0 0 2927 1269",fill:"currentColor",xmlns:"http://www.w3.org/2000/svg",children:[${lines}]})` + source.slice(end);
  }
  fs.writeFileSync(path.join(root, 'vendor/assets', filename), source);
}
fs.writeFileSync(path.join(root, 'src/agency-replacements.json'), JSON.stringify(Object.fromEntries(replacements), null, 2));
const stylesheet = path.join(root, 'vendor/assets/tailwind-G-N6aznT.css');
const css = fs.readFileSync(stylesheet, 'utf8').split('\n/* Fifthavenue brand asset */')[0];
fs.writeFileSync(stylesheet, css + '\n/* Fifthavenue brand asset */\n' + fs.readFileSync(path.join(root, 'vendor/assets/agency.css'), 'utf8'));
console.log(`Applied ${agency.name} copy across ${agency.chapters.length} original chapters.`);
