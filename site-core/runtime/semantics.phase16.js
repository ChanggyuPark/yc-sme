/* Phase 16: opt-in, audited YC/ENCY routes only. No changes to landing runtime, metadata or tracking. */
(function(global){
  'use strict';
  const KEY='__YC_SITE_SEMANTICS_PHASE16__';
  const ROUTES=[
    ['yc','/','page2769279'],['yc','/sme-voucher','page2766217'],
    ['yc','/smart-dash','page2766614'],['yc','/smart-carbon','page2766612'],
    ['yc','/smart-safe','page2766613'],['yc','/smart-lift','page2766671'],
    ['yc','/fusion','page2767366'],['yc','/smart-factory-2027','page2768265'],
    ['yc','/digital-fabrication','page2766487'],['yc','/event','page2768855'],
    ['ency','/','page2740960'],['ency','/fusion-claude-ency','page2767228'],
    ['ency','/dental-technician','page2769223'],['ency','/partner_program','page2762294'],
    ['ency','/equipment_partner','page2762370'],['ency','/agent_partner','page2768001'],
    ['ency','/defense-industry','page2767283'],['ency','/fusion-claude-ency-edu','page2769013'],
    ['ency','/edu','page2767649'],['ency','/ency-archive','page2752827'],
    ['ency','/lathe-ebook','page2769814']
  ];
  const HOSTS={yc:['www.ycgroup.co.kr','ycgroup.co.kr'],ency:['www.encycadcam.co.kr','encycadcam.co.kr']};
  const NATIVE=[
    ['50009816','1775188164502','png',''],
    ['50016012','1775523811122','png','ENCY 로고'],
    ['50016466','1775527361142','png','WHY ENCY? CAM, 로봇 오프라인 프로그래밍, 기술지원, 온·오프라인 교육, 포스트 프로세서 및 장비 연동'],
    ['50017494','1775623657087','jpg','ENCY KOREA와 ENCY 본사 대표의 파트너십 기념 사진'],
    ['50017499','1775554383376','jpg',''],
    ['50392978','1788226409127','png','ENCY 설치 사양 비교표. 최소: Windows 10 64-bit, Intel 또는 AMD 64비트 2.4GHz 이상, RAM 16GB, OpenGL 1.5 지원 및 그래픽 메모리 1GB 이상, SSD 여유공간 5GB 이상, 1280×960 이상. 권장: Windows 11, Intel i7/i9 Rocket Lake 이상 또는 AMD Ryzen 7/9 Zen 3 이상, RAM 32GB, Nvidia GeForce 전용 메모리 4GB 이상, NVMe 드라이브 여유공간 5GB 이상, 1920×1080 또는 4K·듀얼 모니터, 3D connexion 호환, 100Mbit 인터넷 연결.'],
    ['50016652','1775465019760','png','ENCY KOREA 로고']
  ];
  const titleSelector='#itemElement50009782 > p';
  const norm=s=>(s||'').replace(/\s+/g,' ').trim();
  const cleanPath=p=>p.length>1?p.replace(/\/$/,''):p;
  function resolve(w){
    const row=ROUTES.find(([site,path])=>HOSTS[site].includes(w.location.hostname)&&cleanPath(w.location.pathname)===path);
    if(!row)return null;
    const page=w.document.getElementById(row[2]);
    return page?.classList.contains('page-opened')?{row,page,native:row[2]==='page2740960'}:null;
  }
  function url(w,raw){try{return new w.URL(raw,w.location.href)}catch{return null}}
  function sixImage(w,img,shop,stamp,ext){
    const u=url(w,img.getAttribute('src'));
    if(!u||u.protocol!=='https:'||u.hostname!=='contents.sixshop.com')return false;
    const raw='/uploadedFiles/'+shop+'/default/image_'+stamp+'.'+ext;
    const base='/thumbnails/uploadedFiles/'+shop+'/default/image_'+stamp;
    return u.pathname===raw||new RegExp('^'+base+'_[0-9]+\\.'+ext+'$').test(u.pathname);
  }
  function wanted(w,route){
    const result=new Map(),d=w.document;
    for(const img of d.querySelectorAll('#ajax_ing img')){
      const u=url(w,img.getAttribute('src'));
      if(u?.hostname==='static.sixshop.com'&&u.pathname==='/resources/images/common/loading-default-mall.gif')result.set(img,'');
    }
    for(const img of d.querySelectorAll('#footerEscrow img.escrowImg.inicisPay')){
      const u=url(w,img.getAttribute('src')),a=img.closest('a');
      if(u?.hostname==='static.sixshop.com'&&u.pathname==='/resources/images/product/escrow_inicisPay.png'&&a&&norm(a.textContent).includes('안전구매(에스크로) 서비스 가맹점'))result.set(img,'');
    }
    const [shop,stamp]=route.row[0]==='yc'?['69426','1785918031650']:['243939','1785919258549'];
    for(const img of d.querySelectorAll('#floatingButton img.floatingButtonContent')){
      const a=img.closest('a'),u=url(w,a?.getAttribute('href'));
      if(u&&['https:','http:'].includes(u.protocol)&&u.hostname==='helpu.kr'&&u.pathname==='/ycgroup2022'&&sixImage(w,img,shop,stamp,'png'))result.set(img,'원격 지원');
    }
    if(route.native)for(const [id,stamp,ext,alt] of NATIVE){
      for(const img of route.page.querySelectorAll('#itemElement'+id+' img')){
        if(sixImage(w,img,'243939',stamp,ext))result.set(img,alt);
      }
    }
    return result;
  }
  // Keep existing native paragraph's visual presentation. If geometry cannot be
  // preserved, restore the original element instead of imposing a new design.
  const props=('display box-sizing margin-top margin-right margin-bottom margin-left padding-top padding-right padding-bottom padding-left border-top-width border-right-width border-bottom-width border-left-width border-top-style border-right-style border-bottom-style border-left-style color font-family font-size font-weight font-style font-variant line-height letter-spacing word-spacing text-align text-indent text-transform text-decoration-line white-space overflow-wrap word-break direction writing-mode vertical-align background-color text-shadow').split(' ');
  function geometry(e){return [e,...e.querySelectorAll('*')].map(x=>{const r=x.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})}
  function sameGeometry(a,b){return a.length===b.length&&a.every((r,i)=>r.every((n,j)=>Math.abs(n-b[i][j])<0.6))}
  function promote(w,p){
    if(!p||p.tagName!=='P'||norm(p.textContent)!=='CAM & Robot Solution'||!p.isConnected||p.closest('a,button,[contenteditable="true"]')||p.querySelector('a,button,input,select,textarea'))return null;
    const item=p.parentElement;
    if(item?.id!=='itemElement50009782')return null;
    // A tag change also shifts p:nth-of-type() selectors for later paragraphs.
    // Snapshot the entire native title item, including its siblings/descendants.
    const before=geometry(item),bounds=p.getBoundingClientRect();
    if(!bounds.width||!bounds.height)return null;
    const elements=[item,...item.querySelectorAll('*')];
    const computed=elements.map(e=>{const style=w.getComputedStyle(e);return [e,props.map(k=>[k,style.getPropertyValue(k)])]});
    const h=w.document.createElement('h1'),changes=[];
    for(const a of Array.from(p.attributes))h.setAttribute(a.name,a.value);
    const restore=()=>{
      // Restore only declarations we own; retain later edits to native content.
      for(const change of changes.reverse()){
        const {node,key,prior,priority,applied,hadStyle}=change;
        if(node.style.getPropertyValue(key)===applied&&node.style.getPropertyPriority(key)==='important'){
          if(prior)node.style.setProperty(key,prior,priority);else node.style.removeProperty(key);
          if(!hadStyle&&!node.style.length)node.removeAttribute('style');
        }
      }
      changes.length=0;
      if(!h.isConnected&&!p.isConnected)return;
      while(h.firstChild)p.append(h.firstChild);
      if(h.isConnected)h.replaceWith(p);
    };
    try{
      while(p.firstChild)h.append(p.firstChild);
      p.replaceWith(h);
      // Work in DOM order so fixing inherited styles at the parent avoids
      // unnecessary overrides on its descendants.
      for(const [original,values] of computed){
        const node=original===p?h:original;
        const after=w.getComputedStyle(node);
        const differences=values.filter(([key,value])=>after.getPropertyValue(key)!==value);
        for(const [key,value] of differences){
          if(node!==h){
            const change={node,key,prior:node.style.getPropertyValue(key),priority:node.style.getPropertyPriority(key),hadStyle:node.hasAttribute('style')};
            node.style.setProperty(key,value,'important');
            change.applied=node.style.getPropertyValue(key);changes.push(change);
          }else node.style.setProperty(key,value,'important');
        }
      }
      if(!sameGeometry(before,geometry(item))){restore();return null;}
      return {element:h,restore};
    }catch(e){restore();return null;}
  }
  function install(w=global){
    if(w[KEY])return w[KEY];
    const d=w.document,owned=new Map(),pageIds=new Set(ROUTES.map(x=>x[2]));let active=null,heading=null,failed=null,timer=null,resize=false,stopped=false,lastPath=w.location.pathname;
    function restoreAlt(img,v){if(img.getAttribute('alt')===v)img.removeAttribute('alt')}
    function clear(){
      for(const [img,v] of owned)restoreAlt(img,v);owned.clear();
      heading?.restore();heading=null;failed=null;
    }
    function sync(){
      if(stopped)return;
      lastPath=w.location.pathname;const next=resolve(w);
      if(active?.page!==next?.page||active?.row!==next?.row){clear();active=next}
      if(!active)return;
      const targets=wanted(w,active);
      for(const [img,value] of owned){
        if(!targets.has(img)||targets.get(img)!==value||img.getAttribute('alt')!==value){
          if(!targets.has(img)||targets.get(img)!==value)restoreAlt(img,value);
          owned.delete(img);
        }
      }
      for(const [img,value] of targets){
        if(!img.hasAttribute('alt')){img.setAttribute('alt',value);owned.set(img,value)}
      }
      if(!active.native)return;
      if(resize){heading?.restore();heading=null;failed=null;resize=false}
      if(heading&&!heading.element.isConnected)heading=null;
      if(!heading&&!active.page.querySelector('h1')){
        const p=Array.from(active.page.querySelectorAll(titleSelector)).find(e=>norm(e.textContent)==='CAM & Robot Solution');
        if(p&&p!==failed){heading=promote(w,p);if(!heading)failed=p}
      }
    }
    function schedule(){if(stopped||timer!==null)return;timer=w.setTimeout(()=>{timer=null;sync()},120)}
    const onResize=()=>{resize=true;schedule()};
    const observer=new w.MutationObserver(records=>{
      if(records.some(r=>r.type==='childList'||r.attributeName==='class'&&pageIds.has(r.target.id)||r.type==='attributes'&&['src','href','alt'].includes(r.attributeName)))schedule();
    });
    observer.observe(d.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','src','href','alt']});
    w.addEventListener('popstate',schedule);w.addEventListener('pageshow',schedule);w.addEventListener('resize',onResize);
    // pushState does not emit popstate; only check the pathname, never scan the DOM in this timer.
    const routeWatch=w.setInterval(()=>{if(w.location.pathname!==lastPath)schedule()},500);
    const api={sync,inspect:()=>({route:active?.row[2]||null,ownedAlt:owned.size,heading:heading?'h1':failed?'skipped-layout-or-guard':'none'}),
      destroy(){if(stopped)return;stopped=true;observer.disconnect();w.clearInterval(routeWatch);if(timer!==null)w.clearTimeout(timer);w.removeEventListener('popstate',schedule);w.removeEventListener('pageshow',schedule);w.removeEventListener('resize',onResize);clear();if(w[KEY]===api)delete w[KEY]}};
    w[KEY]=api;sync();return api;
  }
  global.YCSiteSemanticsPhase16={install,resolve};
  if(global.document.currentScript?.dataset.ycSemantics==='phase16'){
    if(global.document.readyState==='loading')global.document.addEventListener('DOMContentLoaded',()=>install(),{once:true});
    else install();
  }
})(window);
