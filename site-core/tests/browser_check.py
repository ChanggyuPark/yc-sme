"""Isolated Chromium comparison. Every HTTP request is fulfilled locally."""
import asyncio, io, json, os
from pathlib import Path
from PIL import Image, ImageChops
from playwright.async_api import async_playwright

B=Path(__file__).resolve().parent.parent
MANIFEST=json.loads((B/'runtime/manifest.json').read_text())
ROUTES=[r for r in MANIFEST if r.get('pilotEnabled')]
RESULTS=[]

async def render(browser,r,width,kind):
    context=await browser.new_context(viewport={'width':width,'height':900},reduced_motion='reduce',device_scale_factor=1)
    page=await context.new_page()
    errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
    source=json.loads((B/'evidence'/f"{r['id']}.json").read_text())['content']
    baseline='<style>html,body{margin:0}header,footer{padding:16px;background:#ddd} .reveal{opacity:1!important;transform:none!important;animation:none!important}</style>'
    html='<!doctype html><html><head><meta charset="utf-8"><title>Native</title>'+baseline
    if kind=='legacy': html+=f'<link rel="stylesheet" href="{r["styleUrl"]}">'
    html+='</head><body><header>Shared header</header><div id="'+r['pageId']+'" class="page-opened" style="display:flex">Native content</div><footer>Shared footer</footer>'
    if kind=='legacy': html+='<script>'+source.replace('</script','<\\/script')+'</script>'
    else: html+='<script defer src="https://pilot.invalid/runtime/bootstrap.js" data-yc-enable="pilot"></script>'
    html+='</body></html>'
    async def respond(route):
        req=route.request;url=req.url
        if req.is_navigation_request() and req.frame==page.main_frame:
            return await route.fulfill(status=200,content_type='text/html',body=html)
        if url.startswith('https://pilot.invalid/runtime/'):
            relative=url.split('/runtime/',1)[1].split('?',1)[0]
            target=B/'runtime'/relative
            return await route.fulfill(status=200,content_type='application/json' if relative.endswith('.json') else 'text/javascript',body=target.read_text())
        if url.split('?',1)[0]==r['styleUrl']:
            return await route.fulfill(status=200,content_type='text/css',body=(B/'evidence'/f"{r['id']}.css").read_text())
        if req.resource_type in ['image']:
            return await route.fulfill(status=200,content_type='image/svg+xml',body='<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#eeeeee"/></svg>')
        if req.resource_type=='stylesheet': return await route.fulfill(status=200,content_type='text/css',body='')
        return await route.fulfill(status=200,content_type='text/html',body='')
    await context.route('**/*',respond)
    await page.goto('https://'+r['hosts'][0]+r['paths'][0],wait_until='networkidle')
    await page.locator('#'+r['rootId']).wait_for(state='visible')
    await page.evaluate('document.fonts.ready')
    await page.evaluate("async()=>{for(const img of document.images)img.loading='eager';await Promise.all([...document.images].map(img=>img.decode().catch(()=>{})));}")
    # All request stubs are identical; compare the rendered content, not external asset availability.
    shot=await page.screenshot(full_page=True,animations='disabled')
    dimensions=await page.locator('#'+r['rootId']).bounding_box()
    checks={'rootCount':await page.locator('#'+r['rootId']).count(),'h1Count':await page.locator('#'+r['rootId']+' h1').count(),'headerVisible':await page.locator('header').first.is_visible(),'footerVisible':await page.locator('footer').is_visible()}
    if kind=='pilot':
        assert await page.locator('meta[name="description"]').get_attribute('content')==r['seo']['description']
        if r['id']=='metaunix_connected-fab':
            tabs=page.locator('[data-path]');await tabs.first.focus();await tabs.first.press('End');assert await tabs.last.get_attribute('aria-selected')=='true'
        await page.evaluate("async()=>{history.pushState({},'', '/__native');await window.__YC_SITE_CORE_VALIDATION__.sync()}")
        assert await page.locator('#'+r['rootId']).count()==0
        assert await page.locator('#'+r['pageId']).is_visible()
        assert await page.locator('link[rel="stylesheet"]').count()==0
        await page.evaluate("async p=>{history.pushState({},'',p);await window.__YC_SITE_CORE_VALIDATION__.sync()}",r['paths'][0])
        assert await page.locator('#'+r['rootId']).count()==1
    assert not errors,errors
    debug=await page.locator('#'+r['rootId']).evaluate("el=>({font:getComputedStyle(el).fontFamily,html:el.outerHTML.length,height:el.getBoundingClientRect().height,head:[...document.querySelectorAll('link[rel=stylesheet]')].map(x=>x.href)})")
    await context.close()
    return shot,dimensions,checks,debug

async def main():
    async with async_playwright() as p:
        launch={'args':['--no-sandbox']}
        if os.environ.get('YC_CHROMIUM_EXECUTABLE'): launch['executable_path']=os.environ['YC_CHROMIUM_EXECUTABLE']
        browser=await p.chromium.launch(**launch)
        for r in ROUTES:
            for width in [1440,390]:
                old,oldbox,oldchecks,olddebug=await render(browser,r,width,'legacy')
                new,newbox,newchecks,newdebug=await render(browser,r,width,'pilot')
                a,b=Image.open(io.BytesIO(old)).convert('RGB'),Image.open(io.BytesIO(new)).convert('RGB')
                equal=a.size==b.size and ImageChops.difference(a,b).getbbox() is None
                row={'id':r['id'],'viewportWidth':width,'samePixelOutput':equal,'sameRootBounds':oldbox==newbox,'sameStructureChecks':oldchecks==newchecks,'legacyChecks':oldchecks,'pilotChecks':newchecks,'screenshotSize':a.size,'legacyBounds':oldbox,'pilotBounds':newbox,'legacyDebug':olddebug,'pilotDebug':newdebug}
                RESULTS.append(row)
                if not equal:
                    (B/'evidence'/f"{r['id']}-{width}-legacy.png").write_bytes(old)
                    (B/'evidence'/f"{r['id']}-{width}-pilot.png").write_bytes(new)
                assert equal and oldchecks==newchecks and oldbox==newbox,row
        await browser.close()
    result={'scope':'Isolated Chromium on synthetic Sixshop page shells; original CSS, all remote fonts/images/video replaced by identical local responses. Not production Sixshop or live asset availability.','passed':len(RESULTS),'failed':0,'comparisons':RESULTS}
    (B/'evidence/browser-results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
    print(json.dumps(result,ensure_ascii=False,indent=2))

asyncio.run(main())
