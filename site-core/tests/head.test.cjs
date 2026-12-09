const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {migrateHead}=require('../tools/update-head.cjs');const tests=[];
function test(name,fn){fn();tests.push(name);}
const pair=(repo,js,css,extra='')=>`<link rel="stylesheet" href="https://changgyupark.github.io/${repo}/${css}?v=old" ${extra}>\n<script defer src="https://changgyupark.github.io/${repo}/${js}?v=old"></script>`;
const yc=pair('yc-sme','sme.js','sme.css'),meta=pair('metaunix_connected-fab','metaunix-connected-fab.js','metaunix-connected-fab.css'),ency=pair('fusion-claude-ency','fusion-claude-ency.js','fusion-claude-ency.css');
test('YC: only migrated JS/CSS removed, unrelated scripts and inline source byte-preserved',()=>{
 const keep=`<!-- tracking -->\n<script>const text="<link rel='stylesheet' href='https://changgyupark.github.io/yc-sme/sme.css'>";</script>\n<meta name="google-site-verification" content="fixture">\n<script src="https://yc-mkt.github.io/media/common/utm-passthrough.js"></script>\n<style>body{color:red}</style>`;
 const r=migrateHead(keep+'\n'+yc+'\n'+meta,'yc');assert.ok(r.head.startsWith(keep));assert.ok(r.head.includes(meta));assert.equal(r.removed.length,2);assert.ok(r.head.includes('data-yc-enable="pilot"'));
});
test('METAUNIX: multiline/single-quoted managed attributes handled',()=>{
 const input=meta.replaceAll('"',"'").replace('rel=','\nrel='),r=migrateHead(input,'metaunix');assert.equal(r.removed.length,2);assert.ok(!r.head.includes('metaunix-connected-fab.js'));
});
test('ENCY: all duplicate old pairs removed together',()=>{const r=migrateHead(ency+'\n'+ency,'ency');assert.equal(r.removed.length,4);assert.equal((r.head.match(/data-yc-enable=/g)||[]).length,1);});
test('Already migrated input is idempotent without changing surrounding code',()=>{const first=migrateHead(yc,'yc'),second=migrateHead(first.head,'yc');assert.equal(second.status,'already-current');assert.equal(second.head,first.head);});
test('Wrong-site input is rejected instead of replacing unrelated code',()=>{assert.throws(()=>migrateHead(meta,'ency'),/No matching/);});
test('Whole server-generated HTML is rejected',()=>{assert.throws(()=>migrateHead('<html><head>'+yc+'</head></html>','yc'),/whole rendered document/);});
test('Missing old CSS or JS is rejected for inspection',()=>{assert.throws(()=>migrateHead(yc.split('\n')[1],'yc'),/Both original/);});
test('Truncated script cannot consume unrelated trailing code',()=>{assert.throws(()=>migrateHead(yc.replace('</script>',''),'yc'),/Incomplete/);});
const result={passed:tests.length,failed:0,tests};fs.writeFileSync(path.join(__dirname,'../evidence/head-test-results.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({passed:tests.length,failed:0}));
