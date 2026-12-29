'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const prior=require('../runtime/manifest.phase2.json');
const candidate=require('../runtime/manifest.phase3.json');
const {migrate,tag}=require('../tools/phase3-head.cjs');
const newIds=['yc-smartcarbon','yc-smartsafe','yc-smartlift'];
const next=candidate.filter(r=>newIds.includes(r.id));
const boot=tag.replace('manifest.phase3.json','manifest.phase2.json');
const pairs=next.map(r=>'<link rel="stylesheet" href="'+r.styleUrl+'?v=original">\n<script defer src="https://changgyupark.github.io/'+r.id+'/'+r.js+'?v=original"></script>');
const untouched='<script defer src="https://changgyupark.github.io/yc-event/yc-event.js"></script>\n<style>/* unchanged */</style>';
const before=untouched+'\n'+pairs.join('\n')+'\n'+boot+'\n<!-- end -->';
test('phase2 records exactly preserved; only 3 new routes',()=>{
 assert.equal(candidate.length,prior.length+3);assert.deepEqual(candidate.slice(0,prior.length),prior);
 assert.deepEqual(next.map(r=>r.id).sort(),newIds.sort());
 for(const r of next)assert.equal(r.pilotEnabled,true);
});
test('removes only 3 managed asset pairs; exact unrelated byte preservation',()=>{
 const x=migrate(before);assert.equal(x.status,'updated');
 assert.equal(x.head,untouched+'\n'.repeat(2*pairs.length+1)+tag+'\n<!-- end -->');
 assert.equal(x.routes.filter(r=>r.removedJS===1&&r.removedCSS===1).length,3);
 assert.equal(migrate(x.head).head,x.head);
});
test('reject missing and duplicate pairs',()=>{
 assert.throws(()=>migrate(before.replace(pairs[0],'')),/Unexpected original JS\/CSS count/);
 assert.throws(()=>migrate(before+'\n'+pairs[0]),/Unexpected original JS\/CSS count/);
});
test('reject stale legacy script, wrong loader, or partial install',()=>{
 assert.throws(()=>migrate(before+'<script src="https://changgyupark.github.io/yc-smartdash/smart-dash.js"></script>'),/Unexpected original JS\/CSS count/);
 assert.throws(()=>migrate(before.replace(boot,tag)),/Unexpected original JS\/CSS count/);
 assert.throws(()=>migrate(before.replace(boot,'')),/Expected exactly one/);
});
