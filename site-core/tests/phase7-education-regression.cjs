/* Isolated Playwright comparison: all external resources mocked, no live forms submitted. */
const {chromium}=require('playwright');
const {PNG}=require('pngjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const runtime=path.join(__dirname,'../runtime');
const rows=require('../runtime/manifest.phase7.json').slice(-2);
const legacy=process.env.PHASE7_LEGACY_DIR||path.join(__dirname,'../../legacy');
const output=process.env.PHASE7_ARTIFACT_DIR||path.join(process.cwd(),'phase7-results');
fs.mkdirSync(output,{recursive:true});
const base='https://changgyupark.github.io/yc-sme/site-core/runtime/';
const first='?utm_source=first&utm_campaign=launch',second='?utm_source=&utm_medium=second';
const img=new PNG({width:320,height:180});img.data.fill(200);const image=PNG.sync.write(img);
const sha=b=>crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
function original(r,file,expected){const b=fs.readFileSync(path.join(legacy,r.id,file));assert.equal(sha(b),expected);return b;}
const fixture=r=>'<html><head><meta charset="utf-8"><title>Original</title><meta name="description" content="Native"></head><body><header id="siteHeader">Existing header</header><div id="pageRoot"><div id="'+r.pageId+'" class="page-opened" style="color:rgb(2, 3, 4)"><p>Sixshop placeholder</p></div></div><footer id="siteFooter">Existing footer</footer></body></html>';
async function setup(browser,r,viewport,candidate,query=first){
  const css=original(r,r.css,r.sourceCssBlob);
  const parts=new Map(r.htmlParts.map(x=>{const b=fs.readFileSync(path.join(runtime,x.path));assert.equal(sha(b),x.sha);return [x.path,b]}));
  const context=await browser.newContext({viewport,deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
  const page=await context.newPage(),errors=[],externalRequests=[];
  page.on('pageerror',e=>errors.push(e.message));
  await context.route('**/*',async intercepted=>{
    const req=intercepted.request(),url=new URL(req.url());
    if(req.isNavigationRequest()&&req.frame()===page.mainFrame()&&url.hostname===r.hosts[0])return intercepted.fulfill({contentType:'text/html',body:fixture(r)});
    if(url.href===r.styleUrl)return intercepted.fulfill({contentType:'text/css',body:css});
    if(url.href.startsWith(base)){
      const rel=url.pathname.slice(new URL(base).pathname.length);
      const body=parts.get(rel)||(['bootstrap.js','core.js','manifest.phase7.json',r.adapterUrl].includes(rel)?fs.readFileSync(path.join(runtime,rel)):null);
      if(body)return intercepted.fulfill({body,contentType:rel.endsWith('.js')?'application/javascript':rel.endsWith('.json')?'application/json':'text/plain; charset=utf-8',headers:{'access-control-allow-origin':'*'}});
    }
    if(req.method()!=='GET'){externalRequests.push(req.method());return intercepted.abort();}
    if(req.isNavigationRequest()&&req.frame()!==page.mainFrame())return intercepted.fulfill({contentType:'text/html',body:'<html><body></body></html>'});
    if(req.resourceType()==='image')return intercepted.fulfill({contentType:'image/png',body:image});
    if(req.resourceType()==='stylesheet')return intercepted.fulfill({contentType:'text/css',body:''});
    return intercepted.abort();
  });
  await page.goto('https://'+r.hosts[0]+r.paths[0]+query);
  if(candidate){
    await page.evaluate(src=>{const s=document.createElement('script');s.src=src;s.dataset.ycEnable='pilot';s.dataset.ycManifest='manifest.phase7.json';document.head.append(s);},base+'bootstrap.js');
    await page.waitForFunction(()=>!!window.__YC_SITE_PILOT_BOOT__?.app);
    await page.evaluate(async()=>{window.__qaApp=window.__YC_SITE_PILOT_BOOT__.app;await window.__YC_SITE_PILOT_BOOT__.ready;});
  }else{
    await page.addStyleTag({url:r.styleUrl});
    await page.addScriptTag({content:original(r,r.js,r.sourceBlob).toString('utf8')});
  }
  const root=page.locator('#'+r.rootId);
  await root.waitFor({state:'visible'});
  assert.equal(await page.locator('#siteHeader').isVisible(),true);
  assert.equal(await page.locator('#siteFooter').isVisible(),true);
  assert.equal(await page.locator('#'+r.pageId).isVisible(),false);
  await page.evaluate(async()=>{
    for(const image of document.images)image.loading='eager';
    await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));
    await document.fonts.ready;
  });
  return {context,page,root,errors,externalRequests};
}
async function settle(page,y){
  await page.evaluate(async y=>{
    window.scrollTo({top:y,behavior:'instant'});
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  },y);
}
async function layout(s){
  await settle(s.page,0);
  return s.root.evaluate(root=>({
    height:root.getBoundingClientRect().height,width:root.getBoundingClientRect().width,
    text:root.innerText,
    geometry:[...root.querySelectorAll('section,h1,h2,h3,img,a,iframe,button')].map(e=>{
      const r=e.getBoundingClientRect();
      return [e.tagName,e.id,e.getAttribute('href'),e.getAttribute('title'),...['x','y','width','height'].map(k=>Math.round(r[k]*100)/100)];
    }),
    images:[...root.querySelectorAll('img')].map(e=>[e.alt,e.naturalWidth,e.naturalHeight]),
  }));
}
function comparePixels(old,next,label){
  const a=PNG.sync.read(old),b=PNG.sync.read(next);
  fs.writeFileSync(path.join(output,label+'-legacy.png'),old);
  fs.writeFileSync(path.join(output,label+'-candidate.png'),next);
  assert.equal(a.width,b.width);assert.equal(a.height,b.height);
  if(a.data.equals(b.data))return;
  const diff=new PNG({width:a.width,height:a.height});let count=0;
  for(let i=0;i<a.data.length;i+=4){
    if(a.data.readUInt32LE(i)!==b.data.readUInt32LE(i)){count++;diff.data.set([255,0,0,255],i);}
    else diff.data.set([0,0,0,255],i);
  }
  fs.writeFileSync(path.join(output,label+'-diff.png'),PNG.sync.write(diff));
  assert.equal(count,0,label+' pixel difference');
}
async function visuals(a,b,label){
  assert.deepEqual(await layout(a),await layout(b),'full-page text, element positions, dimensions and images');
  const scrollMax=await a.page.evaluate(()=>document.documentElement.scrollHeight-innerHeight);
  for(const [name,y] of [['top',0],['mid',Math.floor(scrollMax/2)],['end',scrollMax]]){
    await settle(a.page,y);await settle(b.page,y);
    comparePixels(await a.page.screenshot({animations:'disabled',caret:'hide'}),await b.page.screenshot({animations:'disabled',caret:'hide'}),label+'-'+name);
  }
  await settle(a.page,0);await settle(b.page,0);
}
async function links(s){
  return s.root.locator('a[href],iframe[src]').evaluateAll(es=>es.map(e=>({tag:e.tagName,href:e.getAttribute('href'),src:e.getAttribute('src'),target:e.getAttribute('target'),rel:e.getAttribute('rel')})));
}
async function digital(s,r){
  const button=s.root.locator('.motion-toggle');
  await button.click();assert.equal(await button.getAttribute('aria-pressed'),'true');
  assert.equal(await s.root.evaluate(e=>e.classList.contains('motion-paused')),true);
  await button.click();assert.equal(await button.getAttribute('aria-pressed'),'false');
  const initial=await links(s);
  assert.equal(initial.some(x=>/forms\.monday\.com|wkf\.ms/.test(x.href||x.src||'')),false);
  assert.ok(initial.some(x=>x.href?.startsWith('mailto:')));
  // Only an explicitly marked future form link can be decorated. The real page has none.
  const marked=await s.root.evaluate(root=>{
    const a=document.createElement('a');a.href='https://forms.monday.com/forms/qa-dummy?r=use1';a.dataset.ycUtmForm='';
    a.addEventListener('click',e=>e.preventDefault());root.append(a);a.click();
    const href=a.href;a.remove();return href;
  });
  const u=new URL(marked);assert.equal(u.searchParams.get('r'),'use1');assert.equal(u.searchParams.get('utm_source'),'first');assert.equal(u.searchParams.get('utm_campaign'),'launch');
  assert.deepEqual(await links(s),initial);
  return {initial,marked};
}
function assertEducationForms(items,expected){
  const frames=items.filter(x=>x.tag==='IFRAME'&&x.src?.includes('forms.monday.com'));
  const forms=items.filter(x=>x.tag==='A'&&x.href?.includes('forms.monday.com/forms/a03e8949eb33dfdafdfb836d97caf4d6'));
  assert.equal(frames.length,1);assert.equal(forms.length,2);
  for(const x of [...frames,...forms]){
    const u=new URL(x.src||x.href);assert.equal(u.searchParams.get('r'),'use1');
    for(const k of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']){
      assert.equal(u.searchParams.has(k),Object.hasOwn(expected,k));if(Object.hasOwn(expected,k))assert.equal(u.searchParams.get(k),expected[k]);
    }
  }
  assert.ok(items.some(x=>x.href?.startsWith('https://drive.google.com/')));
  assert.ok(items.some(x=>x.href?.startsWith('tel:')));
}
async function nav(s,r,url,candidate,mounted){
  await s.page.evaluate(({url,candidate})=>{history.pushState({},'',url);if(candidate)return window.__qaApp.sync();},{url,candidate});
  await s.root.waitFor({state:mounted?'visible':'detached'});
}
async function lifecycle(s,r,candidate){
  await nav(s,r,'/__native',candidate,false);
  assert.equal(await s.page.locator('#'+r.pageId).isVisible(),true);
  assert.equal(await s.page.locator('#'+r.pageId).evaluate(e=>e.style.color),'rgb(2, 3, 4)');
  assert.equal(await s.page.locator('body').evaluate(e=>e.classList.contains('yc-digital-fabrication-route')),false);
  if(candidate){
    assert.equal(await s.page.locator('link[href="'+r.styleUrl+'"]').count(),0);
    assert.equal(await s.page.title(),'Original');assert.equal(await s.page.locator('[data-yc-core-jsonld]').count(),0);
    // Correct pathname without active original page must not mount.
    await s.page.evaluate(r=>{document.getElementById(r.pageId).classList.remove('page-opened');history.pushState({},'',r.paths[0]);return window.__qaApp.sync();},r);
    assert.equal(await s.root.count(),0);
    await s.page.evaluate(r=>{document.getElementById(r.pageId).classList.add('page-opened');history.pushState({},'',r.paths[0]+r._testQuery);return window.__qaApp.sync();},{...r,_testQuery:second});
    await s.root.waitFor({state:'visible'});
    assert.equal(await s.page.locator('link[href="'+r.styleUrl+'"]').count(),1);
    assert.equal(await s.page.title(),r.seo.title);assert.equal(await s.page.locator('meta[name=description]').count(),1);
    assert.equal(await s.page.locator('meta[name=description]').getAttribute('content'),r.seo.description);
    assert.equal(await s.page.locator('link[rel=canonical]').getAttribute('href'),r.canonical);
    assert.equal(await s.page.locator('[data-yc-core-jsonld]').count(),1);
    assert.deepEqual(await s.page.evaluate(()=>window.__qaApp.inspect().errors),[]);
  }else await nav(s,r,r.paths[0]+second,false,true);
  assert.equal(await s.root.count(),1);
  const stored=await s.page.evaluate(k=>JSON.parse(sessionStorage.getItem(k)||'{}'),r.utmKey);
  assert.deepEqual(stored,{utm_source:'',utm_medium:'second'});
  if(r.id==='yc-education')assertEducationForms(await links(s),stored);
  const after=await links(s);
  if(candidate){
    // Central lifecycle additionally refreshes attribution on same-page query changes.
    await s.page.evaluate(r=>{history.replaceState({},'',r.paths[0]+'?utm_content=next');return window.__qaApp.sync();},r);
    if(r.id==='yc-education')assertEducationForms(await links(s),{utm_content:'next'});
    await s.page.evaluate(()=>window.__qaApp.destroy());
    assert.equal(await s.root.count(),0);
    assert.equal(await s.page.locator('#'+r.pageId).isVisible(),true);
  }
  return after;
}
(async()=>{
  const browser=await chromium.launch({headless:true});const results=[];
  try{
    for(const r of rows)for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
      let old,next;const label=r.id+'-'+viewport.width;
      try{
        old=await setup(browser,r,viewport,false);next=await setup(browser,r,viewport,true);
        await visuals(old,next,label);
        if(r.id==='yc-digital-fabrication')assert.deepEqual(await digital(old,r),await digital(next,r));
        else{
          assertEducationForms(await links(old),{utm_source:'first',utm_campaign:'launch'});
          assert.deepEqual(await links(old),await links(next));
        }
        assert.deepEqual(await lifecycle(old,r,false),await lifecycle(next,r,true));
        assert.deepEqual([...old.errors,...next.errors,...old.externalRequests,...next.externalRequests],[]);
        console.log('PASS '+label);results.push({label,status:'pass'});
      }catch(e){
        console.error('FAIL '+label+': '+(e.stack||e.message));results.push({label,status:'fail',error:e.message});
        for(const [name,s]of [['legacy',old],['candidate',next]])if(s)await s.page.screenshot({path:path.join(output,label+'-'+name+'-failure.png'),animations:'disabled'}).catch(()=>{});
      }finally{await old?.context.close();await next?.context.close();}
    }
    // Fresh untagged entry preserves the original short-link fallback exactly.
    const r=rows.find(r=>r.id==='yc-education');
    let old,next;
    try{
      old=await setup(browser,r,{width:390,height:844},false,'');next=await setup(browser,r,{width:390,height:844},true,'');
      const l=await links(old);assert.deepEqual(l,await links(next));
      assert.equal(l.filter(x=>x.href==='https://wkf.ms/3UAvWR6').length,2);
      console.log('PASS education untagged original fallback');results.push({label:'education-untagged',status:'pass'});
    }catch(e){console.error(e.stack);results.push({label:'education-untagged',status:'fail',error:e.message});}
    finally{await old?.context.close();await next?.context.close();}
  }finally{await browser.close();fs.writeFileSync(path.join(output,'results.json'),JSON.stringify(results,null,2));}
  if(results.some(x=>x.status==='fail'))process.exitCode=1;
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
