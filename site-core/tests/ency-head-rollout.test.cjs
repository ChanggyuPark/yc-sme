'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const cp=require('node:child_process');
const prior=require('../runtime/manifest.phase2.json');
const phase3=require('../runtime/manifest.phase3.json');
const next=require('../runtime/manifest.phase4.json');
const {migrate,manifestName,hash}=require('../tools/phase4-ency-head.cjs');
const ids=['partner_program','ency_equipment_partner','ency_agent_partner'];
const routes=next.filter(r=>ids.includes(r.id));
const boot=(m='manifest.phase2.json')=>"<script defer src='https://changgyupark.github.io/yc-sme/site-core/runtime/bootstrap.js?v=existing' data-yc-enable='pilot' data-yc-manifest = '"+m+"' data-keep='yes'></script>";
const pair=r=>'<link rel="stylesheet" href="'+r.styleUrl+'?v=pinned">\r\n<script defer src="https://changgyupark.github.io/'+r.id+'/'+r.js+'?v=pinned"></script>';
const pairs=routes.map(pair);
// Synthetic values only. Production HEAD credentials and integration URLs never belong here.
const extra='<!-- unrelated -->\r\n<script>window.ENCY_AGENT_PARTNER_WEBHOOK="https://qa.invalid/form";window.dataLayer=[];</script>\r\n<meta name="google-site-verification" content="qa-fixture">\r\n<script defer src="https://changgyupark.github.io/ency_edu_renewal_v2/education.js"></script>\r\n<style>.native{color:#135}</style>';
const input=(m)=>extra+'\r\n'+pairs.join('\r\n')+'\r\n'+boot(m)+'\r\n<!-- trailing -->';
test('phase4 retains all phase3 records exactly and adds only three ENCY partner routes',()=>{
 assert.deepEqual(next.slice(0,phase3.length),phase3);assert.equal(next.length,phase3.length+3);
 assert.equal(prior.filter(r=>r.hosts.includes('www.encycadcam.co.kr')).length,2);
 assert.deepEqual(routes.map(r=>r.id),ids);
});
for(const m of ['manifest.phase2.json','manifest.phase3.json'])test('migrate '+m+' with exact unrelated byte preservation',()=>{
 const before=input(m);const result=migrate(before);
 let expected=before.replace(boot(m),boot(manifestName));
 for(const p of pairs)for(const tag of p.split('\r\n'))expected=expected.replace(tag,'');
 assert.equal(result.head,expected);
 assert.equal(result.status,'updated');
 assert.equal(result.routes.filter(r=>r.removedJS===1&&r.removedCSS===1).length,3);
 assert.equal(result.beforeSha256,hash(before));assert.equal(result.afterSha256,hash(expected));
 assert.equal(migrate(result.head).head,result.head);
 assert.equal(migrate(result.head).status,'already-current');
});
test('strictly rejects missing or duplicate legacy pairs',()=>{
 assert.throws(()=>migrate(input().replace(pairs[0],'')),/Unexpected original JS\/CSS count/);
 assert.throws(()=>migrate(input()+pairs[0]),/Unexpected original JS\/CSS count/);
 assert.throws(()=>migrate(input().replace(pairs[0].split('\r\n')[0],'')),/Unexpected original JS\/CSS count/);
});
test('rejects stale already-migrated page scripts and partial phase4 migration',()=>{
 const r=prior.find(r=>r.id==='ency-dental-technician');
 assert.throws(()=>migrate(input()+pair(r)),/Unexpected original JS\/CSS count/);
 assert.throws(()=>migrate(input(manifestName)),/Unexpected original JS\/CSS count/);
});
test('rejects absent, duplicated or wrong loader and full HTML',()=>{
 assert.throws(()=>migrate(input().replace(boot(),'')),/Expected exactly one/);
 assert.throws(()=>migrate(input()+boot()),/Expected exactly one/);
 assert.throws(()=>migrate(input().replace("data-yc-enable='pilot'","data-yc-enable='wrong'")),/Expected exactly one/);
 assert.throws(()=>migrate('<html><head>'+input()+'</head></html>'),/HEAD field only/);
});
test('CLI writes verified separate backup and candidate; never overwrites original',()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'ency-head-'));
 try{
  const [src,out,bak]=['source.html','new.html','rollback.html'].map(n=>path.join(tmp,n));
  const original=input();fs.writeFileSync(src,original);
  const tool=path.resolve(__dirname,'../tools/phase4-ency-head.cjs');
  const r=cp.spawnSync(process.execPath,[tool,src,out,bak],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);
  assert.equal(fs.readFileSync(src,'utf8'),original);
  assert.equal(fs.readFileSync(bak,'utf8'),original);
  assert.equal(fs.readFileSync(out,'utf8'),migrate(original).head);
  const hashes=JSON.parse(r.stdout);
  assert.equal(hash(fs.readFileSync(bak,'utf8')),hashes.beforeSha256);
  assert.notEqual(cp.spawnSync(process.execPath,[tool,src,out,bak]).status,0);
 }finally{fs.rmSync(tmp,{recursive:true,force:true});}
});
