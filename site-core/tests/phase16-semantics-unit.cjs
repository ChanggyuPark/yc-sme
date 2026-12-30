const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const runtime=fs.readFileSync(path.join(__dirname,'../runtime/semantics.phase16.js'),'utf8');
const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../runtime/manifest.phase15.json'),'utf8'));
function img(src,href,text='',alt){
 const attrs=new Map([['src',src]]);
 if(alt!==undefined)attrs.set('alt',alt);
 return {getAttribute:k=>attrs.get(k)??null,setAttribute:(k,v)=>attrs.set(k,v),hasAttribute:k=>attrs.has(k),removeAttribute:k=>attrs.delete(k),closest:()=>href?{getAttribute:()=>href,textContent:text}:null};
}
function setup(host,pathname,pageId){
 const map=new Map(),native=new Map();
 const page={classList:{contains:x=>x==='page-opened'},querySelector:()=>null,querySelectorAll:s=>native.get(s)||[]};
 const doc={currentScript:null,documentElement:{},getElementById:id=>id===pageId?page:null,querySelectorAll:s=>map.get(s)||[]};
 const w={URL,document:doc,location:{hostname:host,pathname,href:'https://'+host+pathname},MutationObserver:class{observe(){}disconnect(){}},addEventListener(){},removeEventListener(){},setTimeout,clearTimeout,setInterval,clearInterval};
 vm.runInNewContext(runtime,{window:w});return{w,page,map,native,api:w.YCSiteSemanticsPhase16};
}
const excluded=new Set(['metaunix_connected-fab','yc-smartfactory','smart-factory-gyeongnam','smart-factory-jeonnam','yc-education']);
let routes=0;
for(const r of manifest){
 const url=new URL(r.seo.canonical);
 const f=setup(url.hostname,url.pathname,r.pageId);
 assert.equal(!!f.api.resolve(f.w),!excluded.has(r.id),r.id);
 if(!excluded.has(r.id)){
   routes++;
   f.page.classList.contains=()=>false;assert.equal(f.api.resolve(f.w),null,'inactive: '+r.id);
   const wrong=setup(url.hostname,url.pathname,'page9999999');assert.equal(wrong.api.resolve(wrong.w),null,'wrong page ID: '+r.id);
 }
}
assert.equal(routes,20);
const f=setup('www.encycadcam.co.kr','/','page2740960');
const fl=img('https://contents.sixshop.com/thumbnails/uploadedFiles/243939/default/image_1785919258549_300.png','https://helpu.kr/ycgroup2022');
const loading=img('https://static.sixshop.com/resources/images/common/loading-default-mall.gif');
const escrow=img('https://static.sixshop.com/resources/images/product/escrow_inicisPay.png','https://mark.inicis.com/','안전구매(에스크로) 서비스 가맹점');
const preserved=img('https://contents.sixshop.com/thumbnails/uploadedFiles/243939/default/image_1785919258549_300.png','https://helpu.kr/ycgroup2022','','기존 설명');
const mismatch=img('https://contents.sixshop.com/thumbnails/uploadedFiles/243939/default/image_999999999_300.png','https://helpu.kr/ycgroup2022');
f.map.set('#floatingButton img.floatingButtonContent',[fl,preserved,mismatch]);f.map.set('#ajax_ing img',[loading]);f.map.set('#footerEscrow img.escrowImg.inicisPay',[escrow]);
const records=[['50009816','1775188164502','png'],['50016012','1775523811122','png'],['50016466','1775527361142','png'],['50017494','1775623657087','jpg'],['50017499','1775554383376','jpg'],['50392978','1788226409127','png'],['50016652','1775465019760','png']];
const natives=records.map(([id,stamp,ext])=>{const i=img('https://contents.sixshop.com/thumbnails/uploadedFiles/243939/default/image_'+stamp+'_750.'+ext);f.native.set('#itemElement'+id+' img',[i]);return i});
const app=f.api.install(f.w);
assert.equal(app.inspect().ownedAlt,10);assert.equal(fl.getAttribute('alt'),'원격 지원');assert.equal(loading.getAttribute('alt'),'');assert.equal(escrow.getAttribute('alt'),'');
assert.equal(preserved.getAttribute('alt'),'기존 설명');assert.equal(mismatch.getAttribute('alt'),null);
assert.equal(natives[0].getAttribute('alt'),'');assert.equal(natives[4].getAttribute('alt'),'');assert.ok(natives[5].getAttribute('alt').includes('RAM 32GB'));assert.equal(f.api.install(f.w),app);
const late=img('https://static.sixshop.com/resources/images/common/loading-default-mall.gif');f.map.set('#ajax_ing img',[loading,late]);app.sync();assert.equal(late.getAttribute('alt'),'');
fl.setAttribute('src','https://contents.sixshop.com/thumbnails/uploadedFiles/243939/default/image_999999_300.png');app.sync();assert.equal(fl.getAttribute('alt'),null);
natives[1].setAttribute('alt','직원 수정 설명');app.sync();assert.equal(natives[1].getAttribute('alt'),'직원 수정 설명');
f.w.location.pathname='/unrelated';app.sync();assert.equal(app.inspect().route,null);assert.equal(loading.getAttribute('alt'),null);assert.equal(escrow.getAttribute('alt'),null);assert.equal(late.getAttribute('alt'),null);assert.equal(natives[1].getAttribute('alt'),'직원 수정 설명');assert.equal(natives[5].getAttribute('alt'),null);
f.w.location.pathname='/';app.sync();assert.equal(loading.getAttribute('alt'),'');app.destroy();assert.equal(loading.getAttribute('alt'),null);
assert.equal(f.api.resolve(setup('www.metaunix.co.kr','/','page2740960').w),null);
console.log('PASS: 20 managed routes + ENCY native home; exclusions, wrong Page ID, inactive pages, image allowlists, existing descriptions, late load, asset change, SPA cleanup, destroy.');
