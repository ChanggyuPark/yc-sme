const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {JSDOM,VirtualConsole}=require('jsdom');
const B=path.resolve(__dirname,'..'),manifest=JSON.parse(fs.readFileSync(path.join(B,'runtime/manifest.json'),'utf8'));
const enabled=manifest.filter(r=>r.pilotEnabled),passed=[],failed=[];
const read=p=>fs.readFileSync(path.join(B,p),'utf8');
async function test(name,fn){try{await fn();passed.push(name);}catch(e){failed.push({name,error:e.stack});console.log('FAIL',name,e.message);}}
function fixture(r,search='',autoStyles=true){
 const errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
 const dom=new JSDOM('<!doctype html><html><head><title>Native</title></head><body><header>Header</header><div id="'+r.pageId+'" class="page-opened" style="display:flex!important">Native page</div><footer>Footer</footer></body></html>',{url:'https://'+r.hosts[0]+r.paths[0]+search,runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:vc});
 const w=dom.window,timers=new Map(),timeouts=new Map(),observers=new Set();let id=0;
 w.setInterval=fn=>{timers.set(++id,fn);return id;};w.clearInterval=n=>timers.delete(n);w.setTimeout=fn=>{timeouts.set(++id,fn);return id;};w.clearTimeout=n=>timeouts.delete(n);
 class Observer{constructor(fn){this.fn=fn;}observe(){observers.add(this);}unobserve(){}disconnect(){observers.delete(this);}}
 w.IntersectionObserver=w.MutationObserver=Observer;w.matchMedia=()=>({matches:false});
 const headAppend=w.document.head.append.bind(w.document.head);w.document.head.append=(...nodes)=>{headAppend(...nodes);for(const n of nodes)if(autoStyles&&n.tagName==='LINK'&&n.rel==='stylesheet')Promise.resolve().then(()=>n.onload?.());};
 return {dom,w,timers,timeouts,observers,errors,close:()=>dom.window.close(),go:p=>w.history.pushState({},'',p)};
}
async function pilot(f,r){f.w.eval(read('runtime/core.js'));f.w.eval(read('runtime/adapters/'+r.id+'.js'));const app=f.w.YCSiteCore.install({window:f.w,manifest,loadAdapter:r=>f.w.YCSiteAdapters[r.id]});await app.ready();assert.equal(app.inspect().errors.length,0);return app;}
function compact(root){return root.innerHTML;}
(async()=>{
 for(const r of enabled){
  await test(r.id+': existing rendered markup and asset destinations preserved',async()=>{
   const a=fixture(r),b=fixture(r);a.w.eval(JSON.parse(read('evidence/'+r.id+'.json')).content);a.w.document.dispatchEvent(new a.w.Event('DOMContentLoaded'));await Promise.resolve();
   const app=await pilot(b,r),old=a.w.document.getElementById(r.rootId),next=b.w.document.getElementById(r.rootId);
   assert.ok(old);assert.ok(next);assert.equal(compact(next),compact(old));
   assert.equal(a.w.getComputedStyle(a.w.document.querySelector('header')).display,b.w.getComputedStyle(b.w.document.querySelector('header')).display);
   app.destroy();a.close();b.close();
  });
  await test(r.id+': repeated entry/exit removes page resources and restores native display',async()=>{
   const f=fixture(r),app=await pilot(f,r);
   for(let i=0;i<4;i++){
    assert.equal(f.w.document.querySelectorAll('#'+r.rootId).length,1);
    f.go('/__native');await app.sync();assert.equal(f.w.document.getElementById(r.rootId),null);assert.equal(f.observers.size,0);assert.equal(f.timers.size,1);
    assert.equal(f.w.document.getElementById(r.pageId).style.cssText,'display: flex !important;');assert.equal(f.w.document.querySelectorAll('link[rel="stylesheet"]').length,0);
    f.go(r.paths[0]);await app.sync();
   }
   app.destroy();assert.equal(f.timers.size,0);assert.equal(f.timeouts.size,0);assert.equal(f.observers.size,0);assert.deepEqual(f.errors,[]);f.close();
  });
  await test(r.id+': first click after query change uses latest attribution before polling',async()=>{
   const f=fixture(r,'?utm_source=old&utm_medium=paid&utm_campaign=old'),app=await pilot(f,r);
   f.go(r.paths[0]+'?utm_source=new&utm_campaign=new');
   const a=f.w.document.querySelector('#'+r.rootId+' a[href*="'+(r.id==='yc-sme'?'forms.monday.com':'wkf.ms')+'"]');assert.ok(a);
   a.addEventListener('click',e=>e.preventDefault());a.dispatchEvent(new f.w.MouseEvent('click',{bubbles:true,cancelable:true}));
   const u=new f.w.URL(a.href);assert.equal(u.searchParams.get('utm_source'),'new');assert.equal(u.searchParams.get('utm_campaign'),'new');assert.equal(u.searchParams.has('utm_medium'),false);
   app.destroy();f.close();
  });
 }
 const meta=enabled.find(r=>r.id==='metaunix_connected-fab');
 await test('Connected Fab: keyboard tabs and panel state preserved',async()=>{
  const f=fixture(meta),app=await pilot(f,meta),tabs=[...f.w.document.querySelectorAll('[data-path]')];assert.ok(tabs.length>1);
  tabs[0].dispatchEvent(new f.w.KeyboardEvent('keydown',{key:'End',bubbles:true,cancelable:true}));assert.equal(tabs.at(-1).getAttribute('aria-selected'),'true');assert.equal(f.w.document.activeElement,tabs.at(-1));
  tabs[0].click();assert.equal(tabs[0].getAttribute('aria-selected'),'true');assert.equal(f.w.document.getElementById('path-'+tabs[0].dataset.path).hidden,false);app.destroy();f.close();
 });
 const ency=enabled.find(r=>r.id==='fusion-claude-ency');
 await test('ENCY: original videos, guide and consultation URLs remain distinct',async()=>{
  const f=fixture(ency,'?utm_source=meta'),app=await pilot(f,ency);
  assert.equal(f.w.document.querySelectorAll('iframe[src^="https://www.youtube-nocookie.com/embed/"]').length,2);
  assert.equal(new f.w.URL(f.w.document.querySelector('a.js-guide').href).pathname,'/4eG6Ozw');assert.equal(new f.w.URL(f.w.document.querySelector('a.js-consult').href).pathname,'/3TRljbJ');
  app.destroy();f.close();
 });
 async function bootFixture({legacy=false,failAsset=false,badManifest=false}={}){
  const r=enabled[0],f=fixture(r),downloads=[];f.w.fetch=async()=>({ok:true,json:async()=>badManifest?{}:manifest});
  if(legacy){const s=f.w.document.createElement('script');s.src='https://changgyupark.github.io/'+r.id+'/'+r.js+'?old=1';f.w.document.head.append(s);}
  const append=f.w.document.head.append.bind(f.w.document.head);
  f.w.document.head.append=(...nodes)=>{for(const n of nodes)if(n.tagName==='SCRIPT'&&n.src){downloads.push(n.src);Promise.resolve().then(()=>{if(failAsset){n.onerror?.();return;}const relative=new URL(n.src).pathname.split('/runtime/')[1];f.w.eval(read('runtime/'+relative));n.onload?.();});}return append(...nodes);};
  f.w.eval(read('runtime/bootstrap.js'));return {...f,downloads,r};
 }
 await test('Bootstrap: explicit start loads core and matching adapter only',async()=>{
  const f=await bootFixture();assert.equal(f.downloads.length,0);const p=f.w.YCSitePilot.start({baseUrl:'https://changgyupark.github.io/yc-sme/site-core/runtime/bootstrap.js'}),app=await p;
  assert.equal(f.downloads.length,2);assert.ok(f.downloads.some(x=>x.endsWith('/adapters/'+f.r.id+'.js')));assert.equal(f.w.document.querySelectorAll('#'+f.r.rootId).length,1);const second=await f.w.YCSitePilot.start({baseUrl:'https://irrelevant.invalid/'});assert.equal(second,app);app.destroy();f.close();
 });
 await test('Bootstrap: native route downloads no page adapter; SPA entry then loads one',async()=>{
  const f=await bootFixture();f.go('/__native');const app=await f.w.YCSitePilot.start({baseUrl:'https://changgyupark.github.io/yc-sme/site-core/runtime/bootstrap.js'});assert.equal(f.downloads.length,1);
  f.go(f.r.paths[0]);await app.sync();assert.equal(f.downloads.length,2);app.destroy();f.close();
 });
 await test('Bootstrap: legacy HEAD tag blocks activation without changing native page',async()=>{
  const f=await bootFixture({legacy:true});await assert.rejects(f.w.YCSitePilot.start({baseUrl:'https://changgyupark.github.io/yc-sme/site-core/runtime/bootstrap.js'}),/Remove legacy HEAD/);assert.equal(f.downloads.length,0);assert.equal(f.w.document.getElementById(f.r.pageId).style.display,'flex');assert.equal(f.w.__YC_SITE_PILOT_BOOT__,undefined);f.close();
 });
 await test('Bootstrap: failed download rejects and permits a new boot attempt',async()=>{
  const f=await bootFixture({failAsset:true});await assert.rejects(f.w.YCSitePilot.start({baseUrl:'https://changgyupark.github.io/yc-sme/site-core/runtime/bootstrap.js'}),/Asset load failed/);assert.equal(f.w.__YC_SITE_PILOT_BOOT__,undefined);assert.equal(f.timeouts.size,0);assert.equal(f.w.document.querySelectorAll('script[src]').length,0);f.close();
 });
 await test('Bootstrap: invalid manifest fails before loading or hiding content',async()=>{
  const f=await bootFixture({badManifest:true});await assert.rejects(f.w.YCSitePilot.start({baseUrl:'https://changgyupark.github.io/yc-sme/site-core/runtime/bootstrap.js'}),/Invalid page manifest/);assert.equal(f.downloads.length,0);f.close();
 });
 async function pendingStyle(){const r=enabled[0],f=fixture(r,'',false);f.w.eval(read('runtime/core.js'));f.w.eval(read('runtime/adapters/'+r.id+'.js'));const app=f.w.YCSiteCore.install({window:f.w,manifest,loadAdapter:r=>f.w.YCSiteAdapters[r.id]});for(let i=0;i<8;i++)await Promise.resolve();const link=f.w.document.querySelector('link[rel="stylesheet"]');assert.ok(link);return {...f,r,app,link};}
 await test('CSS delay: keep native content visible until stylesheet is ready',async()=>{
  const f=await pendingStyle();assert.equal(f.w.document.getElementById(f.r.rootId),null);assert.equal(f.w.document.getElementById(f.r.pageId).style.display,'flex');f.link.onload();await f.app.ready();assert.ok(f.w.document.getElementById(f.r.rootId));f.app.destroy();assert.equal(f.timeouts.size,0);f.close();
 });
 await test('CSS failure: no unstyled root or hidden native content remains',async()=>{
  const f=await pendingStyle();f.link.onerror();await f.app.ready();assert.equal(f.w.document.getElementById(f.r.rootId),null);assert.equal(f.w.document.getElementById(f.r.pageId).style.display,'flex');assert.equal(f.w.document.querySelectorAll('link[rel="stylesheet"]').length,0);assert.match(f.app.inspect().errors[0],/Stylesheet load failed/);f.app.destroy();assert.equal(f.timeouts.size,0);f.close();
 });
 await test('CSS timeout: bounded failure cleans stylesheet and route state',async()=>{
  const f=await pendingStyle();for(const fn of [...f.timeouts.values()])fn();await f.app.ready();assert.equal(f.w.document.getElementById(f.r.rootId),null);assert.match(f.app.inspect().errors[0],/Stylesheet load timeout/);assert.equal(f.timeouts.size,0);f.app.destroy();f.close();
 });
 await test('Leaving during CSS download aborts the old page without resurrection',async()=>{
  const f=await pendingStyle(),old=f.app.ready();f.go('/__native');await f.app.sync();await old;assert.equal(f.w.document.getElementById(f.r.rootId),null);assert.equal(f.w.document.querySelectorAll('link[rel="stylesheet"]').length,0);assert.equal(f.timeouts.size,0);assert.equal(f.app.inspect().errors.length,0);f.app.destroy();f.close();
 });
 const result={date:'2026-12-09',scope:'JSDOM: actual 3-page source comparison and shared bootstrap behavior',passed:passed.length,failed:failed.length,tests:passed,failures:failed};
 fs.writeFileSync(path.join(B,'evidence/pilot-test-results.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));if(failed.length)process.exitCode=1;
})();
