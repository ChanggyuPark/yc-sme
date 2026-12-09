/* Exact-range HEAD migration. Does not execute scripts or reserialize user code. */
const fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom');
const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../runtime/manifest.json'),'utf8'));
const SITES={yc:'www.ycgroup.co.kr',metaunix:'www.metaunix.co.kr',ency:'www.encycadcam.co.kr'};
const BOOTSTRAP='https://changgyupark.github.io/yc-sme/site-core/runtime/bootstrap.js';
function migrateHead(input,site){
 if(!SITES[site])throw Error('Unknown site: '+site);
 if(typeof input!=='string'||!input.trim())throw Error('Existing custom HEAD is required');
 if(/<(?:html|head|body)(?:\s|>)/i.test(input))throw Error('Pass the custom HEAD field, not a whole rendered document');
 const routes=manifest.filter(r=>r.pilotEnabled&&r.hosts.includes(SITES[site]));
 const expected=new Set(routes.flatMap(r=>[new URL('https://changgyupark.github.io/'+r.id+'/'+r.js).pathname,new URL(r.styleUrl).pathname]));
 const dom=new JSDOM(input,{includeNodeLocations:true}),changes=[];let oldScript=0,oldCss=0,bootCount=0;
 for(const e of dom.window.document.querySelectorAll('script[src],link[rel="stylesheet"][href]')){
  let u;try{u=new URL(e.getAttribute(e.tagName==='SCRIPT'?'src':'href'));}catch{continue;}
  if(u.origin!=='https://changgyupark.github.io')continue;
  const boot=e.tagName==='SCRIPT'&&u.pathname===new URL(BOOTSTRAP).pathname;
  if(!boot&&!expected.has(u.pathname))continue;
  const loc=dom.nodeLocation(e);if(!loc||(e.tagName==='SCRIPT'&&!loc.endTag))throw Error('Incomplete managed script tag; fix original HEAD before migration');
  if(boot)bootCount++;else if(e.tagName==='SCRIPT')oldScript++;else oldCss++;
  changes.push({start:loc.startOffset,end:loc.endOffset,kind:boot?'bootstrap':e.tagName==='SCRIPT'?'legacy-script':'legacy-style',url:u.origin+u.pathname});
 }
 dom.window.close();
 if(!changes.length)throw Error('No matching landing assets found; current HEAD must be inspected');
 if(!bootCount&&(!oldScript||!oldCss))throw Error('Both original JS and CSS tags are required; current HEAD must be inspected');
 if(bootCount===1&&!oldScript&&!oldCss)return {head:input,status:'already-current',removed:[],site};
 let head=input;for(const c of changes.sort((a,b)=>b.start-a.start))head=head.slice(0,c.start)+head.slice(c.end);
 const inserted='<script defer src="'+BOOTSTRAP+'" data-yc-enable="pilot"></script>';
 head=head.trimEnd()+'\n\n<!-- YC · METAUNIX · ENCY shared landing loader -->\n'+inserted+'\n';
 return {head,status:'updated',site,removed:changes.map(({kind,url})=>({kind,url})),inserted};
}
module.exports={migrateHead};
if(require.main===module){
 const args=process.argv.slice(2),get=k=>args[args.indexOf(k)+1];
 if(!['--site','--input-file','--output-file','--report-file'].every(k=>args.includes(k)))throw Error('Required: --site yc|metaunix|ency --input-file PATH --output-file PATH --report-file PATH');
 const result=migrateHead(fs.readFileSync(get('--input-file'),'utf8'),get('--site'));
 fs.writeFileSync(get('--output-file'),result.head);const {head,...report}=result;fs.writeFileSync(get('--report-file'),JSON.stringify(report,null,2));
 console.log(JSON.stringify({status:result.status,site:result.site,removedTags:result.removed.length}));
}
