/* Shared landing lifecycle. Adapters implement lifecycleVersion: 1. */
(function(global){
  'use strict';
  const INSTALL='__YC_SITE_CORE_VALIDATION__';
  const DEFAULT_UTM=['utm_source','utm_medium','utm_campaign','utm_content','utm_term'];
  const path=p=>p.length>1?p.replace(/\/$/,''):p;
  function resolve(win,manifest){
    const host=win.location.hostname,p=path(win.location.pathname);
    for(const r of manifest){
      if(!r.hosts.includes(host)||!r.paths.some(x=>path(x)===p))continue;
      const page=win.document.getElementById(r.pageId);
      if(page&&(!r.requireActive||page.classList.contains('page-opened')))return {route:r,page};
    }
    return null;
  }
  function scope(win,signal){
    let disposed=false;const cleaners=[];
    const live=()=>{if(disposed||signal.aborted)throw new win.DOMException('Route left','AbortError');};
    const own=fn=>{live();cleaners.push(fn);return fn;};
    return {
      assertActive:live,
      cleanup:own,
      node(node){live();own(()=>node.remove());return node;},
      listen(target,event,fn,options){live();target.addEventListener(event,fn,options);own(()=>target.removeEventListener(event,fn,options));},
      interval(fn,ms){live();const id=win.setInterval(fn,ms);own(()=>win.clearInterval(id));return id;},
      timeout(fn,ms){live();const id=win.setTimeout(fn,ms);own(()=>win.clearTimeout(id));return id;},
      observe(target,fn,options){live();const o=new win.MutationObserver(fn);o.observe(target,options);own(()=>o.disconnect());return o;},
      hide(node){live();const v=node.style.getPropertyValue('display'),p=node.style.getPropertyPriority('display');node.style.setProperty('display','none','important');own(()=>{if(v)node.style.setProperty('display',v,p);else node.style.removeProperty('display');});},
      class(node,name){live();const was=node.classList.contains(name);node.classList.add(name);if(!was)own(()=>node.classList.remove(name));},
      stylesheet(href,target=win.document.head){live();const e=win.document.createElement('link');e.rel='stylesheet';e.href=href;this.node(e);target.append(e);return e;},
      stylesheetReady(href,target=win.document.head,timeoutMs=10000){
        live();const e=win.document.createElement('link');e.rel='stylesheet';e.href=href;this.node(e);
        return new Promise((resolve,reject)=>{
          let settled=false,timer;
          const finish=error=>{if(settled)return;settled=true;win.clearTimeout(timer);e.onload=e.onerror=null;signal.removeEventListener('abort',abort);if(error)reject(error);else resolve(e);};
          const abort=()=>finish(new win.DOMException('Route left','AbortError'));
          e.onload=()=>finish();e.onerror=()=>finish(new Error('Stylesheet load failed: '+href));
          signal.addEventListener('abort',abort,{once:true});
          timer=win.setTimeout(()=>finish(new Error('Stylesheet load timeout: '+href)),timeoutMs);
          own(abort);target.append(e);
        });
      },
      root(route,page,shadow){
        live();if(win.document.getElementById(route.rootId))throw new Error('Unmanaged root already exists: '+route.rootId);
        const node=win.document.createElement(route.rootTag==='section'?'section':route.rootTag==='main'?'main':'div');node.id=route.rootId;node.dataset.ycCoreRoute=route.id;
        this.node(node);if(route.rootPlacement==='inside')page.append(node);else if(route.rootPlacement==='after')page.after(node);else page.before(node);return {host:node,content:shadow?node.attachShadow({mode:'open'}):node};
      },
      dispose(){if(disposed)return;disposed=true;for(const fn of cleaners.splice(0).reverse()){try{fn();}catch{}}}
    };
  }
  function captureUtm(win,route){
    const keys=route.utmKeys||DEFAULT_UTM,key=route.utmKey||'yc-site-core:'+route.id+':utm';
    // ENCY Archive originally stores nonempty query-string fields (including utm_id), not JSON.
    if(route.utmMode==='latest-querystring-nonempty'){
      const incoming=new win.URLSearchParams(win.location.search),fresh=new win.URLSearchParams();
      for(const k of keys){const v=incoming.get(k);if(v)fresh.set(k,v);}
      let saved=fresh;
      try{if(fresh.size)win.sessionStorage.setItem(key,fresh.toString());else saved=new win.URLSearchParams(win.sessionStorage.getItem(key)||'');}catch{}
      return Object.fromEntries(keys.filter(k=>saved.has(k)).map(k=>[k,saved.get(k)]));
    }
    let saved={};try{const x=JSON.parse(win.sessionStorage.getItem(key)||'{}');if(x&&typeof x==='object'&&!Array.isArray(x))saved=x;}catch{}
    const incoming=new win.URLSearchParams(win.location.search),fresh={};
    // Opt-in legacy attribution contracts. Existing routes keep their policy.
    if(route.utmMode==='first-sitewide'){
      const initial=Object.fromEntries(keys.map(k=>[k,String(incoming.get(k)||'').trim()]));
      try{
        const raw=win.sessionStorage.getItem(key);
        if(!raw&&Object.values(initial).some(Boolean)){win.sessionStorage.setItem(key,JSON.stringify(initial));saved=initial;}
      }catch{}
      return Object.fromEntries(keys.map(k=>[k,String(saved[k]||'')]));
    }
    // ENCY education preserves earlier fields when the next URL supplies only some keys.
    if(route.utmMode==='merge-explicit'){
      for(const k of keys)if(incoming.has(k))fresh[k]=incoming.get(k);
      if(Object.keys(fresh).length){saved={...saved,...fresh};try{win.sessionStorage.setItem(key,JSON.stringify(saved));}catch{}}
      return Object.fromEntries(keys.filter(k=>Object.hasOwn(saved,k)).map(k=>[k,saved[k]]));
    }
    if(route.utmMode==='latest-explicit'){
      for(const k of keys)if(incoming.has(k))fresh[k]=incoming.get(k);
      if(Object.keys(fresh).length){saved=fresh;try{win.sessionStorage.setItem(key,JSON.stringify(saved));}catch{}}
      return Object.fromEntries(keys.filter(k=>Object.hasOwn(saved,k)).map(k=>[k,saved[k]]));
    }
    if(route.utmMode==='latest-nonempty-value'){
      for(const k of keys){const v=incoming.get(k);if(v)fresh[k]=v;}
      if(Object.keys(fresh).length){saved=fresh;try{win.sessionStorage.setItem(key,JSON.stringify(saved));}catch{}}
      return Object.fromEntries(keys.filter(k=>typeof saved[k]==='string'&&saved[k]).map(k=>[k,saved[k]]));
    }
    if(route.utmMode==='latest-nonempty-presence'){
      for(const k of keys){const v=incoming.get(k);if(v)fresh[k]=v;}
      if(keys.some(k=>incoming.has(k))){saved=fresh;try{win.sessionStorage.setItem(key,JSON.stringify(saved));}catch{}}
      return Object.fromEntries(keys.filter(k=>typeof saved[k]==='string'&&saved[k]).map(k=>[k,saved[k]]));
    }
    for(const k of keys){const v=incoming.get(k);if(v!==null&&v.trim())fresh[k]=v;}
    if(Object.keys(fresh).length||(route.utmResetOnPresence===true&&keys.some(k=>incoming.has(k)))){saved=fresh;try{win.sessionStorage.setItem(key,JSON.stringify(saved));}catch{}}
    return Object.fromEntries(keys.filter(k=>typeof saved[k]==='string'&&saved[k]).map(k=>[k,saved[k]]));
  }
  function formUrl(win,route,raw,utm){
    let u;try{u=new win.URL(raw,win.location.href);}catch{return raw;}
    if(!/^https?:$/.test(u.protocol))return raw;
    const host=u.hostname;
    const monday=host==='forms.monday.com'||host.endsWith('.forms.monday.com');
    const short=host==='wkf.ms';
    const additional=(route.additionalForms||[]).some(f=>host===f.host&&u.pathname.startsWith(f.pathPrefix));
    if(!monday&&!short&&!additional)return raw;
    const keys=route.utmKeys||DEFAULT_UTM,has=Object.keys(utm).length>0;
    for(const k of keys){if(Object.hasOwn(utm,k))u.searchParams.set(k,utm[k]);else if(has||u.searchParams.get(k)==='')u.searchParams.delete(k);}
    return u.href;
  }
  function metadata(win,route){
    const doc=win.document,s=route.seo||{},operations=[];
    function apply(selector,tag,attrs,text){
      const originals=[...doc.head.querySelectorAll(selector)];
      const snapshots=originals.map(e=>({e,attrs:[...e.attributes].map(a=>[a.name,a.value]),text:e.textContent}));
      const first=originals[0]||doc.createElement(tag);if(!first.isConnected)doc.head.append(first);
      for(const e of originals.slice(1))e.remove();
      for(const [k,v]of Object.entries(attrs||{}))first.setAttribute(k,v);
      if(text!==undefined)first.textContent=text;
      const signature=first.outerHTML;
      operations.push(()=>{
        // Sixshop may have already set the next page's metadata. Preserve its update.
        if(first.outerHTML!==signature)return;
        const current=[...doc.head.querySelectorAll(selector)];
        if(current.some(e=>e!==first))return;
        first.remove();
        for(const old of snapshots){for(const a of [...old.e.attributes])old.e.removeAttribute(a.name);for(const [k,v]of old.attrs)old.e.setAttribute(k,v);old.e.textContent=old.text;doc.head.append(old.e);}
      });
    }
    if(s.title)apply('title','title',{},s.title);
    if(s.description)apply('meta[name="description"]','meta',{name:'description',content:s.description});
    if(s.keywords)apply('meta[name="keywords"]','meta',{name:'keywords',content:s.keywords});
    const canonical=s.canonical||route.canonical;
    if(canonical){apply('link[rel="canonical"]','link',{rel:'canonical',href:canonical});apply('meta[property="og:url"]','meta',{property:'og:url',content:canonical});}
    if(s.title)apply('meta[property="og:title"]','meta',{property:'og:title',content:s.title});
    if(s.description)apply('meta[property="og:description"]','meta',{property:'og:description',content:s.description});
    if(s.image)apply('meta[property="og:image"]','meta',{property:'og:image',content:s.image});
    // Existing Organization and analytics/authentication tags are kept.
    if(canonical&&s.title){
      const e=doc.createElement('script');e.type='application/ld+json';e.dataset.ycCoreJsonld=route.id;
      e.textContent=JSON.stringify({'@context':'https://schema.org','@type':'WebPage','@id':canonical+'#webpage',url:canonical,name:s.title,...(s.description?{description:s.description}:{})});
      doc.head.append(e);operations.push(()=>e.remove());
    }
    return ()=>{for(const restore of operations.reverse())restore();};
  }
  function install(options){
    const win=options.window||global;
    if(win[INSTALL])return win[INSTALL];
    const manifest=options.manifest,loadAdapter=options.loadAdapter;
    if(!Array.isArray(manifest)||typeof loadAdapter!=='function')throw new TypeError('manifest and lifecycle adapter loader required');
    let current=null,blocked=null,timer=null,version=0,stopped=false,wait=Promise.resolve();
    const errors=[],requests=[];
    let lastSitewideSearch=null;
    const firstTouchRoutes=manifest.filter(r=>r.utmMode==='first-sitewide'&&r.hosts.includes(win.location.hostname));
    function report(e){if(e?.name==='AbortError')return;errors.push(String(e?.message||e));options.onError?.(e);}
    function teardown(){
      if(!current)return;const old=current;current=null;old.controller.abort();
      try{old.instance?.destroy?.();}catch(e){report(e);}
      old.restoreMeta?.();old.scope.dispose();
    }
    function valid(record){return !stopped&&current===record&&!record.controller.signal.aborted;}
    function sync(){
      if(stopped)return wait;
      if(lastSitewideSearch!==win.location.search){
        lastSitewideSearch=win.location.search;
        const seen=new Set();
        for(const r of firstTouchRoutes){if(seen.has(r.utmKey))continue;seen.add(r.utmKey);captureUtm(win,r);}
      }
      const desired=resolve(win,manifest);
      if(desired&&blocked?.route===desired.route&&blocked.page===desired.page)return wait;
      if(!desired||blocked?.route!==desired.route||blocked.page!==desired.page)blocked=null;
      if(desired&&current?.route===desired.route&&current.page===desired.page&&current.ready&&current.host&&!current.host.isConnected){++version;teardown();}
      if(desired&&current?.route===desired.route&&current.page===desired.page){
        if(current.search!==win.location.search){current.search=win.location.search;current.utm=captureUtm(win,current.route);current.refresh?.();try{current.instance?.update?.(current.context);}catch(e){report(e);}}
        return wait;
      }
      ++version;teardown();if(!desired){wait=Promise.resolve();return wait;}
      const {route,page}=desired,controller=new win.AbortController();
      const record={route,page,controller,scope:scope(win,controller.signal),search:win.location.search,utm:captureUtm(win,route),instance:null,restoreMeta:null};
      current=record;requests.push(route.id);
      const originals=new WeakMap();let mountedRoot=null;
      const refresh=()=>{
        if(!valid(record)||!mountedRoot)return;
        // A click can arrive before the polling loop sees a changed query.
        if(record.search!==win.location.search){record.search=win.location.search;record.utm=captureUtm(win,route);}
        if(route.formLinkMode==='adapter')return; // Preserve route-specific prefills and original URL rules.
        for(const e of mountedRoot.querySelectorAll('a[href],iframe[src]')){
          const attr=e.tagName==='IFRAME'?'src':'href';if(!originals.has(e))originals.set(e,e.getAttribute(attr));
          const next=formUrl(win,route,originals.get(e),record.utm);if(e.getAttribute(attr)!==next)e.setAttribute(attr,next);
        }
      };
      const context={route,page,scope:record.scope,signal:controller.signal,get utm(){return record.utm;},
        root(shadow=false){const r=record.scope.root(route,page,shadow);mountedRoot=r.content;record.host=r.host;record.scope.listen(mountedRoot,'click',()=>refresh(),true);return r;},
        refreshLinks:refresh};
      record.context=context;record.refresh=refresh;
      wait=Promise.resolve().then(()=>loadAdapter(route,controller.signal)).then(async adapter=>{
        if(!valid(record))return;
        if(adapter?.lifecycleVersion!==1||typeof adapter.mount!=='function')throw new Error('Adapter conversion required: '+route.id);
        const instance=await adapter.mount(context);
        if(!valid(record)){instance?.destroy?.();record.scope.dispose();return;}
        record.instance=instance||{};record.ready=true;refresh();record.restoreMeta=metadata(win,route);
      }).catch(e=>{if(valid(record)){blocked={route,page};teardown();}report(e);});
      return wait;
    }
    const app={sync,retry(){blocked=null;return sync();},ready:()=>wait,destroy(){if(stopped)return;stopped=true;++version;teardown();if(timer!==null)win.clearInterval(timer);win.removeEventListener('popstate',sync);win.removeEventListener('pageshow',sync);if(win[INSTALL]===app)delete win[INSTALL];},
      inspect:()=>({active:current?.route.id||null,requests:[...requests],errors:[...errors],generation:version})};
    win[INSTALL]=app;
    win.addEventListener('popstate',sync);win.addEventListener('pageshow',sync);
    timer=win.setInterval(sync,options.intervalMs||300);sync();return app;
  }
  global.YCSiteCore={install,resolve,captureUtm,formUrl};
})(window);



