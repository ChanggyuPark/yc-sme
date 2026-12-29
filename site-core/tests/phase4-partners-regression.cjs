/* Browser regression draft. Network is intercepted, including ALL real lead destinations.
 * Legacy checkout path: PHASE4_LEGACY_DIR/<repo>/{JS,CSS} (default ../../legacy).
 */
const {chromium}=require('playwright');
const {PNG}=require('pngjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const runtime=path.join(__dirname,'../runtime');
const manifest=require('../runtime/manifest.phase4.json');
const legacy=process.env.PHASE4_LEGACY_DIR||path.join(__dirname,'../../legacy');
const ids=['partner_program','ency_equipment_partner','ency_agent_partner'];
const routes=ids.map(id=>manifest.find(r=>r.id===id));
const output=process.env.PHASE4_ARTIFACT_DIR||path.join(process.cwd(),'phase4-results');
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
 const context=await browser.newContext({viewport,deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await context.route('**/*',async request=>{
  const req=request.request(),url=new URL(req.url());
  if(req.isNavigationRequest()&&url.hostname===r.hosts[0])return request.fulfill({contentType:'text/html',body:fixture(r)});
  if(req.url()===r.styleUrl)return request.fulfill({contentType:'text/css',body:asset(r,r.css,r.sourceCssBlob)});
  if(req.resourceType()==='image')return request.fulfill({contentType:'image/png',body:image});
  if(req.resourceType()==='stylesheet')return request.fulfill({contentType:'text/css',body:''});
  return request.abort();
 });
 await page.addInitScript(()=>{
  window.ENCY_AGENT_PARTNER_WEBHOOK='https://qa.invalid/partner';
  window.__qaPosts=[];window.__qaResponse=500;
  // Never invoke the real fetch for a POST (not even on retry).
  const original=window.fetch;
  window.fetch=async function(input,init){
   if(String(init?.method||'GET').toUpperCase()==='POST'){
    window.__qaPosts.push({destination:String(input),payload:JSON.parse(init.body)});
    return new Response(null,{status:window.__qaResponse});
   }
   return original.call(this,input,init);
  };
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
 const diff=new PNG({width:a.width,height:a.height});
 let count=0;for(let i=0;i<a.data.length;i+=4){
  if(a.data.readUInt32LE(i)!==b.data.readUInt32LE(i)){count++;diff.data.set([255,0,0,255],i);}
  else diff.data.set([0,0,0,255],i);
 }
 if(count)fs.writeFileSync(path.join(output,label+'-diff.png'),PNG.sync.write(diff));
 assert.equal(count,0,'screenshots differ in pixels');
}
async function interact(state,r,candidate){
 const {page,root}=state,agent=r.id==='ency_agent_partner';
 const form=root.locator('form'),button=form.locator('[type=submit]'),status=root.locator(agent?'#ap-status':'#partnerSubmitStatus');
 const faq=root.locator('.faq-q');
 if(await faq.count()){
  // Both pinned originals intentionally render the first question open.
  const isOpen=locator=>locator.evaluate(e=>e.parentElement.classList.contains('open'));
  assert.equal(await isOpen(faq.first()),true,'first question is initially expanded');
  await faq.first().click();
  assert.equal(await isOpen(faq.first()),false,'click closes the initially expanded question');
  await faq.first().click();
  assert.equal(await isOpen(faq.first()),true,'second click reopens the question');
  if(await faq.count()>1){
   await faq.nth(1).click();
   assert.equal(await isOpen(faq.first()),false,'opening second question closes first');
   assert.equal(await isOpen(faq.nth(1)),true,'second question expands');
  }
 }
 // Use native validation; an empty form must not send any request.
 await button.click();assert.equal(await page.evaluate(()=>window.__qaPosts.length),0);
 for(const field of ['name','phone','email','company','region','job','sales_experience','customer_group','current_products','inquiry']){
  const el=form.locator('[name='+field+']');
  if(await el.count())await el.fill(field==='phone'?'01012345678':field==='email'?'qa@example.invalid':'QA '+field);
 }
 assert.equal(await form.locator('[name=phone]').inputValue(),'010-1234-5678');
 const radio=form.locator('input[type=radio][name=partner_type]');
 if(await radio.count()){
  // Original CSS intentionally hides the native radio; the adjacent span is the visible choice.
  await radio.first().locator('xpath=following-sibling::span[1]').click();
  assert.equal(await radio.first().isChecked(),true,'visible partner choice checks its native radio');
  if(await radio.count()>1){
   await radio.nth(1).locator('xpath=following-sibling::span[1]').click();
   assert.equal(await radio.nth(1).isChecked(),true,'second visible choice becomes selected');
   assert.equal(await radio.first().isChecked(),false,'previous partner choice is cleared');
   await radio.first().locator('xpath=following-sibling::span[1]').click();
   assert.equal(await radio.first().isChecked(),true,'first partner choice can be selected again');
  }
 }
 await button.click();assert.equal(await page.evaluate(()=>window.__qaPosts.length),0);
 await form.locator('[name=privacy_agree]').check();
 await page.evaluate(q=>history.replaceState({},'',location.pathname+q),second);
 // Ensure legacy personal agent's 500ms sync applies query before submit too.
 if(candidate)await page.evaluate(()=>window.__qaApp.sync());
 await button.click();
 await status.locator('xpath=self::*[contains(@class,"error")]').waitFor();
 assert.equal(await button.isEnabled(),true,'failure must allow retry');
 await page.evaluate(()=>window.__qaResponse=200);
 await button.click();
 await status.locator('xpath=self::*[contains(@class,"success")]').waitFor();
 assert.equal(await button.isDisabled(),true);
 const results=await page.evaluate(()=>window.__qaPosts);
 assert.equal(results.length,2);
 assert.deepEqual(results[0],results[1]);
 // Test destinations without exposing webhook values in assertion output or reports.
 const {destination,payload}=results[1];
 assert.equal(payload.landing_page,r.paths[0].slice(1));
 assert.equal(payload.privacy_agree,true);
 assert.equal(payload.utm_source,agent?'':'first');
 assert.equal(payload.utm_medium,agent?'second':'');
 if(agent)assert.equal(Object.hasOwn(payload,'utm_campaign'),false);
 else assert.equal(payload.utm_campaign,'launch');
 const digest=crypto.createHash('sha256').update(destination).digest('hex');
 return {destinationSha:digest,payload,status:await status.textContent(),button:await button.textContent()};
}
async function lifecycle(state,r){
 const {page}=state;
 await page.evaluate(()=>{history.pushState({},'','/__native');return window.__qaApp.sync();});
 assert.equal(await page.locator('#'+r.rootId).count(),0);
 assert.equal(await page.locator('#'+r.pageId).isVisible(),true);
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
     const snapshot=await state.page.evaluate(r=>({url:location.pathname,title:document.title,rootCount:document.querySelectorAll('#'+r.rootId).length,pageVisible:document.getElementById(r.pageId)?.getBoundingClientRect().height>0,errors:window.__qaApp?.inspect().errors||[],testPosts:window.__qaPosts?.length||0}),r).catch(()=>null);
     fs.writeFileSync(path.join(output,label+'-'+name+'-state.json'),JSON.stringify(snapshot,null,2));
     await state.page.screenshot({path:path.join(output,label+'-'+name+'-failure.png'),animations:'disabled'}).catch(()=>{});
    }
   }finally{await old?.context.close();await next?.context.close();}
  }
 }finally{await browser.close();fs.writeFileSync(path.join(output,'results.json'),JSON.stringify(results,null,2));}
 if(results.some(r=>r.status==='fail'))process.exitCode=1;
})().catch(e=>{console.error(e.message);process.exitCode=1;});
