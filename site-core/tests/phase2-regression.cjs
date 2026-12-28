'use strict';

// Compare untouched originals at fixed commits with the branch's lifecycle adapters.
// All browser requests are intercepted: no traffic to a live Sixshop page or form.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { chromium } = require('playwright');
const { PNG } = require('pngjs');

const ROOT = path.resolve(__dirname, '../..');
const runtime = path.join(ROOT, 'site-core/runtime');
const legacy = process.env.YC_LEGACY_ROOT || path.join(ROOT, 'legacy');
const out = process.env.YC_REGRESSION_OUTPUT || path.join(ROOT, 'phase2-regression-results');
const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
const initial = Object.fromEntries(keys.map((key, i) => [key, ['phase2', 'qa', 'regression', 'original-v-adapter', 'pc-mobile'][i]]));
const fresh = {utm_source: 'new-source', utm_campaign: 'new-campaign'};
const baselines = {
  'yc-smartdash': {
    commit: '30b16160c71020b68dab6737389c2beb6cc27a9e',
    js: '450ad8446558c35f96a0cc3a57700e509e61a057',
    css: 'be13cf0ee15ef3a2651094d93e03f78f0fc34fbc',
    forms: 3
  },
  'ency-dental-technician': {
    commit: '5c4987f4b8bad920266cf49a871000097a026b64',
    js: '3a7faa25f877638c6dece4092b19475574242a20',
    css: '6db8e9f7dbe0b4b553405a3fad8418404e29d5da',
    forms: 0
  }
};
const devices = [
  {name: 'desktop', viewport: {width:1440,height:900}, isMobile:false, hasTouch:false},
  {name: 'mobile', viewport: {width:390,height:844}, isMobile:true, hasTouch:true}
];
const manifest = JSON.parse(fs.readFileSync(path.join(runtime, 'manifest.json')));
const routes = manifest.filter(r => baselines[r.id]);
assert.equal(routes.length, 2);
fs.mkdirSync(out, {recursive:true});
const blobSha = b => crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const digest = s => crypto.createHash('sha256').update(s).digest('hex');
const check = (condition, label) => assert.ok(condition, label);
const initialQuery = '?' + new URLSearchParams(initial);
const baseHTML = r => `<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Native page</title><meta name="description" content="Native description">
<style>html,body{margin:0} body{font-family:Arial,sans-serif}
#native-header,#native-footer{display:flex;align-items:center;padding:12px 16px;background:#eee;color:#222}
#native-header{height:40px} #native-footer{height:36px}
#native-button{background:#e8e8e8;color:#222;border:1px solid #444;padding:6px}
</style></head><body><header id="native-header">Native header <button id="native-button">Native menu</button></header>
<div class="page-opened" id="${r.pageId}" style="display:flex">Native content</div><footer id="native-footer">Native footer</footer></body></html>`;

const loc = (page,r,selector) => page.locator('#'+r.rootId).locator(selector);
async function waitMount(page,r) {
  await page.locator('#'+r.rootId).waitFor({state:'visible'});
  await loc(page,r,'h1').waitFor({state:'visible'});
  await page.waitForFunction(id => getComputedStyle(document.getElementById(id)).display==='none',r.pageId);
  assert.equal(await page.locator('#'+r.rootId).count(),1);
}
async function ready(page,r) {
  await page.evaluate(async id=>{
    const host=document.getElementById(id),root=host.shadowRoot||host;
    await document.fonts.ready;
    const imgs=[...root.querySelectorAll('img')];
    for(const img of imgs)img.loading='eager';
    await Promise.all(imgs.map(img=>img.decode()));
    // Wait for layout, ResizeObserver, and image load handlers.
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  },r.rootId);
  await page.waitForFunction(id=>{
    const el=document.getElementById(id),root=el.shadowRoot||el;
    return [...root.querySelectorAll('img')].every(img=>img.complete&&img.naturalWidth>0);
  },r.rootId);
}

