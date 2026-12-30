/* Phase 7: original institution education content, embed and fallback retained. */
(function(global){
'use strict';
const adapters=global.YCSiteAdapters||(global.YCSiteAdapters={});
adapters['yc-education']={lifecycleVersion:1,async mount(ctx){
  const base='https://changgyupark.github.io/yc-sme/site-core/runtime/';
  const parts=await Promise.all(ctx.route.htmlParts.map(async part=>{
    const response=await fetch(new URL(part.path,base).href,{signal:ctx.signal});
    if(!response.ok)throw new Error('Landing asset HTTP '+response.status+': '+part.path);
    return response.text();
  }));
  ctx.scope.assertActive();
  await ctx.scope.stylesheetReady(ctx.route.styleUrl);
  const {content:root}=ctx.root();
  root.className='has-js';
  root.innerHTML=parts.join('');
  ctx.scope.hide(ctx.page);
  const frames=[...root.querySelectorAll('iframe[src*="forms.monday.com"]')].map(e=>[e,e.getAttribute('src')]);
  const anchors=[...root.querySelectorAll('a[href*="wkf.ms/3UAvWR6"]')].map(e=>[e,e.getAttribute('href')]);
  const form='https://forms.monday.com/forms/a03e8949eb33dfdafdfb836d97caf4d6?r=use1';
  function update(){
    const keys=ctx.route.utmKeys.filter(k=>typeof ctx.utm[k]==='string');
    const withUtm=raw=>{
      const url=new URL(raw);
      keys.forEach(k=>url.searchParams.set(k,ctx.utm[k]));
      return url.href;
    };
    for(const [e,raw]of frames){
      const src=keys.length?withUtm(raw):raw;
      if(e.getAttribute('src')!==src)e.setAttribute('src',src);
    }
    for(const [e,raw]of anchors){
      // Legacy redirects tagged links to the full WorkForms URL, preserving r=use1.
      const href=keys.length?withUtm(form):raw;
      if(e.getAttribute('href')!==href)e.setAttribute('href',href);
    }
  }
  update();
  ctx.scope.listen(root,'click',e=>{
    const a=e.target.closest?.('a');
    if(a&&anchors.some(([link])=>link===a)){ctx.refreshLinks();update();}
  },true);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if('IntersectionObserver' in window&&!reduced){
    const observer=new IntersectionObserver((entries,io)=>{
      entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');io.unobserve(e.target);}});
    },{threshold:.08,rootMargin:'0px 0px -32px 0px'});
    ctx.scope.cleanup(()=>observer.disconnect());
    root.querySelectorAll('.reveal').forEach(e=>observer.observe(e));
  }else root.querySelectorAll('.reveal').forEach(e=>e.classList.add('is-visible'));
  return {update};
}};
})(window);
