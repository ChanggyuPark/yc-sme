const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const runtime=path.join(__dirname,'../runtime'),manifest=require('../runtime/manifest.phase5.json'),prior=require('../runtime/manifest.phase4.json');
const env={window:{},URLSearchParams,URL};vm.runInNewContext(fs.readFileSync(path.join(runtime,'core.js'),'utf8'),env);
const {captureUtm}=env.window.YCSiteCore,plain=x=>JSON.parse(JSON.stringify(x)),ids=['yc-fusion','ency-Defense-Industry','fusion-claude-ency-edu'];
const route=id=>manifest.find(r=>r.id===id);
function fake(search=''){const map=new Map();return {URLSearchParams,location:{search},sessionStorage:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v))}};}
test('phase5 retains all phase4 entries and adds only 3 candidates',()=>{
 assert.deepEqual(manifest.slice(0,prior.length),prior);assert.deepEqual(manifest.slice(prior.length).map(r=>r.id),ids);
});
for(const id of ['yc-fusion','fusion-claude-ency-edu'])test(id+' legacy latest campaign resets on explicit blanks',()=>{
 const r=route(id),w=fake('?utm_source=first&utm_campaign=old');
 assert.deepEqual(plain(captureUtm(w,r)),{utm_source:'first',utm_campaign:'old'});
 w.location.search='?utm_source=&utm_medium=%20new%20';
 assert.deepEqual(plain(captureUtm(w,r)),{utm_medium:' new '});
 w.location.search='';assert.deepEqual(plain(captureUtm(w,r)),{utm_medium:' new '});
 w.location.search='?utm_source=';assert.deepEqual(plain(captureUtm(w,r)),{});
});
test('older phase policies unchanged',()=>{
 const w=fake('?utm_source=first');const normal=route('yc-smartcarbon'),lift=route('yc-smartlift'),first=route('partner_program'),agent=route('ency_agent_partner');
 for(const r of [normal,lift,first,agent])captureUtm(w,r);
 w.location.search='?utm_source=';
 assert.deepEqual(plain(captureUtm(w,normal)),{utm_source:'first'});
 assert.deepEqual(plain(captureUtm(w,lift)),{});
 assert.equal(captureUtm(w,first).utm_source,'first');
 assert.deepEqual(plain(captureUtm(w,agent)),{utm_source:''});
});
const legacy=process.env.PHASE5_LEGACY_DIR||path.join(__dirname,'../../legacy');
for(const id of ids)test(id+' pinned JS/CSS and lifecycle registration',()=>{
 const r=route(id);for(const [name,sha] of [[r.js,r.sourceBlob],[r.css,r.sourceCssBlob]]){const b=fs.readFileSync(path.join(legacy,id,name));assert.equal(crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),sha);}
 const sandbox={window:{}};vm.runInNewContext(fs.readFileSync(path.join(runtime,r.adapterUrl),'utf8'),sandbox);
 assert.equal(sandbox.window.YCSiteAdapters[id].lifecycleVersion,1);
 assert.equal(typeof sandbox.window.YCSiteAdapters[id].mount,'function');
});