async function nativeState(page) {
  return page.evaluate(()=>{
    const style=id=>{const e=document.getElementById(id),s=getComputedStyle(e);return {
      display:s.display,color:s.color,background:s.backgroundColor,height:e.getBoundingClientRect().height,
      font:s.fontFamily,border:s.borderTopColor
    }};
    return {header:style('native-header'),footer:style('native-footer'),button:style('native-button')};
  });
}
async function openVersion(browser,r,device,kind,query=initialQuery,pathname=r.paths[0],active=true) {
  const context=await browser.newContext({viewport:device.viewport,isMobile:device.isMobile,
    hasTouch:device.hasTouch,deviceScaleFactor:1,reducedMotion:'reduce',locale:'ko-KR',
    serviceWorkers:'block'});
  const page=await context.newPage();
  page.setDefaultTimeout(10000);
  const errors=[],unexpected=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  const css=fs.readFileSync(path.join(legacy,r.id,r.css)), js=fs.readFileSync(path.join(legacy,r.id,r.js));
  assert.equal(blobSha(js),baselines[r.id].js,'pinned original JS blob');
  assert.equal(blobSha(css),baselines[r.id].css,'pinned original CSS blob');
  const origin='https://'+r.hosts[0],scriptURL=new URL(r.js,r.styleUrl).href;
  await context.route('**/*',async req=>{
    const request=req.request(),u=new URL(request.url()),clean=u.origin+u.pathname;
    if(request.isNavigationRequest()&&u.origin===origin&&request.frame()===page.mainFrame()) {
      return req.fulfill({contentType:'text/html; charset=utf-8',body:active?baseHTML(r):baseHTML(r).replace('class="page-opened"','class=""')});
    }
    if(clean===r.styleUrl){requests.push('css');return req.fulfill({contentType:'text/css; charset=utf-8',body:css});}
    if(clean===scriptURL){requests.push('legacy-js');return req.fulfill({contentType:'application/javascript; charset=utf-8',body:js});}
    // Form clicks never reach a real destination; fixture is returned even for popups.
    if(u.hostname==='wkf.ms'||u.hostname==='forms.monday.com') {
      requests.push('mock-form:'+request.url());
      return req.fulfill({contentType:'text/html',body:'<!doctype html><title>Mock form (no submission)</title>'});
    }
    // No external resource dependency is allowed in the isolated comparison.
    unexpected.push(request.url());
    return req.abort();
  });
  await page.goto(origin+pathname+query);
  const native=await nativeState(page);
  if(kind==='legacy') {
    await page.addStyleTag({url:r.styleUrl}).catch(async e=>{throw new Error('Legacy CSS: '+e.message)});
    await page.addScriptTag({url:scriptURL});
  } else {
    await page.addScriptTag({path:path.join(runtime,'core.js')});
    await page.addScriptTag({path:path.join(runtime,'adapters',r.id+'.js')});
    await page.evaluate(async route=>{
      window.qaApp=window.YCSiteCore.install({manifest:[route],loadAdapter:async()=>window.YCSiteAdapters[route.id]});
      await window.qaApp.ready();
    },r);
  }
  return {context,page,errors,unexpected,requests,native,kind};
}

