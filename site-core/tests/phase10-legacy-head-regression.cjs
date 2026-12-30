const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const targets = {yc:['17287419'],ency:['16960495','16892084','16892443','16883507','16929181','17213056','17255749','17254829']};
const widths = [{name:'desktop',viewport:{width:1440,height:900}}, {...devices['iPhone 13'],name:'mobile-ios'}, {...devices['Pixel 7'],name:'mobile-android'}];
const theme = `*{box-sizing:content-box}body{margin:12px;font-family:Arial,sans-serif;color:#223} section,.inner,.section_wrap,.container,.inside,.blogWrapper,.blogPage,.blogPostWrapper,.blogPostContentWrapper,.blogPost.content{width:80%;max-width:800px;margin:3px 7px;padding:4px 8px;background:#e5eaf0} .blogPost.title,.snsShareButton,.blogPostBottomInfo{display:block;padding:8px} iframe{width:200px;max-width:260px;display:inline-block;border:4px solid #344;margin:5px;overflow:auto;height:40px} .section-background{background:#d6c;opacity:.2;height:12px} header,footer{background:#d9e;display:block;padding:8px}`;
const probe = (id)=>`<div id="sectionWrapper${id}"><div class="section-background background-color" style="opacity:0"></div><section id="section${id}"><div class="inner"><div class="section_wrap"><div class="container"><div class="inside"><div ${id==='17255749'?'id="blogWrapper50012856"':(['17287419','17254829'].includes(id)?'id="blogWrapper50009808"':'')} class="blogWrapper c-1"><div class="blogPage"><div class="blogPostWrapper"><h2 class="blogPost title designSettingElement text-title">Title ${id}</h2><button class="snsShareButton">Share</button><div class="blogPostBottomInfo">Bottom</div><div class="blogPostContentWrapper"><div class="blogPost content"><iframe title="legacy frame" srcdoc="<p>Legacy content</p>"></iframe></div></div></div></div></div></div></div></div></div></section></div>`;
const snapshot = page=>page.evaluate(()=>[...document.querySelectorAll('body *')].map(el=>{const c=getComputedStyle(el),r=el.getBoundingClientRect();return {id:el.id,tag:el.tagName,cls:el.className,styles:['display','visibility','width','minWidth','maxWidth','height','marginLeft','marginRight','marginTop','marginBottom','paddingLeft','paddingRight','boxSizing','borderTopWidth','borderTopStyle','overflow','backgroundColor','opacity'].map(k=>c[k]),rect:[r.x,r.y,r.width,r.height]}}));
const results=[];
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{})});
try {for(const [brand,ids] of Object.entries(targets)){
  const original=fs.readFileSync(path.join(__dirname,'fixtures','phase10-legacy',`${brand}-original.css`),'utf8');
  const candidate=fs.readFileSync(path.join(ROOT,'runtime','legacy',`${brand}-sixshop-compat.v1.css`),'utf8');
  for(const {name,...options} of widths){
    const context=await browser.newContext(options);const page=await context.newPage();const warnings=[];page.on('pageerror',e=>warnings.push(e.message));
    try {
      const body=`<header id="siteHeader">Native header</header>${[...ids,'99999999'].map(probe).join('')}<footer id="siteFooter">Native footer</footer>`;
      await page.route('https://phase10.test/**',route=>{const routePath=new URL(route.request().url()).pathname;if(routePath==='/legacy.css')return route.fulfill({status:200,contentType:'text/css',body:candidate});const style=routePath==='/before'?`<style id="legacy">${original}</style>`:routePath==='/after'?'<link id="legacy" rel="stylesheet" href="/legacy.css">':'';return route.fulfill({status:200,contentType:'text/html',body:`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${theme}</style>${style}</head><body>${body}</body></html>`});});
      await page.goto('https://phase10.test/control',{waitUntil:'load'});const control=await snapshot(page);
      await page.goto('https://phase10.test/before',{waitUntil:'load'});const before=await snapshot(page);const beforeRules=await page.evaluate(()=>[...document.querySelector('#legacy').sheet.cssRules].map(r=>r.cssText));const imageBefore=await page.screenshot({animations:'disabled',fullPage:true});
      for(const id of ids)for(const cls of ['.blogPost.title','.snsShareButton','.blogPostBottomInfo'])assert.equal(await page.locator(`#section${id} ${cls}`).isVisible(),false,`${brand} ${id} ${cls} should hide`);
      for(const cls of ['.blogPost.title','.snsShareButton','.blogPostBottomInfo'])assert.equal(await page.locator(`#section99999999 ${cls}`).isVisible(),true,`${brand} unrelated ${cls} must remain visible`);
      const responsePromise=page.waitForResponse(r=>r.url()==='https://phase10.test/legacy.css');await page.goto('https://phase10.test/after',{waitUntil:'load'});assert.equal((await responsePromise).status(),200);assert.equal(await page.locator('#legacy').evaluate(el=>!!el.sheet),true);
      const after=await snapshot(page);const afterRules=await page.evaluate(()=>[...document.querySelector('#legacy').sheet.cssRules].map(r=>r.cssText));assert.deepEqual(afterRules,beforeRules,`${brand} CSS rules changed`);
      assert.ok(afterRules.every(r=>r.split('{')[0].split(',').every(s=>s.trim().startsWith('#section'))),'legacy rules must be section scoped');
      assert.deepEqual(after,before,`${brand} ${name} DOM/layout mismatch`);
      const imageAfter=await page.screenshot({animations:'disabled',fullPage:true});assert.ok(imageBefore.equals(imageAfter),`${brand} ${name} screenshot mismatch`);
      // Unrelated page rule values must match even when the preceding legacy sections change height.
      const unrelatedIndexes=await page.evaluate(()=>[...document.querySelectorAll('body *')].map((el,i)=>el.closest('#sectionWrapper99999999')||el.id==='siteHeader'||el.id==='siteFooter'?i:-1).filter(i=>i!==-1));
      for(const i of unrelatedIndexes)assert.deepEqual(after[i].styles,control[i].styles,`${brand} ${name} affected unrelated element ${after[i].cls}`);
      assert.deepEqual(warnings,[]);results.push({brand,device:name,sections:ids.length,rules:afterRules.length,domNodes:after.length,css:'identical',pixels:'identical',unrelated:'unchanged'});console.log(JSON.stringify(results.at(-1)));
    }finally{await context.close()}
  }
}} finally {await browser.close();fs.mkdirSync('phase10-results',{recursive:true});fs.writeFileSync('phase10-results/results.json',JSON.stringify(results,null,2));} assert.equal(results.length,6);console.log('PASS: 6/6 legacy HEAD checks');})().catch(err=>{console.error(err);process.exitCode=1});
