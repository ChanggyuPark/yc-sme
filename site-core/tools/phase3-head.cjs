// Phase 3 YC-only dry run. Current production manifest files remain untouched.
'use strict';
const fs=require('node:fs');
const {JSDOM}=require('jsdom');
const prior=require('../runtime/manifest.phase2.json');
const next=require('../runtime/manifest.phase3.json');
const boot='https://changgyupark.github.io/yc-sme/site-core/runtime/bootstrap.js';
const host='www.ycgroup.co.kr';
const tag='<script defer src="'+boot+'" data-yc-enable="pilot" data-yc-manifest="manifest.phase3.json"></script>';
const pathOf=x=>{try{const u=new URL(x);return u.origin==='https://changgyupark.github.io'?u.pathname:null;}catch{return null;}};
const active=next.filter(r=>r.hosts.includes(host)&&r.pilotEnabled);
const priorIds=new Set(prior.filter(r=>r.hosts.includes(host)&&r.pilotEnabled).map(r=>r.id));
function migrate(input){
 if(typeof input!=='string'||!input.trim()||/<(?:html|head|body)(?:\s|>)/i.test(input))throw Error('Use YC design-page HEAD field only');
 const dom=new JSDOM(input,{includeNodeLocations:true});
 try{
  const loader=[],pairs=new Map(active.map(r=>[r.id,{js:[],css:[]}]));
  function span(e){const loc=dom.nodeLocation(e);if(!loc||(e.tagName==='SCRIPT'&&!loc.endTag))throw Error('Incomplete managed tag');return {start:loc.startOffset,end:loc.endOffset};}
  for(const e of dom.window.document.querySelectorAll('script[src],link[rel="stylesheet"][href]')){
    const script=e.tagName==='SCRIPT',p=pathOf(e.getAttribute(script?'src':'href'));if(!p)continue;
    if(script&&p===pathOf(boot)){loader.push({...span(e),enabled:e.getAttribute('data-yc-enable'),manifest:e.getAttribute('data-yc-manifest')});continue;}
    for(const r of active)if(p===(script?'/'+r.id+'/'+r.js:pathOf(r.styleUrl)))pairs.get(r.id)[script?'js':'css'].push(span(e));
  }
  if(loader.length!==1||loader[0].enabled!=='pilot'||!['manifest.phase2.json','manifest.phase3.json'].includes(loader[0].manifest))throw Error('Expected exactly one YC phase2 or phase3 loader');
  const old=loader[0],already=old.manifest==='manifest.phase3.json',changes=[],report=[];
  for(const r of active){
    const {js,css}=pairs.get(r.id);
    const expected=priorIds.has(r.id)||already?0:1;
    if(js.length!==expected||css.length!==expected)throw Error('Unexpected original JS/CSS count: '+r.id);
    changes.push(...js,...css);report.push({id:r.id,removedJS:js.length,removedCSS:css.length});
  }
  if(already)return {head:input,status:'already-current',routes:report};
  changes.push({...old,replacement:tag});let head=input;
  for(const c of changes.sort((a,b)=>b.start-a.start))head=head.slice(0,c.start)+(c.replacement||'')+head.slice(c.end);
  return {head,status:'updated',routes:report};
 }finally{dom.window.close();}
}
module.exports={migrate,tag};
if(require.main===module){
 const [input,output]=process.argv.slice(2);
 if(!input||!output||input===output||fs.existsSync(output))throw Error('Usage: node tools/phase3-head.cjs YC_HEAD.txt NEW_OUTPUT.html (dry run only)');
 const {head,...report}=migrate(fs.readFileSync(input,'utf8'));fs.writeFileSync(output,head,{flag:'wx'});console.log(JSON.stringify(report,null,2));
}
