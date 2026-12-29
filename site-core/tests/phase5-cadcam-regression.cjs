/* Browser regression draft. Network is intercepted, including ALL real lead destinations.
 * Legacy checkout path: PHASE5_LEGACY_DIR/<repo>/{JS,CSS} (default ../../legacy).
 */
const {chromium}=require('playwright');
const {PNG}=require('pngjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const runtime=path.join(__dirname,'../runtime');
const manifest=require('../runtime/manifest.phase5.json');
const legacy=process.env.PHASE5_LEGACY_DIR||path.join(__dirname,'../../legacy');
const ids=['yc-fusion','ency-Defense-Industry','fusion-claude-ency-edu'];
const routes=ids.map(id=>manifest.find(r=>r.id===id));
const output=process.env.PHASE5_ARTIFACT_DIR||path.join(process.cwd(),'phase5-results');
fs.mkdirSync(output,{recursive:true});
const img=new PNG({width:320,height:180});img.data.fill(200);
const image=PNG.sync.write(img);
const first='?utm_source=first&utm_campaign=launch';
const second='?utm_source=&utm_medium=second';
function asset(route,name,sha){
 const bytes=fs.readFileSync(path.join(legacy,route.id,name));
 assert.equal(crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),sha);
 return bytes;
}
const fixture=r=>'<html><head><meta charset="utf-8"><title>Original</title><meta name="description" content="Native"></head><body><header id="siteHeader">Existing header</header><div id="pageRoot"><div id="'+r.pageId+'" class="page-opened"><p>Sixshop placeholder</p></div></div><footer id="siteFooter">Existing footer</footer></body></html>';
async function setup(browser,r,viewport,candidate){
 const chunks=new Map((r.sourceAssets||[]).map(a=>{
  const bytes=asset(r,a.path,a.sha);assert.equal(bytes.length,a.size);
  return ['/'+r.id+'/'+a.path,bytes];
 }));
 const css=asset(r,r.css,r.sourceCssBlob);
 const context=await browser.newContext({viewport,deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await context.route('**/*',async request=>{
  const req=request.request(),url=new URL(req.url());
  if(req.isNavigationRequest()&&url.hostname===r.hosts[0])return request.fulfill({contentType:'text/html',body:fixture(r)});
  if(req.url()===r.styleUrl)return request.fulfill({contentType:'text/css',body:css});
  if(url.hostname==='changgyupark.github.io'&&chunks.has(url.pathname))return request.fulfill({contentType:'text/plain; charset=utf-8',headers:{'access-control-allow-origin':'*'},body:chunks.get(url.pathname)});
  if(req.isNavigationRequest()&&req.frame()!==page.mainFrame())return request.fulfill({contentType:'text/html',body:'<html><body></body></html>'});
  if(req.resourceType()==='image')return request.fulfill({contentType:'image/png',body:image});
  if(req.resourceType()==='stylesheet')return request.fulfill({contentType:'text/css',body:''});
  return request.abort();
 });
 await page.goto('https://'+r.hosts[0]+r.paths[0]+first);
 if(candidate){
  await page.addScriptTag({path:path.join(runtime,'core.js')});
  await page.addScriptTag({path:path.join(runtime,r.adapterUrl)});
  await page.evaluate(r=>{
   window.__qaApp=window.YCSiteCore.install({window,manifest:[r],intervalMs:50,loadAdapter:async r=>window.YCSiteAdapters[r.id]});
   return window.__qaApp.ready();
  },r);
 }else{
  await page.addStyleTag({url:r.styleUrl});
  await page.addScriptTag({content:asset(r,r.js,r.sourceBlob).toString('utf8')});
 }
 const root=page.locator('#'+r.rootId);
 await root.waitFor({state:'visible'});
 await page.locator('#siteHeader').waitFor({state:'visible'});
 await page.locator('#siteFooter').waitFor({state:'visible'});
 await page.locator('#'+r.pageId).waitFor({state:'hidden'});
 await page.evaluate(()=>document.fonts.ready);
 return {context,page,root,errors};
}
async function screenshot(page){
 await page.evaluate(()=>{for(const img of document.images)img.loading='eager';return Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));});
 return PNG.sync.read(await page.screenshot({fullPage:true,animations:'disabled',caret:'hide',timeout:30000}));
}
function comparePixels(a,b,label){
 fs.writeFileSync(path.join(output,label+'-legacy.png'),PNG.sync.write(a));
 fs.writeFileSync(path.join(output,label+'-candidate.png'),PNG.sync.write(b));
 assert.equal(b.width,a.width);assert.equal(b.height,a.height);
 if(a.data.equals(b.data))return;
 const diff=new PNG({width:a.width,height:a.height});
 let count=0;for(let i=0;i<a.data.length;i+=4){
  if(a.data.readUInt32LE(i)!==b.data.readUInt32LE(i)){count++;diff.data.set([255,0,0,255],i);}
  else diff.data.set([0,0,0,255],i);
 }
 if(count)fs.writeFileSync(path.join(output,label+'-diff.png'),PNG.sync.write(diff));
 assert.equal(count,0,'screenshots differ in pixels');
}
async function links(root){
 return root.locator('a[href],iframe[src]').evaluateAll(elements=>elements.map(e=>({
  tag:e.tagName,href:e.getAttribute('href'),target:e.getAttribute('target'),rel:e.getAttribute('rel'),src:e.getAttribute('src')
 })));
}
async function interact(state,r,candidate){
 const {page,root}=state;
 const initial=await links(root);
 assert.ok(initial.length>0,'links must be present');
 if(r.id==='ency-Defense-Industry'){
  const tabs=root.locator('[data-case]'),dialog=root.locator('#ed-workflow-dialog'),interest=root.locator('[data-interest]');
  assert.ok(await tabs.count()>1);assert.ok(await interest.count()>1);
  await tabs.nth(1).click();assert.equal(await tabs.nth(1).getAttribute('aria-selected'),'true');
  const tabTitle=await root.locator('#ed-case-title').textContent();
  await tabs.nth(1).press('ArrowLeft');assert.equal(await tabs.first().getAttribute('aria-selected'),'true');
  const opener=root.locator('[data-workflow-open]');
  await opener.click();assert.equal(await dialog.evaluate(e=>e.open),true);
  await root.locator('[data-workflow-close]').click();assert.equal(await dialog.evaluate(e=>e.open),false);
  await interest.nth(1).click();assert.equal(await interest.nth(1).getAttribute('aria-pressed'),'true');
  return {initial,tabTitle,recommendation:await root.locator('#ed-rec-title').textContent()};
 }
 const forms=initial.filter(x=>x.href?.includes('forms.monday.com')||x.href?.includes('wkf.ms')||x.src?.includes('monday.com'));
 assert.ok(forms.length>0,'original form links must exist');
 assert.ok(forms.some(x=>new URL(x.href||x.src).searchParams.get('utm_source')==='first'),'initial attribution present');
 await page.evaluate(q=>history.replaceState({},'',location.pathname+q),second);
 if(candidate)await page.evaluate(()=>window.__qaApp.sync());
 await page.waitForFunction(key=>{
   const utm=JSON.parse(sessionStorage.getItem(key)||'{}');
   return utm.utm_medium==='second'&&!Object.hasOwn(utm,'utm_source')&&!Object.hasOwn(utm,'utm_campaign');
 },r.utmKey);
 await root.waitFor({state:'visible'});
 const updated=await links(root);
 assert.ok(updated.some(x=>{try{return new URL(x.href||x.src).searchParams.get('utm_medium')==='second'}catch{return false}}),'updated attribution follows the original link rules');
 if(r.id==='fusion-claude-ency-edu'){
   assert.ok(await root.locator('.js-education-form').count()>0);
   assert.ok(await root.locator('.js-guide-form').count()>0);
   assert.equal(new URL(await root.locator('#edu-monday-frame').getAttribute('src')).searchParams.get('category'),'교육문의');
 }
 return {initial,updated,utm:await page.evaluate(k=>JSON.parse(sessionStorage.getItem(k)||'{}'),r.utmKey)};
}
async function lifecycle(state,r){
 const {page}=state;
 await page.evaluate(()=>{history.pushState({},'','/__native');return window.__qaApp.sync();});
 assert.equal(await page.locator('#'+r.rootId).count(),0);
 assert.equal(await page.locator('#'+r.pageId).isVisible(),true);
 assert.equal(await page.locator('body').evaluate(e=>e.classList.contains('yc-fusion-route-active')||e.classList.contains('ency-fusion-claude-edu-route-active')),false);
 assert.equal(await page.locator('link[href="'+r.styleUrl+'"]').count(),0);
 assert.equal(await page.title(),'Original');
 assert.equal(await page.locator('[data-yc-core-jsonld]').count(),0);
 await page.evaluate(r=>{document.getElementById(r.pageId).classList.remove('page-opened');history.pushState({},'',r.paths[0]);return window.__qaApp.sync();},r);
 assert.equal(await page.locator('#'+r.rootId).count(),0);
 await page.evaluate(r=>{document.getElementById(r.pageId).classList.add('page-opened');return window.__qaApp.sync();},r);
 assert.equal(await page.locator('#'+r.rootId).count(),1);
 assert.equal(await page.locator('link[href="'+r.styleUrl+'"]').count(),1);
 assert.equal(await page.title(),r.seo.title);
 assert.equal(await page.locator('meta[name=description]').count(),1);
 assert.equal(await page.locator('meta[name=description]').getAttribute('content'),r.seo.description);
 assert.equal(await page.locator('[data-yc-core-jsonld]').count(),1);
 assert.deepEqual(await page.evaluate(()=>window.__qaApp.inspect().errors),[]);
 await page.evaluate(()=>window.__qaApp.destroy());
 assert.equal(await page.locator('#'+r.rootId).count(),0);
}
(async()=>{
 const browser=await chromium.launch({headless:true});
 const results=[];
 try{
  for(const r of routes)for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
   let old,next;const label=r.id+'-'+viewport.width;
   try{
    old=await setup(browser,r,viewport,false);
    next=await setup(browser,r,viewport,true);
    comparePixels(await screenshot(old.page),await screenshot(next.page),label);
    assert.deepEqual(await interact(old,r,false),await interact(next,r,true));
    await lifecycle(next,r);
    assert.deepEqual([...old.errors,...next.errors],[]);
    console.log('PASS '+r.id+' '+viewport.width+'px');results.push({label,status:'pass'});
   }catch(e){
    results.push({label,status:'fail',error:String(e.message)});
    console.error('FAIL '+label+': '+(e.stack||e.message));
    for(const [name,state] of [['legacy',old],['candidate',next]])if(state){
     const snapshot=await state.page.evaluate(r=>({url:location.pathname,title:document.title,rootCount:document.querySelectorAll('#'+r.rootId).length,pageVisible:document.getElementById(r.pageId)?.getBoundingClientRect().height>0,errors:window.__qaApp?.inspect().errors||[]}),r).catch(()=>null);
     fs.writeFileSync(path.join(output,label+'-'+name+'-state.json'),JSON.stringify(snapshot,null,2));
     await state.page.screenshot({path:path.join(output,label+'-'+name+'-failure.png'),animations:'disabled'}).catch(()=>{});
    }
   }finally{await old?.context.close();await next?.context.close();}
  }
 }finally{await browser.close();fs.writeFileSync(path.join(output,'results.json'),JSON.stringify(results,null,2));}
 if(results.some(r=>r.status==='fail'))process.exitCode=1;
})().catch(e=>{console.error(e.message);process.exitCode=1;});
