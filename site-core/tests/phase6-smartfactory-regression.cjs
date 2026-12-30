/* Browser regression draft. Network is intercepted, including ALL real lead destinations.
 * Legacy checkout path: PHASE6_LEGACY_DIR/<repo>/{JS,CSS} (default ../../legacy).
 */
const {chromium}=require('playwright');
const {PNG}=require('pngjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const runtime=path.join(__dirname,'../runtime');
const manifest=require('../runtime/manifest.phase6.json');
const legacy=process.env.PHASE6_LEGACY_DIR||path.join(__dirname,'../../legacy');
const ids=['yc-smartfactory','smart-factory-gyeongnam','smart-factory-jeonnam','yc-smartfactory-2027'];
const routes=ids.map(id=>manifest.find(r=>r.id===id));
const output=process.env.PHASE6_ARTIFACT_DIR||path.join(process.cwd(),'phase6-results');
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
const fixture=r=>'<html><head><meta charset="utf-8"><title>Original</title><meta name="description" content="Native"><meta name="keywords" content="Native keywords"></head><body><header id="siteHeader">Existing header</header><div id="pageRoot"><div id="'+r.pageId+'" class="page-opened"><p>Sixshop placeholder</p></div></div><footer id="siteFooter">Existing footer</footer></body></html>';
async function setup(browser,r,viewport,candidate){
 const css=asset(r,r.css,r.sourceCssBlob);
 const context=await browser.newContext({viewport,deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await context.route('**/*',async request=>{
  const req=request.request(),url=new URL(req.url());
  if(req.isNavigationRequest()&&url.hostname===r.hosts[0])return request.fulfill({contentType:'text/html',body:fixture(r)});
  if(req.url()===r.styleUrl)return request.fulfill({contentType:'text/css',body:css});
  if(req.isNavigationRequest()&&req.frame()!==page.mainFrame())return request.fulfill({contentType:'text/html',body:'<html><body></body></html>'});
  if(req.resourceType()==='image')return request.fulfill({contentType:'image/png',body:image});
  if(req.resourceType()==='stylesheet')return request.fulfill({contentType:'text/css',body:''});
  return request.abort();
 });
 await page.clock.setFixedTime(new Date('2026-12-29T03:00:00Z'));
 await page.addInitScript(()=>{
  window.__qaPosts=[];window.__qaAlerts=[];window.__qaLeads=[];window.__qaStatus=500;
  window.alert=(message)=>window.__qaAlerts.push(String(message));
  window.fbq=(...args)=>window.__qaLeads.push(args);
  window.daum={Postcode:class{constructor(options){this.options=options;}open(){this.options.oncomplete({zonecode:'12345',roadAddress:'QA TEST ADDRESS'});}}};
  const fetchOriginal=window.fetch;
  window.fetch=async function(input,init){
   if(String(init?.method||'GET').toUpperCase()==='POST'){
    window.__qaPosts.push({destination:String(input),payload:JSON.parse(init.body)});
    return new Response(null,{status:window.__qaStatus});
   }
   return fetchOriginal.call(this,input,init);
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
 if(r.id==='smart-factory-jeonnam'){
   const forms=initial.filter(x=>x.href?.includes('forms.monday.com')||x.src?.includes('forms.monday.com'));
   assert.ok(forms.length>0,'existing Monday links present');
   assert.equal(await root.locator('form').count(),0);
   return {initial};
 }
 const form=root.locator('#lead-form'),button=form.locator('button[type=submit]');
 assert.equal(await form.count(),1);
 const tabs=root.locator('#package .tab');
 let selected=null;
 if(await tabs.count()>1&&await tabs.nth(1).isVisible()){
  await tabs.nth(1).click();
  assert.equal(await tabs.nth(1).getAttribute('aria-selected'),'true');
  selected=await tabs.nth(1).getAttribute('aria-controls');
  assert.equal(await root.locator('#'+selected).isVisible(),true);
 }
 const faq=root.locator('details>summary');
 let faqState=null;
 if(await faq.count()&&await faq.first().isVisible()){
  const before=await faq.first().evaluate(e=>e.parentElement.open);
  await faq.first().click();faqState=await faq.first().evaluate(e=>e.parentElement.open);
  assert.notEqual(faqState,before);
 }
 // All lead requests are simulated locally. First confirm native validation.
 await button.click();assert.equal(await page.evaluate(()=>window.__qaPosts.length),0);
 const formValues={'f-name':'QA Name','f-position':'QA Role','f-phone':'01012345678','f-email':'qa@example.invalid','f-company':'QA Company','f-address-detail':'QA Detail','f-message':'QA Message'};
 for(const [id,value] of Object.entries(formValues))await root.locator('#'+id).fill(value);
 assert.equal(await root.locator('#f-phone').inputValue(),'010-1234-5678');
 await root.locator('#address-search-btn').click();
 assert.equal(await root.locator('#f-postcode').inputValue(),'12345');
 assert.equal(await root.locator('#f-address-base').inputValue(),'QA TEST ADDRESS');
 await root.locator('#f-address-detail').fill('QA Detail');
 await root.locator('#f-size').selectOption({index:1});
 await root.locator('#f3').selectOption({index:1});
 await form.locator('input[name=history]').first().check();
 await form.locator('input[name=solution]').first().check();
 await button.click();assert.equal(await page.evaluate(()=>window.__qaPosts.length),0,'consent must be checked');
 await root.locator('#agree').check();
 await page.evaluate(q=>history.replaceState({},'',location.pathname+q),second);
 if(candidate)await page.evaluate(()=>window.__qaApp.sync());
 if(r.id==='yc-smartfactory-2027'){
  await page.waitForFunction(key=>JSON.parse(sessionStorage.getItem(key)||'{}').utm_medium==='second',r.utmKey);
  await page.evaluate(()=>history.replaceState({},'',location.pathname+'?utm_source='));
  if(candidate)await page.evaluate(()=>window.__qaApp.sync());
 }
 await button.click();
 await page.waitForFunction(()=>window.__qaAlerts.some(x=>x.includes('전송 중 오류')));
 assert.equal(await button.isEnabled(),true);
 assert.equal(await page.evaluate(()=>window.__qaLeads.length),0,'failed submission cannot fire a lead event');
 await page.evaluate(()=>window.__qaStatus=200);
 await button.click();
 await root.locator('.form-complete').waitFor({state:'visible'});
 // The pinned originals have no #submit-success-modal markup: success is inline.
 assert.equal(await form.locator('.form-complete h3').textContent(),'신청이 완료되었습니다.');
 assert.equal(await form.locator('.form-complete p').textContent(),'접수해주신 내용을 확인한 뒤담당자가 유선으로 자세히 안내드리겠습니다.');
 assert.equal(await button.count(),0,'successful submission removes the submit button');
 assert.equal(await root.locator('#submit-success-modal').count(),0,'preserve the original inline-only completion behavior');
 const {posts,leads}=await page.evaluate(()=>({posts:window.__qaPosts,leads:window.__qaLeads}));
 assert.equal(posts.length,2);assert.deepEqual(posts[0],posts[1]);
 const payload=posts[0].payload;
 assert.equal(payload.privacy_consent,true);assert.equal(payload.marketing_consent,false);
 assert.equal(payload.phone,'010-1234-5678');
 assert.equal(payload.address,'12345 QA TEST ADDRESS QA Detail');
 assert.equal(payload.utm_source,'');assert.equal(payload.utm_medium,'second');assert.equal(payload.utm_campaign,'');
 assert.equal(leads.length,r.id==='smart-factory-gyeongnam'?0:1);
 return {initial,selected,faqState,posts,leads};
}
async function lifecycle(state,r){
 const {page}=state;
 await page.evaluate(()=>{history.pushState({},'','/__native');return window.__qaApp.sync();});
 assert.equal(await page.locator('#'+r.rootId).count(),0);
 assert.equal(await page.locator('#'+r.pageId).isVisible(),true);
 assert.equal(await page.locator('body').evaluate(e=>[...e.classList].some(c=>c.startsWith('yc-smartfactory')&&c.endsWith('route-active'))),false);
 assert.equal(await page.locator('link[href="'+r.styleUrl+'"]').count(),0);
 assert.equal(await page.title(),'Original');
 assert.equal(await page.locator('meta[name=keywords]').getAttribute('content'),'Native keywords');
 assert.equal(await page.locator('html').evaluate(e=>[...e.classList].some(c=>c.startsWith('yc-smartfactory')&&c.endsWith('route-active'))),false);
 assert.equal(await page.locator('[data-yc-core-jsonld]').count(),0);
 await page.evaluate(r=>{document.getElementById(r.pageId).classList.remove('page-opened');history.pushState({},'',r.paths[0]);return window.__qaApp.sync();},r);
 assert.equal(await page.locator('#'+r.rootId).count(),0);
 await page.evaluate(r=>{document.getElementById(r.pageId).classList.add('page-opened');return window.__qaApp.sync();},r);
 assert.equal(await page.locator('#'+r.rootId).count(),1);
 assert.equal(await page.locator('link[href="'+r.styleUrl+'"]').count(),1);
 assert.equal(await page.title(),r.seo.title);
 assert.equal(await page.locator('meta[name=description]').count(),1);
 assert.equal(await page.locator('meta[name=description]').getAttribute('content'),r.seo.description);
 if(r.seo.keywords)assert.equal(await page.locator('meta[name=keywords]').getAttribute('content'),r.seo.keywords);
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
