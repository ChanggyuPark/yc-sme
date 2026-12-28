const { chromium } = require('playwright');
const fs=require('fs'),assert=require('assert');
(async()=>{const browser=await chromium.launch({headless:true});try{
const routes=JSON.parse(fs.readFileSync('site-core/runtime/manifest.json')).filter(r=>['yc-smartdash','ency-dental-technician'].includes(r.id));
assert.equal(routes.length,2);
for(const r of routes)for(const width of [1440,390]){
const page=await browser.newPage({viewport:{width,height:900}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.route('**/*',async route=>{const u=route.request().url();if(route.request().isNavigationRequest())return route.fulfill({contentType:'text/html',body:'<html><head><title>Native</title></head><body><header>Native header</header><div class="page-opened" id="'+r.pageId+'">Native content</div><footer>Native footer</footer></body></html>'});return route.fulfill({contentType:route.request().resourceType()==='stylesheet'?'text/css':'text/plain',body:''});});
await page.goto('https://'+r.hosts[0]+r.paths[0]+'?utm_source=phase2');
await page.addScriptTag({path:'site-core/runtime/core.js'});await page.addScriptTag({path:'site-core/runtime/adapters/'+r.id+'.js'});
const result=await page.evaluate(async r=>{const app=window.YCSiteCore.install({manifest:[r],loadAdapter:async()=>window.YCSiteAdapters[r.id]});await app.ready();const first=app.inspect();const host=document.getElementById(r.rootId);const mounted=!!host;const root=host?.shadowRoot||host;const links=[...(root?.querySelectorAll('a[href]')||[])].map(a=>a.href);history.pushState({},'','/__native');await app.sync();const removed=!document.getElementById(r.rootId);const restored=getComputedStyle(document.getElementById(r.pageId)).display!=='none';app.destroy();return {first,mounted,removed,restored,utm:JSON.parse(sessionStorage.getItem(r.utmKey)||'{}').utm_source==='phase2'&&(r.id==='ency-dental-technician'||links.some(x=>x.includes('utm_source=phase2')))};},r);
console.log(r.id,width,JSON.stringify(result),errors);assert(result.mounted&&result.removed&&result.restored&&result.utm&&!result.first.errors.length&&!errors.length);await page.close();
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
