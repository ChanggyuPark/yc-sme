/* Phase 7: original HTML and CSS retained; shared lifecycle owns mount/cleanup. */
(function(global){
'use strict';
const adapters=global.YCSiteAdapters||(global.YCSiteAdapters={});
adapters['yc-digital-fabrication']={lifecycleVersion:1,async mount(ctx){
  const base='https://changgyupark.github.io/yc-sme/site-core/runtime/';
  const parts=await Promise.all(ctx.route.htmlParts.map(async part=>{
    const response=await fetch(new URL(part.path,base).href,{signal:ctx.signal});
    if(!response.ok)throw new Error('Landing asset HTTP '+response.status+': '+part.path);
    return response.text();
  }));
  ctx.scope.assertActive();
  await ctx.scope.stylesheetReady(ctx.route.styleUrl);
  const {content:root}=ctx.root();
  root.innerHTML=parts.join('');
  ctx.scope.hide(ctx.page);
  ctx.scope.class(document.body,'yc-digital-fabrication-route');
  const itemNodes=root.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    root.classList.add('motion-ready');
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },{threshold:0.08});
    ctx.scope.cleanup(()=>observer.disconnect());
    itemNodes.forEach(n=>observer.observe(n));
  }
  root.querySelectorAll('.iso-icon').forEach((el,i)=>{
    el.style.animationDelay=-(i%7)*0.63+'s';
  });
  const bar=root.querySelector('.reading-progress');
  const updateProgress=()=>{
    if(!bar||!root.isConnected||window.location.pathname.replace(/\/$/,'')!==ctx.route.paths[0])return;
    const scrollHeight=document.documentElement.scrollHeight-window.innerHeight;
    bar.style.width=(scrollHeight>0?window.scrollY/scrollHeight*100:0)+'%';
  };
  ctx.scope.listen(window,'scroll',updateProgress,{passive:true});
  ctx.scope.listen(window,'resize',updateProgress,{passive:true});
  updateProgress();
  const button=root.querySelector('.motion-toggle');
  if(button)ctx.scope.listen(button,'click',()=>{
    const paused=root.classList.toggle('motion-paused');
    button.setAttribute('aria-pressed',String(paused));
    button.textContent=paused?'모션 다시 재생':'모션 일시정지';
  });
  // No original external form. Only explicitly marked future links are eligible.
  function setLink(a){
    const raw=a.getAttribute('data-yc-original-href')||a.getAttribute('href');
    if(!raw)return;
    a.setAttribute('data-yc-original-href',raw);
    try{
      const url=new URL(raw,window.location.href);
      for(const k of ctx.route.utmKeys)if(typeof ctx.utm[k]==='string')url.searchParams.set(k,ctx.utm[k]);
      if(a.getAttribute('href')!==url.href)a.href=url.href;
    }catch{}
  }
  function update(){root.querySelectorAll('a[data-yc-utm-form]').forEach(setLink);}
  ctx.scope.listen(root,'click',e=>{
    const a=e.target.closest?.('a[data-yc-utm-form]');
    if(a&&root.contains(a)){ctx.refreshLinks();setLink(a);}
  },true);
  update();
  return {update};
}};
})(window);
