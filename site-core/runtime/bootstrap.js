/* Explicit pilot entry. Remove the three migrated legacy HEAD pairs before use. */
(function(w){
 'use strict';
 const script=w.document.currentScript,KEY='__YC_SITE_PILOT_BOOT__';
 function error(message){const e=message instanceof Error?message:new Error(message);w.console.error('[YC site pilot]',e);return e;}
 function assetLoader(base){
  const pending=new Map();
  return function load(relative,signal){
   const url=new w.URL(relative,base).href;
   if(!pending.has(url))pending.set(url,new Promise((resolve,reject)=>{
    const tag=w.document.createElement('script');tag.src=url;tag.async=true;
    let timer;
    function finish(e){w.clearTimeout(timer);tag.onload=tag.onerror=null;tag.remove();if(e){pending.delete(url);reject(e);}else resolve();}
    tag.onload=()=>finish();tag.onerror=()=>finish(new Error('Asset load failed: '+url));
    timer=w.setTimeout(()=>finish(new Error('Asset load timeout: '+url)),15000);
    w.document.head.append(tag);
   }));
   const task=pending.get(url);
   if(!signal)return task;
   if(signal.aborted)return Promise.reject(new w.DOMException('Route left','AbortError'));
   return new Promise((resolve,reject)=>{
    const abort=()=>{signal.removeEventListener('abort',abort);reject(new w.DOMException('Route left','AbortError'));};
    signal.addEventListener('abort',abort,{once:true});
    task.then(()=>{signal.removeEventListener('abort',abort);if(signal.aborted)abort();else resolve();},e=>{signal.removeEventListener('abort',abort);reject(e);});
   });
  };
 }
 async function start(config){
  if(w[KEY])return w[KEY].ready;
  const state={app:null,ready:null};w[KEY]=state;
  state.ready=(async()=>{
   const base=new w.URL('.',config.baseUrl),load=assetLoader(base);
   const controller=new w.AbortController();const timeout=w.setTimeout(()=>controller.abort(),15000);
   let all;
   try{const response=await w.fetch(new w.URL(config.manifestUrl||'manifest.json',base).href,{signal:controller.signal});if(!response.ok)throw new Error('Manifest HTTP '+response.status);all=await response.json();}
   finally{w.clearTimeout(timeout);}
   if(!Array.isArray(all))throw new Error('Invalid page manifest');
   const manifest=all.filter(r=>r.pilotEnabled===true&&r.hosts?.includes(w.location.hostname));
   if(!manifest.length)throw new Error('No enabled pilot pages for this hostname');
   // Fail before any adapter runs if migrated legacy scripts remain installed.
   for(const r of manifest){
    const legacy=new w.URL('https://changgyupark.github.io/'+r.id+'/'+r.js);
    if([...w.document.scripts].some(s=>{if(!s.src)return false;const u=new w.URL(s.src);return u.origin===legacy.origin&&u.pathname===legacy.pathname;}))throw new Error('Remove legacy HEAD script before pilot: '+r.id);
   }
   await load('core.js');
   if(!w.YCSiteCore?.install)throw new Error('Core registration missing');
   state.app=w.YCSiteCore.install({window:w,manifest,onError:error,loadAdapter:async(route,signal)=>{
    if(!route.adapterUrl)throw new Error('Adapter URL missing: '+route.id);
    await load(route.adapterUrl,signal);
    const adapter=w.YCSiteAdapters?.[route.id];
    if(adapter?.lifecycleVersion!==1)throw new Error('Adapter registration missing: '+route.id);
    return adapter;
   }});
   await state.app.ready();return state.app;
  })().catch(e=>{if(w[KEY]===state)delete w[KEY];throw error(e);});
  return state.ready;
 }
 w.YCSitePilot={start};
 // Loading the file alone is inert; only this explicit marker starts the pilot.
 if(script?.dataset.ycEnable==='pilot'){
  const config={baseUrl:script.src,manifestUrl:script.dataset.ycManifest||'manifest.json'};
  if(w.document.readyState==='loading')w.document.addEventListener('DOMContentLoaded',()=>start(config).catch(()=>{}),{once:true});
  else start(config).catch(()=>{});
 }
})(window);
