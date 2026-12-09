/* Build adapters only from the three inspected source snapshots. No eval of source. */
const fs=require('node:fs'),path=require('node:path'),acorn=require('acorn');
const B=path.resolve(__dirname,'..');
function snapshot(id){return JSON.parse(fs.readFileSync(path.join(B,'evidence',id+'.json'),'utf8'));}
function declarations(id){
 const s=snapshot(id),tree=acorn.parse(s.content,{ecmaVersion:'latest'}),vars=new Map(),functions=new Map();
 function visit(n){if(!n||typeof n!=='object')return;if(n.type==='VariableDeclarator'&&n.id.type==='Identifier')vars.set(n.id.name,n.init);if(n.type==='FunctionDeclaration')functions.set(n.id.name,n);for(const [k,v]of Object.entries(n)){if(k==='loc')continue;if(Array.isArray(v))v.forEach(visit);else if(v&&typeof v==='object')visit(v);}}
 visit(tree);return {s,vars,functions,raw:n=>s.content.slice(n.start,n.end)};
}
function emit(id,body){fs.writeFileSync(path.join(B,'runtime/adapters',id+'.js'),`/* Lifecycle port; source blob ${snapshot(id).sha}. */\n(function(w){'use strict';\nconst document=w.document;\nw.YCSiteAdapters=w.YCSiteAdapters||{};\nw.YCSiteAdapters[${JSON.stringify(id)}]={lifecycleVersion:1,async mount(ctx){\n${body.replace(/ctx\.scope\.stylesheet\(ctx\.route\.styleUrl\);/g,'await ctx.scope.stylesheetReady(ctx.route.styleUrl);')}\n}};\n})(window);\n`);}
let d=declarations('yc-sme');
emit('yc-sme',`const CONTENT=${d.raw(d.vars.get('CONTENT'))};
ctx.scope.stylesheet(ctx.route.styleUrl);
ctx.scope.class(document.documentElement,'yc-sme-route-active');
const {content:root}=ctx.root();root.setAttribute('data-yc-sme-landing','');root.innerHTML=CONTENT;
ctx.scope.hide(ctx.page);ctx.refreshLinks();return {};`);
d=declarations('metaunix_connected-fab');
emit('metaunix_connected-fab',`const CONTENT=${d.raw(d.vars.get('CONTENT'))};
ctx.scope.stylesheet(ctx.route.styleUrl);
const {content:root}=ctx.root();root.innerHTML=CONTENT;ctx.scope.hide(ctx.page);
const ASSET_BASE='https://changgyupark.github.io/metaunix_connected-fab/';
root.querySelectorAll('[src^="assets/"]').forEach(el=>el.setAttribute('src',new w.URL(el.getAttribute('src'),ASSET_BASE).href));
const tabs=Array.from(root.querySelectorAll('[data-path]'));
function selectTab(b){tabs.forEach(t=>{const on=t===b;t.setAttribute('aria-selected',String(on));t.tabIndex=on?0:-1;const panel=root.querySelector('#path-'+t.dataset.path);if(panel)panel.hidden=!on;});}
tabs.forEach((b,i)=>{
 ctx.scope.listen(b,'click',()=>selectTab(b));
 ctx.scope.listen(b,'keydown',e=>{if(['ArrowRight','ArrowLeft','Home','End'].includes(e.key)){e.preventDefault();const n=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;selectTab(tabs[n]);tabs[n].focus();}});
});if(tabs.length)selectTab(tabs[0]);
root.querySelectorAll('a[data-mail], a[href^="mailto:"], a[href="#consult"]').forEach(a=>{a.href='https://wkf.ms/4eNym5w';a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('data-utm-form','');});
const guideNote=root.querySelector('#guide .cta-note');if(guideNote)guideNote.textContent='신청 버튼을 누르면 무료 가이드북 신청 폼이 새 탭으로 열립니다.';
const consultNote=root.querySelector('#consult .cta-note');if(consultNote)consultNote.textContent='상담 신청 버튼을 누르면 신청 폼이 새 탭으로 열립니다.';
ctx.refreshLinks();return {};`);
d=declarations('fusion-claude-ency');
// Preserve the existing asset/video builders; scope every listener and observer.
const functions=['applyImages','applyInsetImages','applyVideos','initializeAnimations'].map(name=>d.raw(d.functions.get(name))
 .replace(/img\.addEventListener\(/g,"ctx.scope.listen(img,")
 .replace(/new IntersectionObserver\(/g,'new w.IntersectionObserver(')
 .replace(/window\.matchMedia/g,'w.matchMedia')
 .replace(/revealObserver\.observe\(el\)/g,'revealObserver.observe(el)')
).join('\n');
emit('fusion-claude-ency',`const CONTENT=${d.raw(d.vars.get('CONTENT'))};
const MARKUP=${d.raw(d.vars.get('MARKUP'))};
const FALLBACK_ALT=${d.raw(d.vars.get('FALLBACK_ALT'))};
const D=document;let revealObserver=null,flowObserver=null;
ctx.scope.cleanup(()=>{revealObserver?.disconnect();flowObserver?.disconnect();});
${functions}
ctx.scope.stylesheet(ctx.route.styleUrl);ctx.scope.class(D.body,'ency-fusion-claude-route-active');
const {content:root}=ctx.root();root.innerHTML=MARKUP;ctx.scope.hide(ctx.page);
applyImages(root);applyInsetImages(root);applyVideos(root);
root.querySelectorAll('a.js-guide, a.js-consult').forEach(a=>{
 const guide=a.classList.contains('js-guide');a.dataset.encyBaseHref=a.getAttribute('href')||'';
 a.href=guide?CONTENT.guideFormUrl:CONTENT.consultFormUrl;a.target='_blank';a.rel='noopener noreferrer';a.dataset.encyFormType=guide?'guide':'consult';a.removeAttribute('title');
});
initializeAnimations(root);ctx.refreshLinks();return {};`);
const manifest=JSON.parse(fs.readFileSync(path.join(B,'runtime/manifest.json'),'utf8'));
const descriptions={
 'yc-sme':'2027년 중소기업 혁신바우처 사업 준비를 위한 YC코퍼레이션 사전 상담. 시제품 제작·생산관리 시스템(MES) 구축 분야와 신청 자격·지원 절차를 확인하세요.',
 'metaunix_connected-fab':'건축·건설(AEC)과 제조(D&M)를 연결하는 메타유닉스의 Autodesk 통합 워크플로우. 설계·제조·시공 데이터 연계 사례와 무료 가이드북을 확인하세요.',
 'fusion-claude-ency':'Claude와 Autodesk Fusion의 AI 설계부터 ENCY CAM 가공경로·시뮬레이션까지. 실제 시연 영상, 기술 가이드북 및 도입 상담을 확인하세요.'
};
for(const r of manifest){r.pilotEnabled=Object.hasOwn(descriptions,r.id);if(r.pilotEnabled){r.adapterUrl='adapters/'+r.id+'.js';r.adapterStatus='ported-pilot';r.sourceBlob=snapshot(r.id).sha;r.rootPlacement=r.id==='metaunix_connected-fab'?'before':'after';r.seo.description=descriptions[r.id];r.seo.status='page-specific-draft-20261209';}}
fs.writeFileSync(path.join(B,'runtime/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
console.log('Built three adapters; 26 routes remain disabled in the pilot.');
