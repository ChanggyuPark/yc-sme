/* Phase 9: original main page content, shadow layout, hero and PDF flow. */
(function(global){
'use strict';
const adapters=global.YCSiteAdapters||(global.YCSiteAdapters={});
adapters['yc-mainpage']={lifecycleVersion:1,async mount(ctx){
  const BASE = 'https://changgyupark.github.io/yc-mainpage/';
  const VERSION = '20261124-08';
  const HERO_LOGO_URL = 'https://ik.imagekit.io/smartware/yc/yc-mainpage/yc-logo';
  const STORAGE_KEY = 'yc-mainpage-fy27:utm:v1';
  const UTM = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'];
  function getTrackedUtms() {
    try { return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{}') || {}; }
    catch (_) { return {}; }
  }
  function storeIncomingUtms() {
    const query=new URLSearchParams(location.search);
    if (!UTM.some(k=>query.has(k))) return;
    const current={};
    // A new ad entry replaces the previous attribution rather than mixing old/new campaigns.
    UTM.forEach(k=>{ if(query.has(k)) current[k]=query.get(k); });
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(current)); } catch (_) {}
  }
  function updateFormLinks(shadow) {
    const values=getTrackedUtms();
    shadow.querySelectorAll('a[href]').forEach(a => {
      let u;
      try{u=new URL(a.getAttribute('href'),location.href)}catch(_){return}
      if(!(/(^|\.)forms\.monday\.com$/.test(u.hostname)||u.hostname==='wkf.ms')) return;
      for(const k of UTM){
        if(Object.prototype.hasOwnProperty.call(values,k)) u.searchParams.set(k,values[k]);
      }
      a.href=u.toString();
    });
  }

  function loadScript(url){
    ctx.scope.assertActive();
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script');script.async=true;script.src=url;
      ctx.scope.node(script);let settled=false;
      const finish=error=>{
        if(settled)return;settled=true;script.onload=script.onerror=null;
        ctx.signal.removeEventListener('abort',abort);script.remove();
        if(error)reject(error);else resolve();
      };
      const abort=()=>finish(new DOMException('Route left','AbortError'));
      ctx.signal.addEventListener('abort',abort,{once:true});
      ctx.scope.cleanup(abort);
      script.onload=()=>finish();script.onerror=()=>finish(new Error('Asset load failed: '+url));
      document.head.appendChild(script);
      ctx.scope.timeout(()=>finish(new Error('Asset load timeout: '+url)),20000);
    });
  }
  function initInteractions(shadow,root){
    const get=s=>shadow.querySelector(s);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduced)root.classList.add('reduce-motion');
    const reveals=shadow.querySelectorAll('.reveal-up');
    if(!reduced&&'IntersectionObserver' in window){
      const io=new IntersectionObserver(entries=>{
        entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');io.unobserve(e.target)}});
      },{threshold:.08});
      reveals.forEach(e=>io.observe(e));
      ctx.scope.cleanup(()=>io.disconnect());
    }else{reveals.forEach(e=>e.classList.add('is-visible'))}
    const map=get('.lifecycle');
    if(map&&'IntersectionObserver' in window){
      const obs=new IntersectionObserver(es=>es.forEach(e=>map.classList.toggle('flow-visible',e.isIntersecting)),{threshold:.06});
      obs.observe(map); ctx.scope.cleanup(()=>obs.disconnect());
    }
    const anchorClick=e=>{
      const a=e.target.closest?.('a[href^="#"]');
      if(a){
        let id;
        try{id=decodeURIComponent(a.getAttribute('href').slice(1))}catch(_){return}
        const target=shadow.getElementById(id);
        if(target){e.preventDefault();target.scrollIntoView({behavior:reduced?'auto':'smooth',block:'start'});}
      }
      // Preserve "download PDF" behavior for cross-origin GitHub Pages files.
      const pdfLink=e.target.closest?.('a[download][href$=".pdf"]');
      if(pdfLink){
        e.preventDefault();
        const name=pdfLink.getAttribute('download')||'YC_시스템_포트폴리오.pdf';
        const parts=window.__YC_MAINPAGE_PDF_PARTS=window.__YC_MAINPAGE_PDF_PARTS||[];
        const loadPart=i=>new Promise((resolve,reject)=>{
          if(parts[i]){resolve();return}
          loadScript(BASE+'yc-portfolio-part-'+(i+1)+'.js?v='+VERSION).then(()=>parts[i]?resolve():reject(new Error('PDF part missing')),reject);
        });
        Promise.all(Array.from({length:7},(_,i)=>loadPart(i))).then(()=>{
          if(ctx.signal.aborted)return;
          const encoded=parts.join('');
          const decoded=atob(encoded),bytes=new Uint8Array(decoded.length);
          for(let i=0;i<decoded.length;i++)bytes[i]=decoded.charCodeAt(i);
          const blobURL=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
          const dl=document.createElement('a');dl.href=blobURL;dl.download=name;
          document.body.appendChild(dl);dl.click();dl.remove();
          ctx.scope.cleanup(()=>URL.revokeObjectURL(blobURL));ctx.scope.timeout(()=>URL.revokeObjectURL(blobURL),5000);
        }).catch(err=>{if(ctx.signal.aborted)return;console.error('[YC Mainpage] PDF download failed',err);alert('포트폴리오 파일 다운로드에 실패했습니다. 잠시 후 다시 시도해 주세요.')});
      }
    };
    shadow.addEventListener('click',anchorClick);ctx.scope.cleanup(()=>shadow.removeEventListener('click',anchorClick));
    // Native wheel and touch scrolling are retained; only anchor links scroll programmatically.
  }
  function prioritizeHeroLogo(){
    if(document.querySelector('link[data-yc-mainpage-hero-preload]'))return;
    const preload=document.createElement('link');
    preload.rel='preload';
    preload.as='image';
    preload.href=HERO_LOGO_URL;
    preload.setAttribute('fetchpriority','high');
    preload.setAttribute('data-yc-mainpage-hero-preload','');
    ctx.scope.node(preload);document.head.appendChild(preload);
  }
  function updateHeroHeading(shadow){
    // Edit only the original main Hero heading. Never change the SIXSHOP header or other sections.
    const heading=Array.from(shadow.querySelectorAll('.hero h1, .yc-cover h1, h1'))
      .find(el=>/설계부터\s*공장\s*관리까지/.test(el.textContent||'') && /제조\s*현장을\s*하나로\s*연결합니다/.test(el.textContent||''));
    if(!heading)return;
    const hero=heading.closest('.hero,.yc-cover')||heading.parentElement;
    if(!hero)return;
    const logo=document.createElement('img');
    logo.className='yc-hero-heading-logo';
    logo.src=HERO_LOGO_URL;
    logo.fetchPriority='high';
    logo.alt='(주)YC코퍼레이션';
    logo.decoding='sync';
    // Remove the original small kicker including its underline/wrapper.
    // Match text nodes rather than element.textContent so nested spans still work.
    const oldKickerNodes=[];
    const walker=document.createTreeWalker(hero,NodeFilter.SHOW_TEXT);
    let textNode;
    const normalized=text=>(text||'').replace(/[\s·∙・.\-]/g,'').toUpperCase();
    while((textNode=walker.nextNode())){
      if(normalized(textNode.nodeValue)!=='DXAXROBOT')continue;
      const parent=textNode.parentElement;
      if(!parent||parent.closest('h1,h2,h3,a,button'))continue;
      let wrapper=parent;
      while(wrapper.parentElement&&wrapper.parentElement!==hero){
        const candidate=wrapper.parentElement;
        if(normalized(candidate.textContent)!=='DXAXROBOT'||candidate.matches('a,button'))break;
        wrapper=candidate;
      }
      oldKickerNodes.push(wrapper);
    }
    oldKickerNodes.forEach(el=>el.remove());
    const brand=document.createElement('div');
    brand.className='yc-hero-brandmark';
    brand.appendChild(logo);
    heading.before(brand);
    // Remove the original two-line explanatory copy; leave the CTA links unchanged.
    const desc=Array.from(hero.querySelectorAll('p,span,div')).filter(el=>
      /설계\s*소프트웨어와\s*로봇\s*자동화/.test(el.textContent||'') &&
      /현장에\s*필요한\s*솔루션을\s*연결하고\s*구축합니다/.test(el.textContent||''))
      .find(el=>!Array.from(el.children).some(child=>
        /설계\s*소프트웨어와\s*로봇\s*자동화/.test(child.textContent||'') &&
        /현장에\s*필요한\s*솔루션을\s*연결하고\s*구축합니다/.test(child.textContent||'')));
    if(desc&&!desc.querySelector('a,button'))desc.remove();
    heading.classList.add('yc-hero-new-title');
    heading.replaceChildren();
    const lines=[
      ['yc-hero-new-intro','디자인 - 설계 - 제조 - 경영 - 유통을 연결하는'],
      ['yc-hero-new-emphasis','DX · AX · ROBOT'],
      ['yc-hero-new-sub','시스템 개발']
    ];
    lines.forEach(([className,value])=>{const line=document.createElement('span');line.className=className;line.textContent=value;heading.appendChild(line)});
    const scoped=document.createElement('style');
    scoped.textContent=`
      .yc-hero-brandmark{display:flex;flex-direction:column;align-items:center;gap:14px;width:max-content;max-width:90%;margin:0 auto 32px}\n      .yc-hero-brandmark:after{content:'';display:block;width:min(340px,78vw);max-width:110%;height:2px;background:rgba(255,255,255,.85);border-radius:2px}\n      .yc-hero-heading-logo{display:block;width:clamp(185px,18vw,265px);max-width:100%;height:auto;object-fit:contain}
      .yc-hero-new-title{display:flex!important;flex-direction:column;align-items:center;text-align:center;gap:12px;margin:0 auto!important;max-width:1200px;line-height:1.1!important}
      .yc-hero-new-title span{display:block;max-width:100%;white-space:normal}
      .yc-hero-new-title .yc-hero-new-intro{font-size:clamp(21px,2.1vw,37px);font-weight:400;line-height:1.35;letter-spacing:-.045em;color:#fff;text-shadow:0 2px 8px rgba(0,10,45,.65)}
      .yc-hero-new-title .yc-hero-new-emphasis{font-size:clamp(44px,5.5vw,94px);font-weight:850;line-height:1.08;letter-spacing:-.045em;white-space:nowrap;color:#fff;text-shadow:0 3px 14px rgba(0,10,45,.58)}
      .yc-hero-new-title .yc-hero-new-sub{font-size:clamp(26px,3vw,51px);font-weight:720;line-height:1.2;color:#fff;letter-spacing:-.05em;text-shadow:0 2px 10px rgba(0,10,45,.55)}
      @media(max-width:780px){.yc-hero-heading-logo{width:min(215px,58vw);margin-bottom:22px}.yc-hero-new-title{gap:9px}.yc-hero-new-title .yc-hero-new-intro{font-size:clamp(17px,4.1vw,23px)}.yc-hero-new-title .yc-hero-new-emphasis{font-size:clamp(30px,8vw,58px);letter-spacing:-.055em}.yc-hero-new-title .yc-hero-new-sub{font-size:clamp(24px,5.8vw,37px)}}
      @media(max-width:380px){.yc-hero-new-title .yc-hero-new-emphasis{font-size:8vw}}
    `;
    shadow.appendChild(scoped);
  }

  prioritizeHeroLogo();
  if(!window.__YC_MAINPAGE_FY27_HTML)await loadScript(ctx.route.payloadUrl);
  ctx.scope.assertActive();
  if(typeof window.__YC_MAINPAGE_FY27_HTML!=='string'||!window.__YC_MAINPAGE_FY27_HTML)throw new Error('Main page payload missing');
  const {host:root,content:shadow}=ctx.root(true);
  root.style.cssText='display:block;width:100%;max-width:100%;min-width:0;overflow-x:clip;visibility:hidden';
  await ctx.scope.stylesheetReady(ctx.route.originalStyleUrl,shadow);
  ctx.scope.assertActive();
  const body=document.createElement('div');body.innerHTML=window.__YC_MAINPAGE_FY27_HTML;
  shadow.append(body);updateHeroHeading(shadow);
  const hidden=new WeakSet();
  const hideExistingPageSections=()=>{
    if(ctx.signal.aborted)return;
    for(const el of Array.from(ctx.page.children)){
      if(el===root||hidden.has(el))continue;
      hidden.add(el);ctx.scope.hide(el);
    }
  };
  hideExistingPageSections();
  ctx.scope.observe(ctx.page,hideExistingPageSections,{childList:true});
  root.style.visibility='visible';
  storeIncomingUtms();updateFormLinks(shadow);
  initInteractions(shadow,root);
  return {update(){storeIncomingUtms();updateFormLinks(shadow);}};
}};
})(window);
