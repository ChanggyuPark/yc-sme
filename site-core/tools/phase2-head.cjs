// Candidate-only HEAD dry run. The default manifest and legacy migration tool stay unchanged.
const fs=require('node:fs');
const {JSDOM}=require('jsdom');
const base=require('../runtime/manifest.json');
const candidate=require('../runtime/manifest.phase2.json');
const sites={yc:'www.ycgroup.co.kr',metaunix:'www.metaunix.co.kr',ency:'www.encycadcam.co.kr'};
const boot='https://changgyupark.github.io/yc-sme/site-core/runtime/bootstrap.js';
const manifestName='manifest.phase2.json';
const tag='<script defer src="'+boot+'" data-yc-enable="pilot" data-yc-manifest="'+manifestName+'"></script>';
const pathOf=x=>{try{const u=new URL(x);return u.origin==='https://changgyupark.github.io'?u.pathname:null;}catch{return null;}};
function migrateCandidateHead(input,site){
 if(!sites[site])throw Error('Unknown site');
 if(typeof input!=='string'||!input.trim()||/<(?:html|head|body)(?:\s|>)/i.test(input))throw Error('Pass the custom HEAD field, not an entire HTML document');
 const routes=candidate.filter(r=>r.pilotEnabled&&r.hosts.includes(sites[site]));
 const baseIds=new Set(base.filter(r=>r.pilotEnabled).map(r=>r.id));
 const dom=new JSDOM(input,{includeNodeLocations:true});
 const bootTags=[],pairs=new Map(routes.map(r=>[r.id,{js:[],css:[]}]));
 function span(e,kind,id){
  const loc=dom.nodeLocation(e);
  if(!loc||(e.tagName==='SCRIPT'&&!loc.endTag))throw Error('Incomplete managed '+kind+' tag');
  return {start:loc.startOffset,end:loc.endOffset,kind,id};
 }
 try{
  for(const e of dom.window.document.querySelectorAll('script[src],link[rel="stylesheet"][href]')){
   const script=e.tagName==='SCRIPT',p=pathOf(e.getAttribute(script?'src':'href'));
   if(!p)continue;
   if(script&&p===pathOf(boot)){
    bootTags.push({...span(e,'bootstrap',null),valid:e.getAttribute('data-yc-enable')==='pilot',manifest:e.getAttribute('data-yc-manifest')||'manifest.json'});
    continue;
   }
   for(const r of routes){
    const target=script?'/'+r.id+'/'+r.js:pathOf(r.styleUrl);
    if(p===target)pairs.get(r.id)[script?'js':'css'].push(span(e,script?'js':'css',r.id));
   }
  }
  if(bootTags.length>1)throw Error('Multiple existing loaders: inspect HEAD before replacing');
  const old=bootTags[0];
  if(old&&(!old.valid||!['manifest.json',manifestName].includes(old.manifest)))throw Error('Unexpected existing loader configuration');
  const changes=[],report=[];
  for(const r of routes){
   const {js,css}=pairs.get(r.id);
   if(Boolean(js.length)!==Boolean(css.length))throw Error('Incomplete JS/CSS pair: '+r.id);
   if(!js.length&&!(old&&(old.manifest===manifestName||baseIds.has(r.id))))throw Error('Missing original JS/CSS pair: '+r.id);
   changes.push(...js,...css);report.push({id:r.id,removedJS:js.length,removedCSS:css.length});
  }
  if(old?.manifest===manifestName&&!changes.length)return {head:input,status:'already-current',routes:report,loaderChanged:false};
  // Keep the existing loader's position and every unrelated byte unchanged.
  if(old)changes.push({...old,replacement:tag});
  let head=input;
  for(const c of changes.sort((a,b)=>b.start-a.start))head=head.slice(0,c.start)+(c.replacement||'')+head.slice(c.end);
  if(!old)head+='\n'+tag+'\n';
  return {head,status:'updated',routes:report,loaderChanged:true};
 }finally{dom.window.close();}
}
module.exports={migrateCandidateHead,manifestName,tag};
if(require.main===module){
 const [site,input,output]=process.argv.slice(2);
 if(!site||!input||!output||input===output)throw Error('Usage: node tools/phase2-head.cjs yc|metaunix|ency INPUT OUTPUT (dry run only)');
 if(fs.existsSync(output))throw Error('Output already exists; choose a fresh filename');
 const {head,...report}=migrateCandidateHead(fs.readFileSync(input,'utf8'),site);
 fs.writeFileSync(output,head,{flag:'wx'});console.log(JSON.stringify(report,null,2));
}
