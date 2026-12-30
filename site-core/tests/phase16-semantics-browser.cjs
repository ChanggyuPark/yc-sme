/* Local fixture only; no live site, external request, form submission or advertising event. */
const {chromium}=require('playwright'),{PNG}=require('pngjs'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const runtime=fs.readFileSync(path.join(__dirname,'../runtime/semantics.phase16.js'),'utf8');
const png=new PNG({width:2,height:2});png.data.fill(255);const pixel=PNG.sync.write(png);
const ency='https://www.encycadcam.co.kr',asset='https://contents.sixshop.com/thumbnails/uploadedFiles/243939/default/image_';
const entries=[['50009816','1775188164502','png'],['50016012','1775523811122','png'],['50016466','1775527361142','png'],['50017494','1775623657087','jpg'],['50017499','1775554383376','jpg'],['50392978','1788226409127','png'],['50016652','1775465019760','png']];
const fixture=`<!doctype html><html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>기존 검색 제목</title><meta name="description" content="기존 검색 설명"><style>*{box-sizing:border-box}body{margin:0;font:500 16px/1.15 Arial,sans-serif;color:#241808}.hero{background:#131824;color:#fff;padding:20px;min-height:200px}p{font-weight:500;margin:0;padding:0;line-height:1.15}h1{font-size:32px;margin:1em;line-height:1.5;font-weight:900}#itemElement50009782 p{letter-spacing:.05px}#images{display:flex;flex-wrap:wrap;gap:4px}img{display:block;width:60px;height:24px}#floatingButton{position:fixed;right:0;bottom:0}a{color:inherit}@media(max-width:500px){#itemElement50009782 p:nth-of-type(2){font-size:29px!important;line-height:1.25;letter-spacing:.12px}}</style></head><body><header id="siteHeader">ENCY KOREA</header><div id="page2740960" class="page page-opened"><div class="hero"><div id="itemElement50009782" class="item-element" style=""><p class="" style="text-align:center;font-size:40px"><span>설비의 효율을 더 높이는</span></p><p class="" style="text-align: center; font-size: 70px;"><span text-style-option="fontStyleBold" style="color: rgb(255, 255, 255);"><span text-style-option="color" style="font-weight: bold;">CAM &amp; Robot Solution</span></span></p><p>소프트웨어 · 교육 · 기술지원</p></div><a id="cta" href="https://wkf.ms/4epeqTD?utm_source=test">솔루션 도입 문의</a></div><div id="images">${entries.map(([id,stamp,ext])=>'<div id="itemElement'+id+'"><img src="'+asset+stamp+'_750.'+ext+'"></div>').join('')}</div></div><div id="ajax_ing"><img src="https://static.sixshop.com/resources/images/common/loading-default-mall.gif"></div><div id="footerEscrow"><a href="https://mark.inicis.com/"><img class="escrowImg inicisPay" src="https://static.sixshop.com/resources/images/product/escrow_inicisPay.png">안전구매(에스크로) 서비스 가맹점</a></div><div id="floatingButton"><a href="https://helpu.kr/ycgroup2022"><img class="floatingButtonContent" src="${asset}1785919258549_300.png"></a></div><img id="unrelated" src="${asset}1775188164502_750.png"><footer>Native footer</footer></body></html>`;
function samePixels(a,b){a=PNG.sync.read(a);b=PNG.sync.read(b);assert.equal(a.width,b.width);assert.equal(a.height,b.height);assert.ok(a.data.equals(b.data),'pixel difference after semantic correction')}
(async()=>{const browser=await chromium.launch({headless:true});try{
for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:360,height:800}]){
 const ctx=await browser.newContext({viewport,deviceScaleFactor:1});const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
 await page.route('**/*',r=>r.request().resourceType()==='document'?r.fulfill({contentType:'text/html; charset=utf-8',body:fixture}):r.fulfill({contentType:'image/png',body:pixel}));
 await page.goto(ency+'/');await page.evaluate(()=>document.fonts.ready);
 const before=await page.screenshot({animations:'disabled',fullPage:true});await page.addScriptTag({content:runtime});await page.evaluate(()=>window.YCSiteSemanticsPhase16.install());
 assert.equal(await page.locator('#itemElement50009782 > h1').textContent(),'CAM & Robot Solution');
 assert.equal(await page.locator('h1').count(),1);
 assert.equal(await page.locator('#page2740960 img:not([alt])').count(),0);
 assert.equal(await page.locator('#floatingButton img').getAttribute('alt'),'원격 지원');
 assert.equal(await page.locator('#unrelated').getAttribute('alt'),null);
 assert.equal(await page.title(),'기존 검색 제목');assert.equal(await page.locator('#cta').getAttribute('href'),'https://wkf.ms/4epeqTD?utm_source=test');
 samePixels(before,await page.screenshot({animations:'disabled',fullPage:true}));
 await page.evaluate(()=>history.pushState({},'','/unrelated'));
 await page.waitForFunction(()=>document.querySelector('#itemElement50009782 > h1')===null&&!document.querySelector('#floatingButton img').hasAttribute('alt'));
 assert.equal(await page.locator('#itemElement50009782 p').count(),3);
 assert.equal(await page.locator('#page2740960 img:not([alt])').count(),7);
 await page.evaluate(()=>history.pushState({},'','/'));
 await page.waitForFunction(()=>!!document.querySelector('#itemElement50009782 > h1'));
 samePixels(before,await page.screenshot({animations:'disabled',fullPage:true}));
 await page.evaluate(()=>window.__YC_SITE_SEMANTICS_PHASE16__.destroy());
 assert.equal(await page.locator('h1').count(),0);
 samePixels(before,await page.screenshot({animations:'disabled',fullPage:true}));
 assert.deepEqual(errors,[]);console.log('PASS',viewport.width+'x'+viewport.height,'pixel-identical, H1, 7 native images, common buttons, unchanged metadata/CTA, SPA cleanup/re-entry');
 }finally{await ctx.close()}
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
