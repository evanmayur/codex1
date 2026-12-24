# Fifthavenue Media

The existing Renaissance design now presents Fifthavenue Media, a digital marketing agency focused on social media marketing, media and content, branding and identity, performance marketing, and custom web and app solutions. Contact links open **hello@fifthavenuemedia.in**.

Edit agency copy in `src/agency-content.cjs`, then run the build. `scripts/apply-agency-content.js` updates both server-rendered content and the interactive data from the preserved baseline in `backup/renaissance/`. The supplied brand image is `vendor/media/fifthavenue-logo.png`. The original scenes, artwork, layouts, and animation assets remain in place.

The notes below describe the inherited visual runtime and its dependencies.

A runnable local mirror of https://www.shopify.com/editions/winter2026, using the original publicly served production bundles and artwork. This is **not a newly authored React/R3F source project**. It preserves the original compiled Three.js / React Three Fiber scenes, shaders, Theatre timelines, Rive animations, CSS/SVG introduction, grid lines, and responsive layouts.

## Run

In this Windows workspace, Node is available through the Codex runtime but is not on PATH. The launcher finds it automatically:

```powershell
.\start.cmd
```

Or double-click `start.cmd`. Keep its terminal open, then open **http://localhost:4173/editions/winter2026**. Use HTTP; double-clicking `index.html` cannot load the module graph correctly. The `.cmd` launcher works with this machine's existing PowerShell execution policy.

With Node.js 20+ on PATH:

```sh
npm run build
npm start
```

The browser runtime needs no npm installation. To install the optional Playwright verification dependency on another machine, use `npm ci` and install its Chromium browser.

## Included

- All twelve original chapters, hero artwork, animated transitions, sticky navigation, and loading sequence.
- Original compressed GLTFs, KTX2 textures, Theatre animation data, Rive files, icons, and fonts, saved under `vendor/`.
- Original GPU detection and FPS-based quality downgrade logic.
- Local predictive and full search over the captured Winter ’26 content, including result navigation.
- Original video overlay and WebRTC popup. The popup handshake timeout is extended for a cold local load.
- Original CSS artwork fallback for browsers without WebGL.
- Optional Theatre editor: append `?theatre` to the page URL.
- Brotli/gzip build output and a local server with correct module, font, and model MIME types.

Useful preview URLs:

| URL suffix | Behavior |
| --- | --- |
| `?quality=high` | Force the high tier |
| `?quality=medium` | Force the medium tier |
| `?quality=low` | Force the low tier |
| `?quality=fallback` | Original flat artwork within the WebGL renderer |
| `?quality=css` | Original CSS/image renderer, without a Three.js canvas |
| `?webgl` | Allow full WebGL on mobile |
| `?no-bloom` | Disable bloom |
| `?no-rive` | Disable Rive using the original runtime flag |
| `?theatre` | Open the original Theatre studio |

Without a forced quality setting, the original runtime chooses automatically. A forced tier disables automatic downgrade, as in the original implementation.

## Source layout

- `scrape.js`: repeatable downloader and explicit compatibility patches. Checks that the response is the correct Renaissance page before writing it.
- `src/local-adapter.js`: readable local search and route-data adapter.
- `index.html`: captured SSR markup and frozen Shopify content data, with local module/scene references.
- `vendor/assets/`: original compiled application modules and styles, with the small compatibility patches applied.
- `vendor/media/`: original compressed scene assets, fonts, and icons.
- `vendor/popup/`: original popup renderer.
- `asset-manifest.json`: source URLs, local paths, sizes, and scene-asset SHA-256 hashes.
- `scripts/build.js`: creates the static `dist/` package and compressed variants.
- `scripts/serve.js`: local preview server, bound to loopback.
- `scripts/verify.js`: browser regression checks and screenshots in `output/`.
- `backup/fifth-avenue/`: original page, scripts, CSS, README, and package files. Its original artwork is still in the root `assets/` folder.

`npm run mirror` rebuilds from the cached source. `npm run mirror -- --refresh` downloads the latest reference; upstream bundle changes may require reviewing the guarded patches. Then run `npm run build`.

## Verification

```sh
npm test
```

The verifier starts an isolated server on port 4174 and closes it when finished. It checks local assets, desktop rendering, all chapter navigation, search, video modal creation, mobile menu/search, CSS fallback, browser exceptions, and local HTTP failures. Screenshots and the machine-readable report are written to `output/`.

## Boundaries

Responsive product images, videos, YouTube players, decoder libraries, and some popup dependencies still use their original public CDNs. **An internet connection is required.** The original analytics provider is disabled; embedded third-party media remains external.

This is a frozen front-end snapshot adapted for the agency. Service enquiries use email links; no message is sent automatically. The inherited product-demo imagery and videos remain part of the original visual design and do not represent agency client work. No merchant backend or commerce integration is provisioned.

The original Blender/Substance/Tripo source projects and internal Electron optimization tool are not included. The mirror uses their published optimized outputs. Compiled bundle preservation gives visual fidelity, but is less convenient to redesign than original component source. Initial transfer varies by viewport, tier, cache, and CDN response; the brief's 2.4 MB/4.5 MB targets are not asserted as verified budgets.

Shopify branding, artwork, content, and original code retain their respective ownership. This project is a local reproduction, not an official Shopify property.
