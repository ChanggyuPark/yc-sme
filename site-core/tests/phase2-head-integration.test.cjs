const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {JSDOM,VirtualConsole}=require('jsdom');
const {migrateCandidateHead,manifestName,tag}=require('../tools/phase2-head.cjs');
const candidate=require('../runtime/manifest.phase2.json'),base=require('../runtime/manifest.json');
const runtime=path.resolve(__dirname,'../runtime'),bootUrl='https://changgyupark.github.io/yc-sme/site-core/runtime/bootstrap.js';
const originalBoot='<script defer src="'+bootUrl+'" data-yc-enable="pilot"></script>';
const pair=r=>'<link rel="stylesheet" href="'+r.styleUrl+'?v=old">\n<script defer src="https://changgyupark.github.io/'+r.id+'/'+r.js+'?v=old"></script>';
const sites={yc:'www.ycgroup.co.kr',ency:'www.encycadcam.co.kr',metaunix:'www.metaunix.co.kr'};
const extra='<!-- keep exactly -->\n<script data-fixture="tracking">window.unrelatedTracker=1;</script>\n<style>.native{color:#135}</style>\n<meta name="google-site-verification" content="fixture-only">';
const passed=[];
async function test(name,fn){await fn();passed.push(name);console.log('PASS '+name);}
function routed(site){return candidate.filter(r=>r.hosts.includes(sites[site]));}
function inputFor(site){return extra+'\n'+routed(site).filter(r=>!base.find(b=>b.id===r.id).pilotEnabled).map(pair).join('\n')+'\n'+originalBoot+'\n<!-- trailing -->';}
async function bootFixture(site,head){
 const rs=routed(site),other=base.find(r=>r.hosts.includes(sites[site])&&!candidate.some(c=>c.id===r.id));
 const pages=[...rs,...(other?[other]:[])].map(r=>'<div id="'+r.pageId+'" style="display:flex!important">Native '+r.id+'</div>').join('');
 const vc=new VirtualConsole(),jsErrors=[];vc.on('jsdomError',e=>jsErrors.push(e.message));
 const d=new JSDOM('<!doctype html><html><head><title>Native</title>'+head+'</head><body><header>Native header</header>'+pages+'<footer>Native footer</footer></body></html>',{url:'https://'+sites[site]+'/__native',runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:vc});
 const w=d.window,downloads=[],fetches=[],observers=new Set(),timers=new Map();let id=0;
 w.setInterval=fn=>{timers.set(++id,fn);return id;};w.clearInterval=n=>timers.delete(n);
 class Observer{observe(){observers.add(this);}unobserve(){}disconnect(){observers.delete(this);}}
 w.IntersectionObserver=w.MutationObserver=w.ResizeObserver=Observer;
 w.matchMedia=()=>({matches:true,addEventListener(){},removeEventListener(){}});
 w.requestAnimationFrame=fn=>{fn(0);return 0;};w.cancelAnimationFrame=()=>{};
 w.fetch=async url=>{fetches.push(url);assert.equal(url,new URL(manifestName,bootUrl).href);return {ok:true,json:async()=>candidate};};
 const nodeAppend=w.Element.prototype.append,shadowAppend=w.ShadowRoot.prototype.append;
 function insert(original,ctx,nodes){original.apply(ctx,nodes);for(const n of nodes){
  if(n.tagName==='LINK'&&n.rel==='stylesheet')queueMicrotask(()=>n.onload?.());
  if(n.tagName==='SCRIPT'&&n.src){
   downloads.push(n.src);queueMicrotask(()=>{try{
    const prefix=new URL('.',bootUrl).href;assert.ok(n.src.startsWith(prefix));
    w.eval(fs.readFileSync(path.join(runtime,n.src.slice(prefix.length)),'utf8'));n.onload?.();
   }catch(e){n.onerror?.();jsErrors.push(e.message);}});
  }
 }}
 w.Element.prototype.append=function(...nodes){insert(nodeAppend,this,nodes);};
 w.ShadowRoot.prototype.append=function(...nodes){insert(shadowAppend,this,nodes);};
 // Execute only the trusted local loader; uploaded/fixture HEAD tags remain inert.
 const marker=w.document.querySelector('script[data-yc-manifest]');
 Object.defineProperty(w.document,'currentScript',{configurable:true,get:()=>marker});
 w.eval(fs.readFileSync(path.join(runtime,'bootstrap.js'),'utf8'));
 delete w.document.currentScript;
 if(!w.__YC_SITE_PILOT_BOOT__)w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
 const pending=w.__YC_SITE_PILOT_BOOT__?.ready;assert.ok(pending,'explicit candidate marker must start bootstrap');
 async function activate(r,active=true,query=''){
  for(const e of w.document.querySelectorAll('.page-opened'))e.classList.remove('page-opened');
  if(r&&active)w.document.getElementById(r.pageId).classList.add('page-opened');
  w.history.pushState({},'',r?r.paths[0]+query:'/__native');
  const app=await pending;await app.sync();return app;
 }
 return {w,dom:d,pending,downloads,fetches,jsErrors,observers,timers,activate,other,rs};
}
(async()=>{
 await test('candidate has 5 routes and unchanged default manifest has 3 enabled routes',()=>{
  assert.equal(candidate.length,5);assert.equal(base.filter(r=>r.pilotEnabled).length,3);
  for(const r of candidate){assert.ok(r.pilotEnabled);assert.ok(fs.existsSync(path.join(runtime,r.adapterUrl)));const old=base.find(x=>x.id===r.id);for(const k of ['paths','hosts','pageId','rootId','utmKey','styleUrl','commit'])assert.deepEqual(r[k],old[k]);}
 });
 for(const site of Object.keys(sites)){
  await test(site+': HEAD selective removal, preserved bytes, explicit selector, idempotence',()=>{
   const input=inputFor(site),result=migrateCandidateHead(input,site);
   const expected=input.replace(originalBoot,tag);let exact=expected;
   for(const r of routed(site).filter(r=>!base.find(b=>b.id===r.id).pilotEnabled)){const [css,js]=pair(r).split('\n');exact=exact.replace(css,'').replace(js,'');}
   assert.equal(result.head,exact);assert.ok(result.head.includes(extra));assert.equal(migrateCandidateHead(result.head,site).head,result.head);
  });
 }
 await test('partial pair and unexpected loader are rejected before any output',()=>{
  const r=routed('yc').find(r=>r.id==='yc-smartdash');
  assert.throws(()=>migrateCandidateHead(originalBoot+'\n'+pair(r).split('\n')[1],'yc'),/Incomplete JS\/CSS/);
  assert.throws(()=>migrateCandidateHead(inputFor('yc').replace('data-yc-enable="pilot"','data-yc-enable="other"'),'yc'),/Unexpected existing loader/);
  assert.throws(()=>migrateCandidateHead(originalBoot,'yc'),/Missing original JS\/CSS/);
 });
 for(const site of Object.keys(sites)){
  await test(site+': real bootstrap, per-host lazy loading, route lock, transition and cleanup',async()=>{
   const f=await bootFixture(site,migrateCandidateHead(inputFor(site),site).head);
   try{
    const app=await f.pending;assert.equal(f.fetches.length,1);assert.equal(f.downloads.length,1);assert.ok(f.downloads[0].endsWith('/core.js'));
    for(const r of f.rs){
     await f.activate(r,false);assert.equal(f.w.document.getElementById(r.rootId),null);
     assert.equal(f.downloads.filter(u=>u.endsWith('/'+r.adapterUrl)).length,0);
     await f.activate(r,true,'?utm_source='+r.id);
     assert.ok(f.w.document.getElementById(r.rootId),r.id+' root absent: '+JSON.stringify(app.inspect()));
     assert.equal(f.w.document.querySelectorAll('[data-yc-core-route]').length,1);
     assert.equal(JSON.parse(f.w.sessionStorage.getItem(r.utmKey)).utm_source,r.id);
     assert.equal(f.downloads.filter(u=>u.endsWith('/'+r.adapterUrl)).length,1);
     await f.activate(null);assert.equal(f.w.document.getElementById(r.rootId),null);
     assert.equal(f.w.document.getElementById(r.pageId).style.getPropertyValue('display'),'flex');
     await f.activate(r);assert.ok(f.w.document.getElementById(r.rootId));
     assert.equal(f.downloads.filter(u=>u.endsWith('/'+r.adapterUrl)).length,1);
     await f.activate(null);
    }
    if(f.rs.length===2){
     const [a,b]=f.rs;
     await f.activate(a);await f.activate(b);
     assert.equal(f.w.document.getElementById(a.rootId),null);
     assert.ok(f.w.document.getElementById(b.rootId));
     assert.equal(f.w.document.getElementById(a.pageId).style.getPropertyValue('display'),'flex');
     assert.equal(f.w.document.querySelectorAll('[data-yc-core-route]').length,1);
     await f.activate(null);
    }
    if(f.other){await f.activate(f.other);assert.equal(f.w.document.querySelectorAll('[data-yc-core-route]').length,0);}
    assert.equal(f.downloads.length,1+f.rs.length);assert.equal(app.inspect().errors.length,0);assert.deepEqual(f.jsErrors,[]);
    app.destroy();assert.equal(f.timers.size,0);assert.equal(f.observers.size,0);
   }finally{f.dom.window.close();}
  });
 }
 console.log(JSON.stringify({passed:passed.length,failed:0,scope:'HEAD text and actual bootstrap/adapters in JSDOM; no external requests or live deployment'}));
})().catch(e=>{console.error(e);process.exitCode=1;});
