// ENCY phase 4 HEAD candidate only. No upload, no network, no live changes.
'use strict';
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const {JSDOM}=require('jsdom');
const prior=require('../runtime/manifest.phase2.json');
const next=require('../runtime/manifest.phase4.json');
const host='www.encycadcam.co.kr';
const boot='https://changgyupark.github.io/yc-sme/site-core/runtime/bootstrap.js';
const manifestName='manifest.phase4.json';
const allowed=new Set(['manifest.phase2.json','manifest.phase3.json',manifestName]);
const pathOf=x=>{try{const u=new URL(x);return u.origin==='https://changgyupark.github.io'?u.pathname:null;}catch{return null;}};
const hash=x=>createHash('sha256').update(x,'utf8').digest('hex');
const active=next.filter(r=>r.hosts.includes(host)&&r.pilotEnabled);
const priorIds=new Set(prior.filter(r=>r.hosts.includes(host)&&r.pilotEnabled).map(r=>r.id));
function migrate(input){
 if(typeof input!=='string'||!input.trim()||/<(?:html|head|body)(?:\s|>)/i.test(input))throw Error('Use the ENCY design-page HEAD field only');
 const dom=new JSDOM(input,{includeNodeLocations:true});
 try{
  const loader=[],pairs=new Map(active.map(r=>[r.id,{js:[],css:[]}]));
  function span(e){const loc=dom.nodeLocation(e);if(!loc||(e.tagName==='SCRIPT'&&!loc.endTag))throw Error('Incomplete managed tag');return {start:loc.startOffset,end:loc.endOffset};}
  for(const e of dom.window.document.querySelectorAll('script[src],link[rel="stylesheet"][href]')){
   const script=e.tagName==='SCRIPT',p=pathOf(e.getAttribute(script?'src':'href'));if(!p)continue;
   if(script&&p===pathOf(boot)){
    span(e);
    loader.push({enabled:e.getAttribute('data-yc-enable'),manifest:e.getAttribute('data-yc-manifest'),attribute:dom.nodeLocation(e)?.attrs?.['data-yc-manifest']});
    continue;
   }
   for(const r of active)if(p===(script?'/'+r.id+'/'+r.js:pathOf(r.styleUrl)))pairs.get(r.id)[script?'js':'css'].push(span(e));
  }
  if(loader.length!==1||loader[0].enabled!=='pilot'||!allowed.has(loader[0].manifest))throw Error('Expected exactly one ENCY phase2, phase3 or phase4 loader');
  const old=loader[0],already=old.manifest===manifestName,changes=[],routes=[];
  for(const r of active){
   const {js,css}=pairs.get(r.id),expected=priorIds.has(r.id)||already?0:1;
   if(js.length!==expected||css.length!==expected)throw Error('Unexpected original JS/CSS count: '+r.id);
   changes.push(...js,...css);routes.push({id:r.id,removedJS:js.length,removedCSS:css.length});
  }
  // Preserve all loader attributes, src cache key, and non-managed bytes.
  if(!already){
   const a=old.attribute;if(!a)throw Error('Missing loader manifest attribute source');
   const raw=input.slice(a.startOffset,a.endOffset);
   const match=raw.match(/^(data-yc-manifest\s*=\s*)(["']?)(manifest\.phase[23]\.json)\2$/i);
   if(!match||match[3]!==old.manifest)throw Error('Unsupported loader manifest attribute; inspect HEAD');
   changes.push({start:a.startOffset,end:a.endOffset,replacement:match[1]+match[2]+manifestName+match[2]});
  }
  let head=input;
  for(const c of changes.sort((a,b)=>b.start-a.start))head=head.slice(0,c.start)+(c.replacement||'')+head.slice(c.end);
  return {head,status:already?'already-current':'updated',routes,beforeSha256:hash(input),afterSha256:hash(head)};
 }finally{dom.window.close();}
}
module.exports={migrate,manifestName,hash};
if(require.main===module){
 const [input,output,backup]=process.argv.slice(2);
 if(!input||!output||!backup||new Set([input,output,backup].map(x=>require('node:path').resolve(x))).size!==3||fs.existsSync(output)||fs.existsSync(backup))
  throw Error('Usage: node tools/phase4-ency-head.cjs ENCY_HEAD.txt NEW_HEAD.html BACKUP_HEAD.html (fresh paths only, dry run)');
 const original=fs.readFileSync(input,'utf8'),{head,...report}=migrate(original);
 // Backup first. Never edit the input, publish to GitHub or upload anything.
 fs.writeFileSync(backup,original,{flag:'wx'});fs.writeFileSync(output,head,{flag:'wx'});
 if(hash(fs.readFileSync(backup,'utf8'))!==report.beforeSha256||hash(fs.readFileSync(output,'utf8'))!==report.afterSha256)throw Error('Output verification failed');
 console.log(JSON.stringify(report,null,2));
}
