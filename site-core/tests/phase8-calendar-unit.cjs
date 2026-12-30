const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const p=path.join(__dirname,'../runtime');
const prev=require('../runtime/manifest.phase7.json'),next=require('../runtime/manifest.phase8.json');
const core=fs.readFileSync(path.join(p,'core.js'),'utf8'),window={};vm.runInNewContext(core,{window});
const clone=x=>JSON.parse(JSON.stringify(x));
function utm(r,queries){
  const store=new Map(),win={location:{search:''},URLSearchParams,sessionStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}};
  return queries.map(search=>{win.location.search=search;return clone(window.YCSiteCore.captureUtm(win,r));});
}
test('previous phase routes remain byte-equivalent as parsed data',()=>{
  assert.deepEqual(next.slice(0,prev.length),prev);
  assert.equal(next.length,prev.length+2);
  assert.equal(new Set(next.map(x=>x.id)).size,next.length);
});
test('exact legacy UTM replacement and partial merge contracts',()=>{
  const [yc,ency]=next.slice(-2);const urls=['?utm_source=qa&utm_campaign=calendar','?utm_source=&utm_medium=second',''];
  assert.deepEqual(utm(yc,urls),[{utm_source:'qa',utm_campaign:'calendar'},{utm_source:'',utm_medium:'second'},{utm_source:'',utm_medium:'second'}]);
  assert.deepEqual(utm(ency,urls),[{utm_source:'qa',utm_campaign:'calendar'},{utm_source:'',utm_campaign:'calendar',utm_medium:'second'},{utm_source:'',utm_campaign:'calendar',utm_medium:'second'}]);
});
test('only the two original pathname/page ID pairs mount',()=>{
  for(const r of next.slice(-2)){
    const page={classList:{contains:c=>c==='page-opened'}};
    const win={location:{hostname:r.hosts[0],pathname:r.paths[0]},document:{getElementById:id=>id===r.pageId?page:null}};
    assert.equal(window.YCSiteCore.resolve(win,next).route.id,r.id);
    page.classList.contains=()=>false;assert.equal(window.YCSiteCore.resolve(win,next),null);
    page.classList.contains=()=>true;win.location.pathname='/__outside';assert.equal(window.YCSiteCore.resolve(win,next),null);
  }
});
test('calendar adapters register without starting globally; source abort and cleanup preserved',()=>{
  const w={};
  for(const r of next.slice(-2)){
    const src=fs.readFileSync(path.join(p,r.adapterUrl),'utf8');
    vm.runInNewContext(src,{window:w});assert.equal(w.YCSiteAdapters[r.id].lifecycleVersion,1);
    assert.equal(typeof w.YCSiteAdapters[r.id].mount,'function');assert.ok(src.includes('signal:ctx.signal'));
    assert.ok(src.includes('ctx.root(true)'));assert.ok(src.includes('ctx.scope.hide(ctx.page)'));
    assert.ok(!src.includes('setInterval(check,400)'));
  }
});
