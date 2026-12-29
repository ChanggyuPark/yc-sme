/* Phase 5 candidate from pinned original yc-fusion. Original HTML, styles and page behavior retained. */
(function(global){
'use strict';
const adapters=global.YCSiteAdapters||(global.YCSiteAdapters={});
adapters["yc-fusion"]={lifecycleVersion:1,async mount(ctx){
const sourceUrl='https://changgyupark.github.io/yc-fusion/';
const parts=await Promise.all(ctx.route.sourceAssets.map(async asset=>{
 const url=new URL(asset.path+'?v=20261113-01',sourceUrl);
 const response=await fetch(url.href,{signal:ctx.signal});
 if(!response.ok)throw new Error('Landing asset HTTP '+response.status+': '+asset.path);
 return response.text();
}));
ctx.scope.assertActive();
await ctx.scope.stylesheetReady(ctx.route.styleUrl);
const {content:root}=ctx.root();
root.innerHTML=parts.join('');
ctx.scope.hide(ctx.page);
ctx.scope.class(document.body,'yc-fusion-route-active');
  function setFormTracking(root) {
    ctx.refreshLinks();const utm=ctx.utm;
    root.querySelectorAll('a[href]').forEach(a => {
      const raw = a.getAttribute('href');
      if (!raw) return;
      if (/^https?:\/\//i.test(raw)) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      let u;
      try { u = new URL(raw, location.href); } catch (_) { return; }
      if (u.hostname !== 'forms.monday.com') return;
      if (!a.dataset.originalFormHref) a.dataset.originalFormHref = raw;
      try { u = new URL(a.dataset.originalFormHref, location.href); } catch (_) { return; }
      ctx.route.utmKeys.forEach(k => { if (utm[k]) u.searchParams.set(k, utm[k]); });
      a.href = u.toString();
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    });
  }
  function animate(root) {
    if (!('IntersectionObserver' in window) ||
        (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('enter');
          observer.unobserve(entry.target);
        }
      });
    }, {threshold: 0.13});
    ctx.scope.cleanup(()=>observer.disconnect());
    root.querySelectorAll('.section .title, .card, .rolegrid article, .gallery article, .social a, .extension-grid article, .why-support article, .workcell').forEach(el => observer.observe(el));
  }
setFormTracking(root);
animate(root);
ctx.scope.listen(root,'click',ev=>{
 const a=ev.target.closest?.('a[href]');
 if(a&&a.getAttribute('href')?.includes('forms.monday.com'))setFormTracking(root);
},true);
return {update(){setFormTracking(root);}};
}};
})(window);