async function structure(page,r) {
  const data=await page.evaluate(id=>{
    const host=document.getElementById(id),root=host.shadowRoot||host;
    const rect=e=>{const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height]};
    const css=e=>{const s=getComputedStyle(e);return [s.display,s.color,s.backgroundColor,s.fontFamily,s.fontSize,s.fontWeight,s.lineHeight]};
    const sections=[...root.querySelectorAll('section')].map(e=>({id:e.id,box:rect(e),style:css(e),heading:e.querySelector('h1,h2')?.textContent||''}));
    const links=[...root.querySelectorAll('a[href]')].map(e=>({text:e.textContent.trim(),href:e.getAttribute('href'),target:e.getAttribute('target'),rel:e.getAttribute('rel')}));
    const imgs=[...root.querySelectorAll('img')].map(e=>({alt:e.alt,src:e.getAttribute('src'),natural:[e.naturalWidth,e.naturalHeight]}));
    return {shadow:!!host.shadowRoot,root:rect(host),screen:[document.documentElement.clientWidth,document.documentElement.scrollWidth,document.documentElement.scrollHeight],
      sections,links,imgs,headline:[...root.querySelectorAll('h1,h2,h3')].map(e=>e.textContent.trim()),
      text:[...(root.querySelectorAll('p,li,summary,button,th,td'))].map(e=>e.textContent.trim())};
  },r.rootId);
  data.imgs=data.imgs.map(({src,...image})=>({...image,sourceSha256:digest(src)}));
  return data;
}
async function formLinks(page,r,utm) {
  const links=await loc(page,r,'a[href]').evaluateAll(els=>els.map(e=>e.getAttribute('href')));
  const form=links.filter(h=>/^https:\/\/(?:wkf\.ms|forms\.monday\.com)\//.test(h));
  assert.equal(form.length,baselines[r.id].forms,'actual legacy form CTA count');
  for(const raw of form) {
    const u=new URL(raw);
    assert.equal(u.origin+u.pathname,'https://wkf.ms/4sNmwhF');
    assert.deepEqual(Object.fromEntries(u.searchParams),utm);
    for(const key of keys)assert.ok(u.searchParams.getAll(key).length<=1);
  }
  const saved=await page.evaluate(key=>JSON.parse(sessionStorage.getItem(key)||'{}'),r.utmKey);
  assert.deepEqual(saved,utm,'sessionStorage UTM');
  return form;
}
async function faq(page,r) {
  const details=loc(page,r,'details');
  const count=await details.count();
  check(count>0,'FAQ/details exist');
  const target=details.nth(count>1?1:0);
  const before=await target.evaluate(e=>e.open);
  await target.locator('summary').click();
  assert.equal(await target.evaluate(e=>e.open),!before);
  return details.evaluateAll(els=>els.map(e=>e.open));
}
async function carousel(page,r) {
  const tabs=loc(page,r,'.sl-tab');
  assert.equal(await tabs.count(),4);
  async function active(index){
    await page.waitForFunction(({id,index})=>{
      const root=document.getElementById(id),v=root.querySelector('#slv'),tabs=[...root.querySelectorAll('.sl-tab')];
      return tabs[index].classList.contains('on')&&Math.abs(v.scrollLeft-index*v.clientWidth)<=2;
    },{id:r.rootId,index});
  }
  for(const i of [1,2,3,0]){await tabs.nth(i).click();await active(i);}
  await loc(page,r,'.sl-next').click();await active(1);
  await loc(page,r,'.sl-prev').click();await active(0);
  await tabs.nth(2).click();await active(2);
  return {active:2,faq:await faq(page,r)};
}
async function dental(page,r) {
  async function tabState(index) {
    const tabs=loc(page,r,'[role=tab]'),tab=tabs.nth(index);
    assert.equal(await tab.getAttribute('aria-selected'),'true');
    assert.equal(await tab.getAttribute('tabindex'),'0');
    assert.equal(await loc(page,r,'#application').getAttribute('aria-labelledby'),await tab.getAttribute('id'));
    const mode=await tab.getAttribute('data-case');
    assert.equal(await loc(page,r,'#visual').getAttribute('data-mode'),mode);
    return {mode,title:await loc(page,r,'#case-title').textContent(),description:await loc(page,r,'#case-desc').textContent(),list:await loc(page,r,'#case-list li').allTextContents(),note:await loc(page,r,'#case-note').textContent()};
  }
  const tabs=loc(page,r,'[role=tab]');assert.equal(await tabs.count(),3);
  const states=[];
  for(const i of [0,1,2]){await tabs.nth(i).click();states.push(await tabState(i));}
  assert.equal(new Set(states.map(s=>s.title)).size,3);
  await tabs.nth(2).press('Home');await tabState(0);
  await tabs.nth(0).press('ArrowRight');await tabState(1);
  await tabs.nth(1).press('ArrowLeft');await tabState(0);
  await tabs.nth(0).press('End');await tabState(2);
  const toggle=loc(page,r,'#view-toggle'), visual=loc(page,r,'#visual');
  await toggle.click();assert.equal(await visual.getAttribute('data-view'),'diagram');assert.equal(await toggle.getAttribute('aria-pressed'),'true');
  await toggle.click();assert.equal(await visual.getAttribute('data-view'),'render');assert.equal(await toggle.getAttribute('aria-pressed'),'false');
  await toggle.click();assert.equal(await visual.getAttribute('data-view'),'diagram');
  for(const id of ['manufacturers','suppliers','contact']){
    await loc(page,r,'a[href="#'+id+'"]').first().click();
    await page.waitForFunction(({rootId,id})=>{
      const el=document.getElementById(rootId).shadowRoot.getElementById(id),b=el.getBoundingClientRect();
      return b.top<innerHeight&&b.bottom>0;
    },{rootId:r.rootId,id});
    assert.equal(new URL(page.url()).hash,'','internal scroll, not route mutation');
  }
  assert.equal(await loc(page,r,'a[href^="tel:"]').getAttribute('href'),'tel:+821091819077');
  return {states,mode:'machine',view:'diagram',faq:await faq(page,r)};
}

async function screenshot(page,filename) {
  await page.mouse.move(0,0);
  await page.evaluate(()=>{const active=document.activeElement;if(active?.shadowRoot?.activeElement)active.shadowRoot.activeElement.blur();else active?.blur();window.scrollTo({top:0,behavior:'instant'});});
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  return page.screenshot({path:filename,fullPage:true,animations:'disabled',caret:'hide',scale:'css'});
}
function comparePixels(oldShot,newShot,diffPath) {
  const a=PNG.sync.read(oldShot),b=PNG.sync.read(newShot);
  assert.deepEqual([a.width,a.height],[b.width,b.height],'full-page screenshot dimensions');
  let different=0;
  const d=new PNG({width:a.width,height:a.height});
  for(let i=0;i<a.data.length;i+=4){
    if(a.data[i]!==b.data[i]||a.data[i+1]!==b.data[i+1]||a.data[i+2]!==b.data[i+2]||a.data[i+3]!==b.data[i+3]){
      different++;d.data[i]=255;d.data[i+3]=255;
    } else {d.data[i]=a.data[i]>>2;d.data[i+1]=a.data[i+1]>>2;d.data[i+2]=a.data[i+2]>>2;d.data[i+3]=255;}
  }
  if(different)fs.writeFileSync(diffPath,PNG.sync.write(d));
  return {width:a.width,height:a.height,differentPixels:different,ratio:different/(a.width*a.height)};
}
async function move(page,pathname,search='') {
  await page.evaluate(({pathname,search})=>history.pushState({},'',pathname+search),{pathname,search});
}
async function lifecycle(run,r) {
  const {page,kind}=run;
  // Both versions must restore the real prior inline display on SPA leave.
  await move(page,'/__native');
  await page.locator('#'+r.rootId).waitFor({state:'detached'});
  assert.equal(await page.locator('#'+r.pageId).evaluate(e=>e.style.display),'flex');
  assert.deepEqual(await nativeState(page),run.native);
  if(kind==='adapter'){
    assert.equal(await page.title(),'Native page');
    assert.equal(await page.locator('meta[name="description"]').getAttribute('content'),'Native description');
    assert.equal(await page.locator('link[href="'+r.styleUrl+'"]').count(),0);
  }
  await move(page,r.paths[0]);
  await waitMount(page,r);
  await formLinks(page,r,initial);
  await move(page,r.paths[0],'?'+new URLSearchParams(fresh));
  if(kind==='adapter'||r.id==='yc-smartdash'){
    // Wait until the form link has refreshed even without a reload.
    await page.waitForFunction(({id,key,expected,forms})=>{
      const host=document.getElementById(id),root=host.shadowRoot||host;
      const val=JSON.parse(sessionStorage.getItem(key)||'{}');
      return JSON.stringify(val)===JSON.stringify(expected)&&(!forms||[...root.querySelectorAll('a[href*="wkf.ms"]')].every(x=>new URL(x.href).searchParams.get('utm_source')===expected.utm_source));
    },{id:r.rootId,key:r.utmKey,expected:fresh,forms:baselines[r.id].forms});
  }else{
    await page.waitForFunction(({key,expected})=>JSON.stringify(JSON.parse(sessionStorage.getItem(key)||'{}'))===JSON.stringify(expected),{key:r.utmKey,expected:fresh});
  }
  await formLinks(page,r,fresh);
  await move(page,r.paths[0]);
  await formLinks(page,r,fresh);
  // Verify a real CTA click navigates only to the mocked form with latest UTM.
  if(baselines[r.id].forms){
    const popupPromise=page.waitForEvent('popup');
    await loc(page,r,'a[data-smart-dash-monday]').first().click();
    const popup=await popupPromise;await popup.waitForLoadState('domcontentloaded');
    assert.deepEqual(Object.fromEntries(new URL(popup.url()).searchParams),fresh);
    await popup.close();
  }
  if(kind==='adapter'){
    assert.equal(await page.title(),r.seo.title);
    const info=await page.evaluate(()=>window.qaApp.inspect());assert.deepEqual(info.errors,[]);
    // Correct URL with inactive/missing page ID must not render.
    await page.locator('#'+r.pageId).evaluate(e=>e.classList.remove('page-opened'));
    await page.locator('#'+r.rootId).waitFor({state:'detached'});
    await page.locator('#'+r.pageId).evaluate(e=>e.classList.add('page-opened'));
    await waitMount(page,r);
    await page.locator('#'+r.pageId).evaluate(e=>e.id='wrong-page-id');
    await page.locator('#'+r.rootId).waitFor({state:'detached'});
    await page.locator('#wrong-page-id').evaluate((e,id)=>e.id=id,r.pageId);
    await waitMount(page,r);
    await page.evaluate(()=>window.qaApp.destroy());
    await page.locator('#'+r.rootId).waitFor({state:'detached'});
    assert.equal(await page.locator('#'+r.pageId).evaluate(e=>e.style.display),'flex');
    assert.deepEqual(await nativeState(page),run.native);
  }
  return {leaveRestore:true,reentry:true,utmLatest:true,utmRetained:true,formClick:!!baselines[r.id].forms,activeAndPageIdLock:kind==='adapter'?'passed':'not required for original'};
}

async function compare(browser,r,device) {
  const dir=path.join(out,r.id+'-'+device.name);fs.mkdirSync(dir,{recursive:true});
  const runs={};const row={id:r.id,device:device.name,viewport:device.viewport,baseline:baselines[r.id].commit,checks:{},visual:{}};
  try{
    for(const kind of ['legacy','adapter']){
      const run=runs[kind]=await openVersion(browser,r,device,kind);
      await waitMount(run.page,r);await ready(run.page,r);
      assert.deepEqual(await nativeState(run.page),run.native,'native header/footer/button styles unchanged');
      await formLinks(run.page,r,initial);
      run.structure=await structure(run.page,r);
      assert.equal(run.structure.screen[0],device.viewport.width,'viewport CSS width');
      row.checks[kind+'HorizontalOverflowPx']=run.structure.screen[1]-run.structure.screen[0];
      run.initialShot=await screenshot(run.page,path.join(dir,kind+'-initial.png'));
      run.interactions=await (r.id==='yc-smartdash'?carousel:dental)(run.page,r);
      await ready(run.page,r);
      run.afterShot=await screenshot(run.page,path.join(dir,kind+'-interactive.png'));
    }
    for(const key of ['initial','after']){
      row.visual[key]=comparePixels(runs.legacy[key+'Shot'],runs.adapter[key+'Shot'],path.join(dir,key+'-diff.png'));
    }
    assert.deepEqual(runs.adapter.structure,runs.legacy.structure,'same rendered content, links, media, sections, geometry and computed style');
    row.checks.structure=true;
    assert.ok(row.checks.adapterHorizontalOverflowPx<=row.checks.legacyHorizontalOverflowPx,'no new horizontal overflow');
    assert.deepEqual(runs.adapter.interactions,runs.legacy.interactions,'same interactive state');
    row.checks.interactions=true;
    for(const [name,result] of Object.entries(row.visual))assert.equal(result.differentPixels,0,name+' full-page pixel mismatch');
    for(const [kind,run] of Object.entries(runs)){
      row.checks[kind+'Lifecycle']=await lifecycle(run,r);
      assert.deepEqual(run.errors,[],kind+' browser errors');
      assert.deepEqual(run.unexpected,[],kind+' unexpected external requests');
      check(run.requests.includes('css'),kind+' loaded real CSS');
    }
    // A completely fresh session with no UTM must never invent query values.
    for(const kind of ['legacy','adapter']){
      const run=await openVersion(browser,r,device,kind,'');
      try{await waitMount(run.page,r);await formLinks(run.page,r,{});assert.deepEqual(run.errors,[]);assert.deepEqual(run.unexpected,[]);}
      finally{await run.context.close();}
    }
    row.checks.noUtm=true;
    row.status='passed';
  }catch(error){
    row.status='failed';row.error=String(error.stack||error);
    for(const [kind,run] of Object.entries(runs)){
      row[kind+'Errors']=run.errors;row[kind+'Unexpected']=run.unexpected;
      if(run.structure)fs.writeFileSync(path.join(dir,kind+'-structure.json'),JSON.stringify(run.structure,null,2));
    }
  }finally{await Promise.all(Object.values(runs).map(run=>run.context.close()));}
  console.log(JSON.stringify(row));return row;
}
(async()=>{
  const options={headless:true};
  if(process.env.YC_CHROMIUM_EXECUTABLE)options.executablePath=process.env.YC_CHROMIUM_EXECUTABLE;
  const browser=await chromium.launch(options);const comparisons=[];
  try{for(const r of routes)for(const device of devices)comparisons.push(await compare(browser,r,device));}
  finally{await browser.close();}
  const report={scope:'Isolated Sixshop fixture; commit-pinned actual JS/CSS and embedded image assets, deterministic reduced motion, no live network or submission; Chromium mobile emulation, not a real device.',passed:comparisons.filter(x=>x.status==='passed').length,failed:comparisons.filter(x=>x.status==='failed').length,comparisons};
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
  console.log('PHASE2_REGRESSION_RESULT '+JSON.stringify({passed:report.passed,failed:report.failed}));
  if(report.failed)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
