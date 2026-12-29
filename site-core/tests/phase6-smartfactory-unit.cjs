const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const runtime=path.join(__dirname,'../runtime'),manifest=require('../runtime/manifest.phase6.json'),prior=require('../runtime/manifest.phase5.json');
const ids=['yc-smartfactory','smart-factory-gyeongnam','smart-factory-jeonnam','yc-smartfactory-2027'],routes=ids.map(id=>manifest.find(r=>r.id===id));
const legacy=process.env.PHASE6_LEGACY_DIR||path.join(__dirname,'../../legacy');
const sandbox={window:{},URLSearchParams,URL};vm.runInNewContext(fs.readFileSync(path.join(runtime,'core.js'),'utf8'),sandbox);
const {captureUtm}=sandbox.window.YCSiteCore,plain=x=>JSON.parse(JSON.stringify(x));
test('Phase 6 keeps all 14 earlier records identical and adds 4 exact route locks',()=>{
 assert.deepEqual(manifest.slice(0,prior.length),prior);
 assert.deepEqual(manifest.slice(prior.length).map(r=>r.id),ids);
 for(const r of routes){assert.equal(r.requireActive,true);assert.equal(r.rootPlacement,'before');assert.equal(r.formLinkMode,'adapter');assert.equal(r.pilotEnabled,true);}
});
test('2027 original latest non-empty campaign policy preserves whitespace and ignores blank-only resets',()=>{
 const r=routes[3],map=new Map(),w={URLSearchParams,location:{search:'?utm_source=first&utm_campaign=launch'},sessionStorage:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}};
 assert.equal(r.utmKey,'yc-smartfactory-2027:utm:v1');
 assert.deepEqual(plain(captureUtm(w,r)),{utm_source:'first',utm_campaign:'launch'});
 w.location.search='?utm_source=&utm_medium=%20%20';assert.deepEqual(plain(captureUtm(w,r)),{utm_medium:'  '});
 w.location.search='?utm_source=';assert.deepEqual(plain(captureUtm(w,r)),{utm_medium:'  '});
 w.location.search='';assert.deepEqual(plain(captureUtm(w,r)),{utm_medium:'  '});
});
for(const r of routes)test(r.id+' pinned original JS/CSS and registration',()=>{
 for(const [name,sha] of [[r.js,r.sourceBlob],[r.css,r.sourceCssBlob]]){
  const b=fs.readFileSync(path.join(legacy,r.id,name));assert.equal(crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),sha);
 }
 const env={window:{}};vm.runInNewContext(fs.readFileSync(path.join(runtime,r.adapterUrl),'utf8'),env);
 assert.equal(env.window.YCSiteAdapters[r.id].lifecycleVersion,1);
 assert.equal(typeof env.window.YCSiteAdapters[r.id].mount,'function');
});
test('dated regional title, description and keywords are preserved from the original',()=>{
 for(const r of routes.slice(1,3)){
  const s=fs.readFileSync(path.join(legacy,r.id,r.js),'utf8');
  for(const k of ['title','description','keywords'])assert.ok(s.includes(k+": '"+r.seo[k]+"'"));
 }
});
