const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const runtime=path.join(__dirname,'../runtime');
const manifest=require('../runtime/manifest.phase7.json'),previous=require('../runtime/manifest.phase6.json');
const rows=manifest.slice(previous.length);
const legacy=process.env.PHASE7_LEGACY_DIR||path.join(__dirname,'../../legacy');
function blob(bytes){return crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');}
test('existing 18 routes unchanged; only institution landing pair enabled',()=>{
  assert.deepEqual(manifest.slice(0,previous.length),previous);
  assert.equal(previous.length,18);
  assert.deepEqual(rows.map(r=>r.id),['yc-digital-fabrication','yc-education']);
  for(const r of rows){
    assert.equal(r.pilotEnabled,true);assert.equal(r.requireActive,true);
    assert.equal(r.formLinkMode,'adapter');assert.equal(r.utmMode,'latest-explicit');
    assert.ok(r.pageId&&r.rootId&&r.seo.title&&r.seo.description);
    assert.ok(r.htmlParts.every(t=>t.path.startsWith('assets/phase7/'+r.id+'-')));
    assert.ok(r.htmlParts.every(t=>t.size>0&&/^[0-9a-f]{40}$/.test(t.sha)));
  }
});
test('existing attribution contract: explicit values, replacement, reuse, no invented keys',()=>{
  const window={};vm.runInNewContext(fs.readFileSync(path.join(runtime,'core.js'),'utf8'),{window});
  for(const r of rows){
    const memory=new Map();
    const fake={URLSearchParams,location:{search:'?utm_source=meta&utm_campaign=launch'},sessionStorage:{getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)}};
    const capture=()=>JSON.parse(JSON.stringify(window.YCSiteCore.captureUtm(fake,r)));
    assert.deepEqual(capture(),{utm_source:'meta',utm_campaign:'launch'});
    fake.location.search='';assert.deepEqual(capture(),{utm_source:'meta',utm_campaign:'launch'});
    fake.location.search='?utm_source=&utm_medium=second';assert.deepEqual(capture(),{utm_source:'',utm_medium:'second'});
  }
});
for(const r of rows)test(r.id+' original HTML, images, JS and CSS remain byte-identical',()=>{
  const js=fs.readFileSync(path.join(legacy,r.id,r.js)),css=fs.readFileSync(path.join(legacy,r.id,r.css));
  assert.equal(blob(js),r.sourceBlob);assert.equal(blob(css),r.sourceCssBlob);
  const pattern=r.id==='yc-digital-fabrication'?/^  const CONTENT_HTML = (".*");$/m:/^const CONTENT=(".*");$/m;
  const original=Buffer.from(JSON.parse(js.toString('utf8').match(pattern)[1]));
  const parts=r.htmlParts.map(a=>{const b=fs.readFileSync(path.join(runtime,a.path));assert.equal(blob(b),a.sha);assert.equal(b.length,a.size);return b;});
  const assembled=Buffer.concat(parts);
  assert.equal(blob(assembled),r.htmlBlob);
  assert.ok(original.equals(assembled),'all original markup and inline images');
});
