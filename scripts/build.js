const fs = require('node:fs/promises');
const path = require('node:path');
const zlib = require('node:zlib');
const {promisify} = require('node:util');
const brotli = promisify(zlib.brotliCompress);
const gzip = promisify(zlib.gzip);
const ROOT = path.resolve(__dirname, '..');
// Some checkouts intentionally omit the ignored source snapshot. The committed
// HTML and vendor assets are already prepared, so keep building from them.
if (require('node:fs').existsSync(path.join(ROOT, 'backup/renaissance/content-snapshot.json'))) {
  require('./apply-agency-content.js');
}
(async () => {
  const manifest = JSON.parse(await fs.readFile(path.join(ROOT, 'asset-manifest.json'), 'utf8'));
  const dist = path.join(ROOT, 'dist');
  await fs.mkdir(path.join(dist, 'editions/winter2026'), {recursive:true});
  await fs.cp(path.join(ROOT, 'vendor/assets'), path.join(dist, 'assets'), {recursive:true});
  const gsapDir = path.dirname(require.resolve('gsap/package.json'));
  const motionDir = path.join(dist, 'assets/gsap');
  await fs.mkdir(motionDir, {recursive: true});
  for (const file of ['index.js', 'gsap-core.js', 'CSSPlugin.js', 'ScrollTrigger.js', 'Observer.js']) {
    await fs.copyFile(path.join(gsapDir, file), path.join(motionDir, file));
  }
  await fs.cp(path.join(ROOT, 'vendor/media'), path.join(dist, 'media'), {recursive:true});
  await fs.cp(path.join(ROOT, 'vendor/popup'), path.join(dist, 'popup'), {recursive:true});
  await fs.mkdir(path.join(dist,'editions/winter2026/key'),{recursive:true});
  await fs.copyFile(path.join(ROOT,'vendor/key.html'),path.join(dist,'editions/winter2026/key/index.html'));
  const html = await fs.readFile(path.join(ROOT, 'index.html'), 'utf8');
  await fs.writeFile(path.join(dist, 'editions/winter2026/index.html'), html);
  await fs.writeFile(path.join(dist, 'index.html'), '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fifthavenue Media | Digital Marketing Agency</title><script>location.replace("/editions/winter2026"+location.search+location.hash)</script><a href="/editions/winter2026">Explore Fifthavenue Media</a></html>');
  await fs.copyFile(path.join(ROOT,'asset-manifest.json'),path.join(dist,'asset-manifest.json'));
  await fs.writeFile(path.join(dist,'_redirects'), '/editions/winter2026/key /editions/winter2026/key/index.html 200\n/editions/winter2026 /editions/winter2026/index.html 200\n/editions/winter2026/* /editions/winter2026/index.html 200\n');
  const compress = async directory => {
    for(const entry of await fs.readdir(directory,{withFileTypes:true})) {
      const file=path.join(directory,entry.name);
      if(entry.isDirectory()) await compress(file);
      else if(/\.(html|js|css|json|svg)$/.test(entry.name)) {
        const data=await fs.readFile(file);
        await Promise.all([
          brotli(data,{params:{[zlib.constants.BROTLI_PARAM_QUALITY]:6}}).then(result=>fs.writeFile(file+'.br',result)),
          gzip(data,{level:6}).then(result=>fs.writeFile(file+'.gz',result))
        ]);
      }
    }
  };
  await compress(dist);
  console.log(`Built dist/: ${manifest.modules.length} modules, ${manifest.media.length} scene assets.`);
})().catch(error=>{console.error(error);process.exitCode=1});
