/* Isolated original-vs-adapter Playwright comparison. No production requests or submissions. */
const {chromium}=require('playwright'),{PNG}=require('pngjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const runtime=path.join(__dirname,'../runtime'),rows=require('../runtime/manifest.phase8.json').slice(-2);
const legacy=process.env.PHASE8_LEGACY_DIR||path.join(__dirname,'../../legacy');
const output=process.env.PHASE8_ARTIFACT_DIR||path.join(process.cwd(),'phase8-results');
fs.mkdirSync(output,{recursive:true});
const base='https://changgyupark.github.io/yc-sme/site-core/runtime/';
const first='?utm_source=qa&utm_campaign=calendar',second='?utm_source=&utm_medium=second';
const img=new PNG({width:320,height:180});img.data.fill(200);const image=PNG.sync.write(img);
const sha=b=>crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
function original(r,file,expected){const b=fs.readFileSync(path.join(legacy,r.id,file));assert.equal(sha(b),expected);return b;}
const make=(id,title,brand,region,venue,date,end,status='모집중',extra='')=>({
  id,summary:title,start:{date},end:{date:end},location:venue,status:'confirmed',
  description:['브랜드: '+brand,'솔루션: '+brand,'산업: 부품가공','지역: '+region,'장소: '+venue,'일정유형: 정기교육','모집상태: '+status,'교육비: 무료','신청링크: https://forms.monday.com/forms/qa-'+id+'?r=use1','소개: 회귀 검증용 가상 교육',extra].filter(Boolean).join('<br>')
});
const sameTitle='ENCY 동시 교육 검증',seoul='서울특별시 테스트로 10',changwon='경상남도 창원시 테스트로 20';
const events=[
  make('seoul',sameTitle,'ENCY','서울',seoul,'2027-01-12','2027-01-14'),
  make('changwon',sameTitle,'ENCY','경남',changwon,'2027-01-12','2027-01-14'),
  make('fusion','Fusion 검증 교육','Fusion','경기','경기도 테스트로 30','2027-01-17','2027-01-18'),
  make('closed','ENCY 마감 검증','ENCY','서울',seoul,'2027-01-20','2027-01-21','모집 마감'),
  make('upcoming','ENCY 예정 검증','ENCY','경남',changwon,'2027-01-22','2027-01-23','모집 예정'),
  {...make('cancelled','ENCY 취소 검증','ENCY','서울',seoul,'2027-01-25','2027-01-26'),status:'cancelled'}
];
const fixture=r=>'<html><head><meta charset="utf-8"><title>Original</title><meta name="description" content="Native"><style>html,body{margin:0;padding:0}</style></head><body><header id="siteHeader">Existing header</header><div id="displayCanvas"><div id="'+r.pageId+'" class="page-opened" style="color:rgb(2, 3, 4);display:block">Native page</div></div><footer id="siteFooter">Existing footer</footer></body></html>';
async function setup(browser,r,viewport,candidate,query=first,failCalendar=false){
  const css=original(r,r.css,r.sourceCssBlob),js=original(r,r.js,r.sourceBlob);
  const context=await browser.newContext({viewport,deviceScaleFactor:1,reducedMotion:'reduce',timezoneId:'Asia/Seoul',serviceWorkers:'block'});
  const page=await context.newPage(),errors=[],externalRequests=[],calendarRequests=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&m.text().includes('[YC Education] render failed'))errors.push(m.text());});
  await page.clock.setFixedTime(new Date('2026-12-30T00:00:00Z'));
  await context.route('**/*',async intercepted=>{
    const req=intercepted.request(),url=new URL(req.url());
    if(req.method()!=='GET'){externalRequests.push(req.method());return intercepted.abort();}
    if(req.isNavigationRequest()&&req.frame()===page.mainFrame()&&url.hostname===r.hosts[0])return intercepted.fulfill({contentType:'text/html',body:fixture(r)});
    if(url.href===r.originalStyleUrl)return intercepted.fulfill({contentType:'text/css',body:css});
    if(url.href.startsWith(base)){
      const rel=url.pathname.slice(new URL(base).pathname.length);
      if(['bootstrap.js','core.js','manifest.phase8.json',r.adapterUrl].includes(rel))return intercepted.fulfill({body:fs.readFileSync(path.join(runtime,rel)),contentType:rel.endsWith('.js')?'application/javascript':'application/json',headers:{'access-control-allow-origin':'*'}});
    }
    if(url.hostname==='www.googleapis.com'&&url.pathname.includes('/calendar/v3/calendars/')){
      // Never log the API key. Only test pagination and calendar request semantics.
      calendarRequests.push({timeZone:url.searchParams.get('timeZone'),singleEvents:url.searchParams.get('singleEvents'),pageToken:url.searchParams.get('pageToken')});
      const body=failCalendar?{error:{message:'QA unavailable'}}:url.searchParams.has('pageToken')?{items:events.slice(3)}:{items:events.slice(0,3),nextPageToken:'qa-page-2'};
      return intercepted.fulfill({status:failCalendar?503:200,contentType:'application/json',body:JSON.stringify(body),headers:{'access-control-allow-origin':'*'}});
    }
    if(req.resourceType()==='image')return intercepted.fulfill({contentType:'image/png',body:image});
    if(req.resourceType()==='stylesheet')return intercepted.fulfill({contentType:'text/css',body:''});
    if(req.isNavigationRequest()&&req.frame()!==page.mainFrame())return intercepted.fulfill({contentType:'text/html',body:'<html><body></body></html>'});
    return intercepted.abort();
  });
  await page.goto('https://'+r.hosts[0]+r.paths[0]+query);
  if(candidate){
    await page.evaluate(src=>{const s=document.createElement('script');s.src=src;s.dataset.ycEnable='pilot';s.dataset.ycManifest='manifest.phase8.json';document.head.append(s);},base+'bootstrap.js');
    await page.waitForFunction(()=>!!window.__YC_SITE_PILOT_BOOT__?.app);
    await page.evaluate(async()=>{window.__qaApp=window.__YC_SITE_PILOT_BOOT__.app;await window.__YC_SITE_PILOT_BOOT__.ready;});
  }else await page.addScriptTag({content:js.toString('utf8')});
  const root=page.locator('#'+r.rootId);
  await root.waitFor({state:'visible'});
  const s={context,page,root,errors,externalRequests,calendarRequests};
  await ready(s,r,failCalendar);
  assert.equal(await page.locator('#siteHeader').isVisible(),true);
  assert.equal(await page.locator('#siteFooter').isVisible(),true);
  assert.equal(await page.locator('#'+r.pageId).isVisible(),false);
  await root.evaluate(async e=>{const images=[...e.shadowRoot.querySelectorAll('img')];for(const i of images)i.loading='eager';await Promise.all(images.map(i=>i.decode().catch(()=>{})));await document.fonts.ready;});
  return s;
}
async function ready(s,r,fail=false){
  if(r.id==='yc-event'){
    const loc=fail?s.root.locator('#results').getByText('일정을 불러오지 못했습니다.'):s.root.locator('#results .listrow[data-detail="seoul"]');
    await loc.first().waitFor({state:'visible'});
  }else{
    await s.root.locator('#calendarStatus').filter({hasText:fail?'실시간 일정 연결이 어렵습니다. 잠시 후 다시 확인해 주세요.':'교육 일정이 업데이트되었습니다.'}).waitFor({state:'visible'});
  }
}
async function settle(page,y){await page.evaluate(async y=>{window.scrollTo({top:y,behavior:'instant'});await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));},y);}
async function layout(s){
  await settle(s.page,0);
  return s.root.evaluate(e=>({height:e.getBoundingClientRect().height,width:e.getBoundingClientRect().width,text:e.shadowRoot.textContent,
    geometry:[...e.shadowRoot.querySelectorAll('section,h1,h2,h3,img,a,button')].map(n=>{const r=n.getBoundingClientRect();return [n.tagName,n.id,n.getAttribute('href'),...['x','y','width','height'].map(k=>Math.round(r[k]*100)/100)];})}));
}
function comparePixels(old,next,label){
  const a=PNG.sync.read(old),b=PNG.sync.read(next);fs.writeFileSync(path.join(output,label+'-legacy.png'),old);fs.writeFileSync(path.join(output,label+'-candidate.png'),next);
  assert.equal(a.width,b.width);assert.equal(a.height,b.height);if(a.data.equals(b.data))return;
  const diff=new PNG({width:a.width,height:a.height});let count=0;
  for(let i=0;i<a.data.length;i+=4){if(a.data.readUInt32LE(i)!==b.data.readUInt32LE(i)){count++;diff.data.set([255,0,0,255],i);}else diff.data.set([0,0,0,255],i);}
  fs.writeFileSync(path.join(output,label+'-diff.png'),PNG.sync.write(diff));assert.equal(count,0,label+' pixel difference');
}
async function visuals(a,b,label){
  assert.deepEqual(await layout(a),await layout(b),'shadow content and geometry');
  const max=await a.page.evaluate(()=>document.documentElement.scrollHeight-innerHeight);
  for(const [name,y]of [['top',0],['mid',Math.floor(max/2)],['end',max]]){
    await settle(a.page,y);await settle(b.page,y);
    comparePixels(await a.page.screenshot({animations:'disabled',caret:'hide'}),await b.page.screenshot({animations:'disabled',caret:'hide'}),label+'-'+name);
  }
  await settle(a.page,0);await settle(b.page,0);
}
async function links(s){return s.root.locator('a[href]').evaluateAll(es=>es.map(e=>[e.getAttribute('href'),e.getAttribute('target'),e.getAttribute('rel')]));}
function tagged(href,expected){
  const u=new URL(href);assert.equal(u.searchParams.get('r'),'use1');
  for(const k of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']){
    assert.equal(u.searchParams.has(k),Object.hasOwn(expected,k),k);
    if(Object.hasOwn(expected,k))assert.equal(u.searchParams.get(k),expected[k],k);
  }
}
async function yc(s,expected){
  const results=s.root.locator('#results'),row=id=>results.locator('.listrow[data-detail="'+id+'"]');
  assert.equal(await results.locator('.listrow').count(),5);
  for(const [id,address]of [['seoul',seoul],['changwon',changwon]]){
    // Original responsive CSS hides this column below 1000px. Preserve that
    // layout while proving the venue is retained in the DOM and detail modal.
    const region=row(id).locator('.region');
    assert.ok((await region.textContent()).includes(address));
    assert.equal(await region.isVisible(),s.page.viewportSize().width>1000);
    tagged(await row(id).locator('a[href*="qa-"]').getAttribute('href'),expected);
  }
  for(const [id,status]of [['closed','모집 마감'],['upcoming','모집 예정']]){
    assert.equal(await row(id).locator('button[disabled]').innerText(),status);
    assert.equal(await row(id).locator('a[href*="qa-"]').count(),0);
  }
  assert.equal(await row('cancelled').count(),0);
  await s.root.locator('#f-solution').selectOption('ency');assert.equal(await results.locator('.listrow').count(),4);
  await s.root.locator('#f-region').selectOption('gyeongnam');assert.equal(await results.locator('.listrow').count(),2);
  await s.root.locator('#reset').click();
  for(const [id,address]of [['seoul',seoul],['changwon',changwon]]){
    await row(id).getByRole('button',{name:'상세정보'}).click();
    const modal=s.root.locator('#modal');assert.ok((await modal.innerText()).includes(address));
    assert.equal(await modal.isVisible(),true);
    tagged(await modal.locator('a[href*="qa-'+id+'"]').getAttribute('href'),expected);
    await modal.locator('[data-close]').click();assert.equal(await modal.evaluate(e=>e.open),false);
  }
  await s.root.locator('#calMode').click();
  // The full calendar lists both same-day sessions; mini-calendar preview intentionally retains legacy behavior.
  const matching=await results.locator('.cell').evaluateAll(es=>es.some(e=>e.querySelector('[data-detail="seoul"]')&&e.querySelector('[data-detail="changwon"]')));
  assert.equal(matching,true);assert.equal(await s.root.locator('#calMode').getAttribute('aria-pressed'),'true');
  await s.root.locator('#listMode').click();assert.equal(await results.locator('.listrow').count(),5);
  return links(s);
}
async function ency(s,expected){
  const detail=s.root.locator('#calendarDetail'),grid=s.root.locator('#calendarGrid');
  assert.equal(await s.root.locator('#upcomingList .upcoming-row').count(),4);
  assert.equal(await detail.locator('h3').count(),2);
  const t=await detail.innerText();for(const text of [seoul,changwon,'10:00 ~ 17:00','2건'])assert.ok(t.includes(text),text);
  assert.equal(await detail.locator('a[href*="forms.monday.com"]').count(),2);
  for(const a of await detail.locator('a[href*="forms.monday.com"]').evaluateAll(es=>es.map(e=>e.href)))tagged(a,expected);
  assert.equal(await grid.getByRole('button',{name:/1월 12일.*서울.*경남/}).count()+await grid.getByRole('button',{name:/1월 12일.*경남.*서울/}).count(),1);
  for(const [day,status]of [[20,'모집 마감'],[22,'모집 예정']]){
    await grid.getByRole('button',{name:new RegExp('1월 '+day+'일')}).click();assert.ok((await detail.innerText()).includes(status));
    assert.equal(await detail.locator('a[href*="forms.monday.com"]').count(),0);
  }
  await s.root.locator('#nextMonth').click();assert.equal(await s.root.locator('#calendarMonth').innerText(),'2027년 2월');
  await s.root.locator('#prevMonth').click();assert.equal(await s.root.locator('#calendarMonth').innerText(),'2027년 1월');
  await grid.getByRole('button',{name:/1월 12일/}).click();assert.equal(await detail.locator('h3').count(),2);
  return links(s);
}
async function nav(s,url,candidate){await s.page.evaluate(({url,candidate})=>{history.pushState({},'',url);if(candidate)return window.__qaApp.sync();dispatchEvent(new PopStateEvent('popstate'));},{url,candidate});}
async function lifecycle(s,r,candidate){
  await nav(s,'/__native',candidate);await s.root.waitFor({state:'detached'});
  assert.equal(await s.page.locator('#'+r.pageId).isVisible(),true);
  assert.deepEqual(await s.page.locator('#'+r.pageId).evaluate(e=>[e.style.display,e.style.color]),['block','rgb(2, 3, 4)']);
  if(candidate){
    assert.equal(await s.page.title(),'Original');assert.equal(await s.page.locator('[data-yc-core-jsonld]').count(),0);
    await s.page.evaluate(r=>{document.getElementById(r.pageId).classList.remove('page-opened');history.pushState({},'',r.paths[0]);return window.__qaApp.sync();},r);
    assert.equal(await s.root.count(),0);
    await s.page.evaluate(r=>document.getElementById(r.pageId).classList.add('page-opened'),r);
  }
  await nav(s,r.paths[0]+second,candidate);await s.root.waitFor({state:'visible'});await ready(s,r);
  assert.equal(await s.root.count(),1);
  const expected=r.id==='yc-event'?{utm_source:'',utm_medium:'second'}:{utm_source:'',utm_medium:'second',utm_campaign:'calendar'};
  assert.deepEqual(await s.page.evaluate(k=>JSON.parse(sessionStorage.getItem(k)||'{}'),r.utmKey),expected);
  await (r.id==='yc-event'?yc:ency)(s,expected);
  if(candidate){
    assert.equal(await s.page.title(),r.seo.title);
    assert.equal(await s.page.locator('meta[name=description]').count(),1);
    assert.equal(await s.page.locator('meta[name=description]').getAttribute('content'),r.seo.description);
    assert.equal(await s.page.locator('link[rel=canonical]').getAttribute('href'),r.canonical);
    assert.equal(await s.page.locator('[data-yc-core-jsonld]').count(),1);
    assert.deepEqual(await s.page.evaluate(()=>window.__qaApp.inspect().errors),[]);
    await s.page.evaluate(()=>window.__qaApp.destroy());assert.equal(await s.root.count(),0);
    assert.equal(await s.page.locator('#'+r.pageId).isVisible(),true);
  }
  assert.equal(s.calendarRequests.length,4);
  assert.ok(s.calendarRequests.every(x=>x.timeZone==='Asia/Seoul'&&x.singleEvents==='true'));
  assert.deepEqual(s.calendarRequests.map(x=>x.pageToken),[null,'qa-page-2',null,'qa-page-2']);
}
(async()=>{
  const browser=await chromium.launch({headless:true}),results=[];
  try{
    for(const r of rows)for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
      let old,next;const label=r.id+'-'+viewport.width;
      try{
        old=await setup(browser,r,viewport,false);next=await setup(browser,r,viewport,true);
        // Independent checks: a screenshot mismatch must not prevent functional testing.
        const failures=[];
        for(const [name,verify]of [
          ['visuals',()=>visuals(old,next,label)],
          ['calendar, status and form links',async()=>{
            const test=r.id==='yc-event'?yc:ency,expect={utm_source:'qa',utm_campaign:'calendar'};
            assert.deepEqual(await test(old,expect),await test(next,expect));
          }],
          ['lifecycle and UTM re-entry',async()=>{await lifecycle(old,r,false);await lifecycle(next,r,true);}],
          ['runtime errors and submissions',async()=>assert.deepEqual([...old.errors,...next.errors,...old.externalRequests,...next.externalRequests],[])]
        ]){
          try{await verify();console.log('PASS '+label+' '+name);}
          catch(e){console.error('FAIL '+label+' '+name+': '+(e.stack||e.message));failures.push(name+': '+e.message);}
        }
        if(failures.length)throw new Error(failures.join(' | '));
        console.log('PASS '+label);results.push({label,status:'pass'});
      }catch(e){
        console.error('FAIL '+label+': '+(e.stack||e.message));results.push({label,status:'fail',error:e.message});
        for(const [name,s]of [['legacy',old],['candidate',next]])if(s)await s.page.screenshot({path:path.join(output,label+'-'+name+'-failure.png'),animations:'disabled'}).catch(()=>{});
      }finally{await old?.context.close();await next?.context.close();}
    }
    for(const r of rows){
      let old,next;const label=r.id+'-calendar-unavailable';
      try{
        old=await setup(browser,r,{width:390,height:844},false,'',true);next=await setup(browser,r,{width:390,height:844},true,'',true);
        assert.deepEqual(await links(old),await links(next));assert.deepEqual([...old.errors,...next.errors,...old.externalRequests,...next.externalRequests],[]);
        console.log('PASS '+label);results.push({label,status:'pass'});
      }catch(e){console.error(e.stack);results.push({label,status:'fail',error:e.message});}
      finally{await old?.context.close();await next?.context.close();}
    }
  }finally{await browser.close();fs.writeFileSync(path.join(output,'results.json'),JSON.stringify(results,null,2));}
  if(results.some(x=>x.status==='fail'))process.exitCode=1;
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
