const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const {spawn} = require('node:child_process');
const {chromium} = require('playwright');
const ROOT = path.resolve(__dirname,'..');
const PORT = Number(process.env.VERIFY_PORT || 4174);
const origin = `http://127.0.0.1:${PORT}`;
const report = {checks:[],errors:[],localFailures:[],screenshots:[],externalDependencies:[]};
let browser,server;
const delay = ms => new Promise(resolve=>setTimeout(resolve,ms));
function observe(page) {
  page.setDefaultTimeout(20000);
  page.setDefaultNavigationTimeout(45000);
  page.on('pageerror',error=>report.errors.push(error.message));
  page.on('response',response=>{
    if(response.url().startsWith(origin) && response.status()>=400) report.localFailures.push(`${response.status()} ${response.url()}`);
  });
  page.on('request',request=>{
    const url=request.url();
    if(url.startsWith('https:'))report.externalDependencies.push(new URL(url).hostname);
  });
}
async function screenshot(page,name){
  await page.screenshot({path:path.join(ROOT,'output',name+'.png')});
  report.screenshots.push(name+'.png');
}
async function main(){
  await fs.mkdir(path.join(ROOT,'output'),{recursive:true});
  const manifest=JSON.parse(await fs.readFile(path.join(ROOT,'asset-manifest.json'),'utf8'));
  for(const entry of [...manifest.modules,...manifest.media])await fs.access(path.join(ROOT,'dist',entry.local));
  report.checks.push(`All ${manifest.modules.length+manifest.media.length} recorded local assets exist`);
  server=spawn(process.execPath,[path.join(__dirname,'serve.js')],{env:{...process.env,PORT:String(PORT)},stdio:'pipe',windowsHide:true});
  await new Promise((resolve,reject)=>{server.stdout.once('data',resolve);server.once('error',reject);server.once('exit',code=>reject(new Error(`Server exited ${code}`)));});
  browser=await chromium.launch({headless:true});
  const desktop=await browser.newPage({viewport:{width:1440,height:1000}});observe(desktop);
  await desktop.goto(origin,{waitUntil:'networkidle'});
  await desktop.waitForFunction(()=>document.querySelector('canvas[data-engine]')?.width>0);
  await delay(4500);
  assert.match(await desktop.title(),/Fifthavenue Media/);
  assert.ok(await desktop.locator('.agency-logo').count(), 'Agency logo is rendered');
  assert.equal(await desktop.locator('a[data-component-name="start-free-trial"]').first().getAttribute('href'), 'mailto:hello@fifthavenuemedia.in');
  assert.equal(await desktop.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await screenshot(desktop,'verified-desktop-hero');
  report.checks.push('Desktop hero, original WebGL canvas, loader completion, no horizontal overflow');
  // Functional DOM checks use the supported CSS tier so software-rendered CI
  // does not spend minutes rendering every 3D frame during long scroll jumps.
  await desktop.goto(origin+'/editions/winter2026?quality=css',{waitUntil:'networkidle'});
  await delay(3500);
  await desktop.getByRole('button',{name:'Search',exact:true}).first().click();
  await desktop.locator('input[type=search]:visible').fill('Instagram');
  await desktop.locator('input[type=search]:visible').press('Enter');
  await desktop.locator('#search-results-container:visible').waitFor();
  assert.match(await desktop.locator('#search-results-container:visible').innerText(),/Instagram marketing/);
  await screenshot(desktop,'verified-search');
  await desktop.locator('#search-results-container:visible').getByRole('link',{name:'Instagram marketing',exact:true}).first().click();
  await delay(1500);
  assert.match(desktop.url(),/#/);
  report.checks.push('Local search, result navigation, and query-string routing');
  console.log('Search and result navigation passed.');
  const chapters=require('../src/agency-content.cjs').chapters.map(chapter=>chapter[0]);
  for(const name of chapters){
    await desktop.getByRole('link',{name,exact:true}).filter({visible:true}).first().click();
    await delay(1400);
    assert.ok(await desktop.getByRole('heading',{name,exact:true}).count(),`Missing ${name} heading`);
    console.log(`Chapter passed: ${name}`);
  }
  report.checks.push('All 12 chapter links and headings');
  await screenshot(desktop,'verified-developer');
  await desktop.getByRole('link',{name:'Social media',exact:true}).filter({visible:true}).first().click();
  const intro = desktop.locator('#sidekick-video');
  const photo = intro.locator('img');
  await photo.scrollIntoViewIfNeeded();
  await photo.evaluate(image => image.decode());
  assert.equal(await photo.evaluate(image => new URL(image.currentSrc).pathname), '/media/hibiscus-campaign-laptop.png');
  assert.equal(await intro.locator('video, iframe, button').count(), 0);
  await photo.screenshot({path: path.join(ROOT, 'output', 'verified-social-photo.png')});
  report.checks.push('Social media intro displays the uploaded still photo without a video play control');
  await desktop.close();
  const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});observe(mobile);
  await mobile.goto(origin+'/editions/winter2026',{waitUntil:'networkidle'});await delay(4500);
  assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await screenshot(mobile,'verified-mobile-hero');
  await mobile.getByRole('button',{name:'Menu',exact:true}).click();
  await screenshot(mobile,'verified-mobile-menu');
  await mobile.getByRole('button',{name:'Search',exact:true}).filter({visible:true}).first().click();
  await mobile.locator('input[type=search]:visible').fill('web');
  await mobile.locator('input[type=search]:visible').press('Enter');
  await mobile.locator('#search-results-container:visible').waitFor();
  assert.match(await mobile.locator('#search-results-container:visible').innerText(),/Web|web/);
  report.checks.push('390px mobile layout, menu, and local search');await mobile.close();
  const css=await browser.newPage({viewport:{width:1440,height:1000}});observe(css);
  await css.goto(origin+'/editions/winter2026?quality=css',{waitUntil:'networkidle'});await delay(3500);
  assert.equal(await css.locator('canvas[data-engine]').count(),0);
  await screenshot(css,'verified-css-fallback');
  report.checks.push('CSS fallback displays original artwork without a Three.js canvas');await css.close();
  assert.deepEqual(report.errors,[],'Browser exceptions');
  assert.deepEqual(report.localFailures,[],'Failed local requests');
}
main().catch(error=>{report.failure=error.stack;process.exitCode=1}).finally(async()=>{
  if(browser)await browser.close();if(server)server.kill();
  const target=path.join(ROOT,'output','verification.json');
  await fs.writeFile(target,JSON.stringify(report,null,2));
  console.log(`Saved verification report to ${target}`);
});
