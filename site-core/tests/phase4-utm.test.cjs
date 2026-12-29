const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
const dir=path.join(__dirname,'../runtime');
const manifest=require('../runtime/manifest.phase4.json');
const scope={window:{},URLSearchParams,URL};
vm.runInNewContext(fs.readFileSync(path.join(dir,'core.js'),'utf8'),scope);
const {captureUtm,install}=scope.window.YCSiteCore;
const route=id=>manifest.find(x=>x.id===id);
const plain=v=>JSON.parse(JSON.stringify(v));
function windowFor(search='',host='www.encycadcam.co.kr'){
 const store=new Map();
 return {URLSearchParams,URL,location:{hostname:host,pathname:'/native',search},sessionStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))},document:{getElementById:()=>null},addEventListener(){},removeEventListener(){},setInterval(){return 1},clearInterval(){}};
}
const empty={utm_source:'',utm_medium:'',utm_campaign:'',utm_content:'',utm_term:''};
test('first touch preserves all five keys and trims values',()=>{
 const w=windowFor('?utm_source=%20first%20&utm_medium=cpc');
 const expected={...empty,utm_source:'first',utm_medium:'cpc'};
 assert.deepEqual(plain(captureUtm(w,route('partner_program'))),expected);
 w.location.search='?utm_source=second&utm_campaign=new';
 assert.deepEqual(plain(captureUtm(w,route('ency_equipment_partner'))),expected);
 w.location.search='';
 assert.deepEqual(plain(captureUtm(w,route('partner_program'))),expected);
});
test('blank first visit does not lock first touch; existing empty fields stay empty',()=>{
 const w=windowFor('?utm_source=%20');
 assert.deepEqual(plain(captureUtm(w,route('partner_program'))),empty);
 assert.equal(w.sessionStorage.getItem('ency_partner_first_utm'),null);
 w.location.search='?utm_campaign=first';
 assert.deepEqual(plain(captureUtm(w,route('partner_program'))),{...empty,utm_campaign:'first'});
});
test('sitewide capture before landing, then across a partner route',()=>{
 const w=windowFor('?utm_source=home');
 const app=install({window:w,manifest,loadAdapter:()=>{throw new Error('unexpected mount')}});
 w.location.search='?utm_medium=other';app.sync();
 assert.deepEqual(plain(captureUtm(w,route('ency_equipment_partner'))),{...empty,utm_source:'home'});
 assert.equal(app.inspect().requests.length,0);
 app.destroy();
});
test('sitewide capture never crosses brand hosts',()=>{
 const w=windowFor('?utm_source=other','www.ycgroup.co.kr');
 const app=install({window:w,manifest,loadAdapter:()=>{}});
 assert.equal(w.sessionStorage.getItem('ency_partner_first_utm'),null);
 app.destroy();
});
test('agent keeps explicitly blank keys and replaces previous campaign',()=>{
 const w=windowFor('?utm_source=one&utm_medium=cpc');
 const r=route('ency_agent_partner');
 assert.deepEqual(plain(captureUtm(w,r)),{utm_source:'one',utm_medium:'cpc'});
 w.location.search='?utm_source=&utm_campaign=%20new%20';
 assert.deepEqual(plain(captureUtm(w,r)),{utm_source:'',utm_campaign:' new '});
 w.location.search='';
 assert.deepEqual(plain(captureUtm(w,r)),{utm_source:'',utm_campaign:' new '});
 assert.equal(w.sessionStorage.getItem('ency_partner_first_utm'),null);
});
test('existing normal latest-nonempty and lift blank clearing unchanged',()=>{
 const w=windowFor('?utm_source=one');
 const normal=route('yc-smartcarbon'),lift=route('yc-smartlift');
 for(const r of [normal,lift])assert.deepEqual(plain(captureUtm(w,r)),{utm_source:'one'});
 w.location.search='?utm_source=';
 assert.deepEqual(plain(captureUtm(w,normal)),{utm_source:'one'});
 assert.deepEqual(plain(captureUtm(w,lift)),{});
});
for(const id of ['partner_program','ency_equipment_partner','ency_agent_partner'])test(id+' original JS/CSS hashes and lifecycle registration',()=>{
 const r=route(id);
 for(const [name,expected] of [[r.js,r.sourceBlob],[r.css,r.sourceCssBlob]]){
  const data=fs.readFileSync(path.join(__dirname,'../../legacy',id,name));
  assert.equal(crypto.createHash('sha1').update('blob '+data.length+'\0').update(data).digest('hex'),expected);
 }
 const sandbox={window:{}};
 vm.runInNewContext(fs.readFileSync(path.join(dir,r.adapterUrl),'utf8'),sandbox);
 assert.equal(sandbox.window.YCSiteAdapters[id].lifecycleVersion,1);
 assert.equal(typeof sandbox.window.YCSiteAdapters[id].mount,'function');
});
