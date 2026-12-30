const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'../runtime'),old=require('../runtime/manifest.phase8.json'),next=require('../runtime/manifest.phase9.json'),window={};
vm.runInNewContext(fs.readFileSync(path.join(root,'core.js'),'utf8'),{window});
const copy=x=>JSON.parse(JSON.stringify(x));
test('all existing routes, including METAUNIX, unchanged; only YC and ENCY added',()=>{
  assert.deepEqual(next.slice(0,old.length),old);
  assert.deepEqual(next.slice(-2).map(x=>x.id),['yc-mainpage','ency-archive']);
  assert.equal(new Set(next.map(r=>r.id)).size,next.length);
});
test('original URLSearchParams storage, including utm_id and nonempty-only replacement',()=>{
  const r=next.at(-1),store=new Map(),win={location:{search:''},URLSearchParams,sessionStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}};
  function read(search){win.location.search=search;return copy(window.YCSiteCore.captureUtm(win,r));}
  assert.deepEqual(read('?utm_source=first&utm_id=abc&utm_term=term&utm_content=content'),{utm_source:'first',utm_id:'abc',utm_term:'term',utm_content:'content'});
  assert.equal(store.get(r.utmKey),'utm_source=first&utm_term=term&utm_content=content&utm_id=abc');
  assert.deepEqual(read('?utm_source='),{utm_source:'first',utm_term:'term',utm_content:'content',utm_id:'abc'});
  assert.deepEqual(read('?utm_source=&utm_medium=second'),{utm_medium:'second'});
  assert.equal(store.get(r.utmKey),'utm_medium=second');
});
test('main root and archive aliases require exact active Page IDs',()=>{
  for(const r of next.slice(-2)){
    for(const alias of r.paths){
      const page={classList:{contains:()=>true}};
      const win={location:{hostname:r.hosts[0],pathname:alias},document:{getElementById:k=>k===r.pageId?page:null}};
      assert.equal(window.YCSiteCore.resolve(win,next).route.id,r.id);
      page.classList.contains=()=>false;assert.equal(window.YCSiteCore.resolve(win,next),null);
    }
  }
});
test('adapters register without global route polling',()=>{
  const w={};
  for(const r of next.slice(-2)){vm.runInNewContext(fs.readFileSync(path.join(root,r.adapterUrl),'utf8'),{window:w});assert.equal(w.YCSiteAdapters[r.id].lifecycleVersion,1);assert.equal(typeof w.YCSiteAdapters[r.id].mount,'function');}
});
