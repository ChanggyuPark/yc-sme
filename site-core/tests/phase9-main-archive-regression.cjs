/* Pinned sources and isolated network; no live form submissions or spreadsheet writes. */
const {chromium}=require('playwright'),{PNG}=require('pngjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const runtime=path.join(__dirname,'../runtime'),rows=require('../runtime/manifest.phase9.json').slice(-2);
const legacy=process.env.PHASE9_LEGACY_DIR||path.join(__dirname,'../../legacy'),output=process.env.PHASE9_ARTIFACT_DIR||path.join(process.cwd(),'phase9-results');
fs.mkdirSync(output,{recursive:true});
const base='https://changgyupark.github.io/yc-sme/site-core/runtime/';
const first='?utm_source=qa&utm_campaign=phase9&utm_id=archive-id',second='?utm_source=&utm_medium=second';
const img=new PNG({width:320,height:180});img.data.fill(200);const image=PNG.sync.write(img);
const sha=b=>crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
function original(r,file,expected){const b=fs.readFileSync(path.join(legacy,r.id,file));assert.equal(sha(b),expected);return b;}
const pdf=Buffer.from('%PDF-1.4\n% QA portfolio byte verification\n%%EOF\n');
const encoded=pdf.toString('base64'),pdfParts=Array.from({length:7},(_,i)=>encoded.slice(Math.floor(i*encoded.length/7),Math.floor((i+1)*encoded.length/7)));
const q=x=>'"'+String(x).replaceAll('"','""')+'"';
const headers=['ID','노출','상단고정','카테고리','제품','제목','한줄 설명','형식','다운로드 URL','게시글 URL','썸네일 URL','정렬','등록일'];
const csvRows=[
 ['p1','Y','Y','CAM','ENCY CAM','CAM 소개서','소개, 설명','PDF','https://drive.google.com/file/d/qaBrochure/view','','','1','2026-01-01'],
 ['p2','Y','Y','ROBOT','ENCY ROBOT','ROBOT 소개서','준비 중','PDF','','','','2','2026-01-02'],
 ['a1','Y','N','CAM','ENCY CAM','CAM 사용자 자료','세부 "가공" 안내','PDF','','https://docs.google.com/forms/d/e/qaform/viewform?usp=sf_link&utm_source=original','https://example.test/cover.png','5','2026-12-20'],
 ['a2','Y','N','ROBOT','ENCY ROBOT','ROBOT 자료','로봇 경로','PDF','','https://www.encycadcam.co.kr/case-studies','','2','2026-12-21'],
 ['a3','Y','N','사용자 가이드','ENCY CAM','CAM 오래된 가이드','가이드','PDF','','https://docs.google.com/forms/d/qaOther/viewform','https://example.test/broken.png','1','2026-09-01'],
 ['hidden','N','N','CAM','ENCY CAM','비공개 자료','노출 금지','PDF','','https://example.test/hidden','','0','2026-12-30']
];
const csv='\uFEFF'+[headers,...csvRows].map(row=>row.map(q).join(',')).join('\r\n');
const fixture=r=>'<html><head><meta charset="utf-8"><title>Original</title><meta name="description" content="Native"><style>html,body{margin:0;padding:0;background:#fff}#siteHeader,#siteFooter{all:initial;display:block;box-sizing:border-box;font:16px sans-serif;height:36px;line-height:36px;background:#fff;color:#111}</style></head><body><header id="siteHeader">Existing header</header><div id="displayCanvas"><div id="'+r.pageId+'" class="page-opened" style="display:block;color:rgb(2, 3, 4)"><section id="nativeChild" style="display:block">Native page</section></div></div><footer id="siteFooter">Existing footer</footer></body></html>';
function main(r){return r.id==='yc-mainpage';}
async function setup(browser,r,viewport,candidate,{failOnce=false,query=first}={}){
  const css=original(r,r.css,r.sourceCssBlob),js=original(r,r.js,r.sourceBlob),payload=main(r)?original(r,'yc-mainpage-content.js',r.sourcePayloadBlob):null;
  const context=await browser.newContext({viewport,deviceScaleFactor:1,reducedMotion:'reduce',timezoneId:'Asia/Seoul',serviceWorkers:'block',acceptDownloads:true});
  const page=await context.newPage(),errors=[],unexpected=[],pdfRequests=[],sheetRequests=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.clock.setFixedTime(new Date('2026-12-30T00:00:00Z'));
  await context.route('**/*',async intercepted=>{
    const req=intercepted.request(),url=new URL(req.url());
    if(req.method()!=='GET'){unexpected.push(req.method());return intercepted.abort();}
    if(req.isNavigationRequest()&&req.frame()===page.mainFrame()&&url.hostname===r.hosts[0])return intercepted.fulfill({contentType:'text/html',body:fixture(r)});
    if(url.pathname===new URL(r.styleUrl).pathname&&url.hostname==='changgyupark.github.io')return intercepted.fulfill({contentType:'text/css',body:css});
    if(main(r)&&url.href===r.payloadUrl)return intercepted.fulfill({contentType:'application/javascript',body:payload});
    if(main(r)&&url.hostname==='changgyupark.github.io'){
      const match=/\/yc-mainpage\/yc-portfolio-part-(\d+)\.js$/.exec(url.pathname);
      if(match){const i=Number(match[1])-1;pdfRequests.push(i);return intercepted.fulfill({contentType:'application/javascript',body:'window.__YC_MAINPAGE_PDF_PARTS=window.__YC_MAINPAGE_PDF_PARTS||[];window.__YC_MAINPAGE_PDF_PARTS['+i+']='+JSON.stringify(pdfParts[i])+';'});}
    }
    if(url.href.startsWith(base)){
      const rel=url.pathname.slice(new URL(base).pathname.length);
      if(['bootstrap.js','core.js','manifest.phase9.json',r.adapterUrl].includes(rel))return intercepted.fulfill({body:fs.readFileSync(path.join(runtime,rel)),contentType:rel.endsWith('.js')?'application/javascript':'application/json',headers:{'access-control-allow-origin':'*'}});
    }
    if(url.hostname==='docs.google.com'&&url.pathname.endsWith('/gviz/tq')){
      sheetRequests.push({type:url.searchParams.get('tqx'),sheet:url.searchParams.get('sheet')});
      return intercepted.fulfill({status:failOnce&&sheetRequests.length===1?503:200,contentType:'text/csv; charset=utf-8',body:csv,headers:{'access-control-allow-origin':'*'}});
    }
    if(req.resourceType()==='image'){if(url.pathname==='/broken.png')return intercepted.abort();return intercepted.fulfill({contentType:'image/png',body:image});}
    if(req.resourceType()==='stylesheet')return intercepted.fulfill({contentType:'text/css',body:''});
    if(req.isNavigationRequest()&&req.frame()!==page.mainFrame())return intercepted.fulfill({contentType:'text/html',body:'<html></html>'});
    return intercepted.abort();
  });
  await page.goto('https://'+r.hosts[0]+r.paths[0]+query);
  if(candidate){
    await page.evaluate(src=>{const s=document.createElement('script');s.src=src;s.dataset.ycEnable='pilot';s.dataset.ycManifest='manifest.phase9.json';document.head.append(s);},base+'bootstrap.js');
    await page.waitForFunction(()=>!!window.__YC_SITE_PILOT_BOOT__?.app);
    await page.evaluate(async()=>{window.__qaApp=window.__YC_SITE_PILOT_BOOT__.app;await window.__YC_SITE_PILOT_BOOT__.ready;});
  }else{
    // Match the actual previous Sixshop HEAD external stylesheet.
    await page.addStyleTag({url:r.styleUrl+(main(r)?'?v=20261123-01':'')});
    await page.addScriptTag({content:js.toString('utf8')});
  }
  const root=page.locator('#'+r.rootId);
  await root.waitFor({state:'visible'});
  const s={root,page,context,candidate,errors,unexpected,pdfRequests,sheetRequests};
  await ready(s,r,failOnce);
  assert.equal(await page.locator('#siteHeader').isVisible(),true);assert.equal(await page.locator('#siteFooter').isVisible(),true);
  assert.equal(await page.locator('#nativeChild').isVisible(),false);
  if(main(r))assert.equal(await root.evaluate(e=>e.parentElement.id),r.pageId);
  else assert.equal(await root.evaluate(e=>e.tagName),'SECTION');
  await root.evaluate(async e=>{const scope=e.shadowRoot||e;const imgs=[...scope.querySelectorAll('img')];for(const img of imgs)img.loading='eager';await Promise.all(imgs.map(i=>i.decode().catch(()=>{})));await document.fonts.ready;});
  return s;
}
async function ready(s,r,fail=false){
  if(main(r))await s.root.locator('.yc-hero-new-title').waitFor({state:'visible'});
  else if(fail)await s.root.getByRole('button',{name:'다시 시도'}).waitFor({state:'visible'});
  else await s.root.locator('#ea-results').filter({hasText:'총 3개 자료'}).waitFor({state:'visible'});
}
async function settle(page,y){await page.evaluate(async y=>{window.scrollTo({top:y,behavior:'instant'});await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));},y);}
async function layout(s){
  await settle(s.page,0);
  return s.root.evaluate(e=>{const r=e.shadowRoot||e;const b=e.getBoundingClientRect();return {width:b.width,height:b.height,text:r.textContent,geometry:[...r.querySelectorAll('section,h1,h2,h3,img,a,button')].map(n=>{const b=n.getBoundingClientRect();return [n.tagName,n.id,n.getAttribute('href'),...['x','y','width','height'].map(k=>Math.round(b[k]*100)/100)]})};});
}
function comparePixels(a,b,label){
  const old=PNG.sync.read(a),next=PNG.sync.read(b);fs.writeFileSync(path.join(output,label+'-legacy.png'),a);fs.writeFileSync(path.join(output,label+'-candidate.png'),b);
  assert.equal(old.width,next.width);assert.equal(old.height,next.height);if(old.data.equals(next.data))return;
  const diff=new PNG({width:old.width,height:old.height});let count=0;
  for(let i=0;i<old.data.length;i+=4){if(old.data.readUInt32LE(i)!==next.data.readUInt32LE(i)){count++;diff.data.set([255,0,0,255],i);}else diff.data.set([0,0,0,255],i);}
  fs.writeFileSync(path.join(output,label+'-diff.png'),PNG.sync.write(diff));assert.equal(count,0,label+' pixel difference');
}
async function visuals(a,b,label){
  const left=await layout(a),right=await layout(b);
  // Compare actual DOM contents and root geometry, not the ownership-only attributes.
  assert.deepEqual(left,right,'landing content and geometry');
  const max=await a.page.evaluate(()=>document.documentElement.scrollHeight-innerHeight);
  for(const [name,y]of [['top',0],['mid',Math.floor(max/2)],['end',max]]){
    await settle(a.page,y);await settle(b.page,y);comparePixels(await a.page.screenshot({animations:'disabled',caret:'hide'}),await b.page.screenshot({animations:'disabled',caret:'hide'}),label+'-'+name);
  }
  await settle(a.page,0);await settle(b.page,0);
}
async function links(s){return s.root.locator('a[href]').evaluateAll(es=>es.map(e=>[e.getAttribute('href'),e.getAttribute('target'),e.getAttribute('rel'),e.getAttribute('download')]));}
const asParams=url=>new URL(url).searchParams;
function assertMainForms(items,expected){
  const forms=items.filter(x=>x[0].includes('forms.monday.com/forms/a83bcc0a8e35616dcd0b7a42942c9cc9'));
  assert.equal(forms.length,2);
  for(const [href]of forms){
    const p=asParams(href);assert.equal(p.get('r'),'use1');
    for(const k of ['utm_source','utm_medium','utm_campaign','utm_term','utm_content'])assert.equal(p.get(k),Object.hasOwn(expected,k)?expected[k]:null);
    assert.equal(p.has('utm_id'),false);
  }
}
async function mainChecks(s,expected,download=true){
  const current=await links(s);assertMainForms(current,expected);
  const heading=s.root.locator('.yc-hero-new-title');
  assert.ok((await heading.innerText()).includes('DX · AX · ROBOT'));
  assert.equal(await s.root.locator('.yc-hero-heading-logo').count(),1);
  await s.root.locator('a[href="#manufacturing"]').first().click();
  // Internal shadow anchor navigates without an external page request.
  assert.equal(await s.page.evaluate(()=>location.hash),'');
  if(download){
    const link=s.root.locator('a[download][href$=".pdf"]');
    assert.equal(await link.count(),1);
    const name=await link.getAttribute('download');
    const [dl]=await Promise.all([s.page.waitForEvent('download'),link.click()]);
    assert.equal(dl.suggestedFilename(),name);assert.deepEqual(fs.readFileSync(await dl.path()),pdf);
    assert.deepEqual([...s.pdfRequests].sort((a,b)=>a-b),[0,1,2,3,4,5,6]);
  }
  return current;
}
function assertArchiveForms(items,expected){
  const forms=items.filter(x=>x[0].includes('docs.google.com/forms/'));
  assert.equal(forms.length,2);
  for(const [href]of forms){
    const p=asParams(href),existing=href.includes('/qaform/');
    for(const k of ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','utm_id']){
      assert.equal(p.get(k),existing&&k==='utm_source'?'original':Object.hasOwn(expected,k)?expected[k]:null);
    }
    if(existing)assert.equal(p.get('usp'),'sf_link');
  }
  const drive=items.find(x=>x[0].includes('drive.google.com/uc?'));assert.equal(drive[0],'https://drive.google.com/uc?export=download&id=qaBrochure');
  assert.equal(items.find(x=>x[0].endsWith('/case-studies'))[0],'https://www.encycadcam.co.kr/case-studies');
}
async function archiveChecks(s,expected){
  const current=await links(s);assertArchiveForms(current,expected);
  const root=s.root,cards=root.locator('#ea-card-grid .ea-card');
  assert.equal(await root.locator('.ea-feature-card').count(),2);
  assert.equal(await root.locator('.ea-download-disabled').count(),1);
  assert.deepEqual(await cards.locator('h3').allTextContents(),['ROBOT 자료','CAM 사용자 자료','CAM 오래된 가이드']);
  assert.equal(await root.getByText('비공개 자료').count(),0);
  await root.getByRole('tab',{name:'CAM',exact:true}).click();assert.equal(await cards.count(),1);
  await root.locator('#ea-reset').click();
  await root.locator('#ea-product').selectOption('ENCY CAM');assert.equal(await cards.count(),2);
  await root.locator('#ea-search').fill('오래된');await root.getByRole('button',{name:'검색',exact:true}).click();
  assert.equal(await cards.count(),1);assert.equal(await cards.locator('h3').innerText(),'CAM 오래된 가이드');
  await root.locator('#ea-search').fill('검색 결과 없음');await root.getByRole('button',{name:'검색',exact:true}).click();
  assert.equal(await cards.count(),0);assert.ok((await root.locator('#ea-message').innerText()).includes('조건에 맞는 자료가 없습니다.'));
  await root.locator('#ea-reset').click();assert.equal(await cards.count(),3);
  assertArchiveForms(await links(s),expected);
  return current;
}
async function nav(s,url,candidate){await s.page.evaluate(({url,candidate})=>{history.pushState({},'',url);if(candidate)return window.__qaApp.sync();dispatchEvent(new PopStateEvent('popstate'));},{url,candidate});}
async function lifecycle(s,r){
  // Move to an unlisted route, preserve native sections, then re-enter via original alternate URL.
  await nav(s,'/__native',s.candidate);await s.root.waitFor({state:'detached'});
  assert.equal(await s.page.locator('#nativeChild').isVisible(),true);
  assert.equal(await s.page.locator('#nativeChild').evaluate(e=>e.style.display),'block');
  if(s.candidate){
    assert.equal(await s.page.title(),'Original');assert.equal(await s.page.locator('[data-yc-core-jsonld]').count(),0);
    await s.page.evaluate(r=>{document.getElementById(r.pageId).classList.remove('page-opened');history.pushState({},'',r.paths[1]);return window.__qaApp.sync();},r);
    assert.equal(await s.root.count(),0);await s.page.evaluate(r=>document.getElementById(r.pageId).classList.add('page-opened'),r);
  }
  await nav(s,r.paths[1]+second,s.candidate);await s.root.waitFor({state:'visible'});await ready(s,r);
  assert.equal(await s.root.count(),1);
  const expected=main(r)?{utm_source:'',utm_medium:'second'}:{utm_medium:'second'};
  const stored=await s.page.evaluate(({k,m})=>m?JSON.parse(sessionStorage.getItem(k)||'{}'):Object.fromEntries(new URLSearchParams(sessionStorage.getItem(k)||'')),{k:r.utmKey,m:main(r)});
  assert.deepEqual(stored,expected);
  await (main(r)?mainChecks(s,expected,false):archiveChecks(s,expected));
  if(s.candidate){
    assert.equal(await s.page.title(),r.seo.title);assert.equal(await s.page.locator('meta[name=description]').count(),1);
    assert.equal(await s.page.locator('link[rel=canonical]').getAttribute('href'),r.canonical);
    assert.equal(await s.page.locator('[data-yc-core-jsonld]').count(),1);
    assert.deepEqual(await s.page.evaluate(()=>window.__qaApp.inspect().errors),[]);
    await s.page.evaluate(()=>window.__qaApp.destroy());assert.equal(await s.root.count(),0);assert.equal(await s.page.locator('#nativeChild').isVisible(),true);
  }
  if(!main(r)){assert.equal(s.sheetRequests.length,2);assert.ok(s.sheetRequests.every(x=>x.type==='out:csv'&&x.sheet==='자료목록'));}
}
(async()=>{
  const browser=await chromium.launch({headless:true}),results=[];
  try{
    for(const r of rows)for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
      let old,next;const label=r.id+'-'+viewport.width;
      try{
        old=await setup(browser,r,viewport,false);next=await setup(browser,r,viewport,true);
        const expected=main(r)?{utm_source:'qa',utm_campaign:'phase9'}:{utm_source:'qa',utm_campaign:'phase9',utm_id:'archive-id'};
        const failures=[];
        for(const [name,fn]of [
          ['visuals',()=>visuals(old,next,label)],
          ['links and functions',async()=>{const checks=main(r)?mainChecks:archiveChecks;assert.deepEqual(await checks(old,expected),await checks(next,expected));}],
          ['lifecycle and UTM',async()=>{await lifecycle(old,r);await lifecycle(next,r);}],
          ['runtime and submission safety',async()=>assert.deepEqual([...old.errors,...next.errors,...old.unexpected,...next.unexpected],[])]
        ]){try{await fn();console.log('PASS '+label+' '+name);}catch(e){console.error('FAIL '+label+' '+name+': '+(e.stack||e.message));failures.push(name+': '+e.message);}}
        if(failures.length)throw new Error(failures.join(' | '));
        console.log('PASS '+label);results.push({label,status:'pass'});
      }catch(e){console.error('FAIL '+label+': '+(e.stack||e.message));results.push({label,status:'fail',error:e.message});}
      finally{await old?.context.close();await next?.context.close();}
    }
    const r=rows.find(x=>x.id==='ency-archive');let old,next;
    try{
      old=await setup(browser,r,{width:390,height:844},false,{failOnce:true});next=await setup(browser,r,{width:390,height:844},true,{failOnce:true});
      for(const s of [old,next]){await s.root.getByRole('button',{name:'다시 시도'}).click();await ready(s,r);assert.equal(s.sheetRequests.length,2);}
      assert.deepEqual(await links(old),await links(next));console.log('PASS archive sheet error and retry');results.push({label:'archive-retry',status:'pass'});
    }catch(e){console.error(e.stack);results.push({label:'archive-retry',status:'fail',error:e.message});}
    finally{await old?.context.close();await next?.context.close();}
  }finally{await browser.close();fs.writeFileSync(path.join(output,'results.json'),JSON.stringify(results,null,2));}
  if(results.some(x=>x.status==='fail'))process.exitCode=1;
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
