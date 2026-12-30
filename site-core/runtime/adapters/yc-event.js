/* Phase 8: pinned original YC education calendar, Shadow DOM and UI. */
(function(global){
'use strict';
const adapters=global.YCSiteAdapters||(global.YCSiteAdapters={});
adapters['yc-event']={lifecycleVersion:1,async mount(ctx){
  const CSS_URL='https://changgyupark.github.io/yc-event/yc-event.css?v=20261201-02';
  const CALENDAR_ID='8c95ebc71dd122c5584b1ed8f8d4dbaa40b0fdf89120da73b5070096de72430a@group.calendar.google.com';
  const CALENDAR_API_KEY='AIzaSyBA2Mc3O8VvGy9An6N0lAlVJVXyVZx1saE';
  const CALENDAR_TIME_ZONE='Asia/Seoul';
  const LANDING_HTML="<a class=\"skip\" href=\"#main\">본문 바로가기</a>\n\n<main id=\"main\"><section class=\"hero\"><div class=\"wrap hero-grid\"><div class=\"fade\"><p class=\"eyebrow\">YC 통합 교육센터</p><h1><span class=\"hero-light\">현장에서 쓰는 기술,</span><br><em>교육에서 시작됩니다.</em></h1><p class=\"lead\">설계부터 가공, 디지털 제조까지.<br>YC와 함께 내 업무에 맞는 실무교육을 찾아보세요.</p><div class=\"actions\"><a class=\"btn\" href=\"#catalog\">전체 교육 찾아보기 <span class=\"arrow\">↗</span></a><a class=\"btn out\" href=\"#custom\">기업 맞춤교육</a></div><div class=\"brands\" aria-label=\"교육 솔루션\"><span class=\"hero-logo\"><img src=\"https://ik.imagekit.io/smartware/kofurn/kofurn-ency.png?updatedAt=1787551045787\" alt=\"ENCY\" onerror=\"this.hidden=true;this.nextElementSibling.hidden=false\"><span hidden>ENCY</span></span><span class=\"hero-logo\"><img src=\"https://ik.imagekit.io/smartware/kofurn/kofurn-fusion.png?updatedAt=1787551045769\" alt=\"Fusion\" onerror=\"this.hidden=true;this.nextElementSibling.hidden=false\"><span hidden>Fusion</span></span><span class=\"hero-logo\"><img src=\"https://ik.imagekit.io/smartware/yc/yc-mainpage/carveco.png?updatedAt=1795406741419\" alt=\"Carveco\" onerror=\"this.hidden=true;this.nextElementSibling.hidden=false\"><span hidden>Carveco</span></span></div></div><div class=\"hero-media fade\"><div class=\"hero-visual\" aria-label=\"교육 일정\"><div class=\"visual-head\"><strong>통합 일정</strong></div><div class=\"visual-body\"><div class=\"mini-month\"><span id=\"miniMonth\"></span><div class=\"mini-nav\"><button type=\"button\" data-mini-month=\"-1\" aria-label=\"이전 달\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15.5 5l-7 7 7 7\"/></svg></button><button type=\"button\" data-mini-month=\"1\" aria-label=\"다음 달\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8.5 5l7 7-7 7\"/></svg></button></div></div><div class=\"mini-cal\" id=\"miniCal\"></div><div id=\"miniEvents\"></div></div></div></div></div></section>\n<section id=\"upcoming\" class=\"section\"><div class=\"wrap\"><div class=\"section-head\"><div><h2 id=\"upcomingTitle\">다가오는 일정</h2></div><a class=\"textlink\" href=\"#catalog\">전체 일정 보기 ↗</a></div><div id=\"upcomingCards\" class=\"upcoming\"></div></div></section>\n<section id=\"catalog\" class=\"section alt\"><div class=\"wrap\"><div class=\"section-head\"><div><h2>나에게 맞는 일정 찾기</h2><p>관심 솔루션과 산업, 지역 및 일정 유형을 선택해 확인하세요.</p></div></div><div class=\"filters\" id=\"filters\"></div><div class=\"toolbar\"><div class=\"toolbar-left\"><strong>전체 <span id=\"count\">0</span>개 일정</strong><button id=\"reset\" class=\"textlink\" type=\"button\">초기화</button></div><div class=\"toggle\" aria-label=\"일정 보기 방식\"><button id=\"listMode\" aria-pressed=\"true\">리스트</button><button id=\"calMode\" aria-pressed=\"false\">캘린더</button></div></div><div id=\"results\" aria-live=\"polite\"></div></div></section>\n<section class=\"section apply-guide\" id=\"apply-guide\"><div class=\"wrap\"><div class=\"section-head\"><div><h2>신청 전 확인해주세요</h2><p>과정별 세부 운영 내용은 일정 상세정보에서 확인할 수 있습니다.</p></div><a class=\"textlink\" href=\"#catalog\">일정 확인하기 ↗</a></div><div class=\"apply-guide-grid\"><article class=\"apply-guide-card\"><span>01</span><h3>참가 대상</h3><p>과정별 추천 대상과 난이도를 일정 상세에서 확인하세요.</p></article><article class=\"apply-guide-card\"><span>02</span><h3>교육비 · 참가비</h3><p>비용과 교재 포함 여부 등 세부 조건을 확인하세요.</p></article><article class=\"apply-guide-card\"><span>03</span><h3>교육 장소</h3><p>회차별 교육 장소와 준비 사항은 일정 상세에서 확인하세요.</p></article></div><p class=\"apply-guide-note\">신청 완료 후 확정 여부와 추가 안내는 각 신청 페이지에서 확인해주세요.</p></div></section><section class=\"section custom\" id=\"custom\"><div class=\"wrap custom-grid\"><div><p class=\"eyebrow\">기업 맞춤교육</p><h2>우리 회사의 업무에<br>맞춘 교육이 필요하다면.</h2><p class=\"sub\">실무 환경과 사용 솔루션, 교육 인원에 맞춰 필요한 교육을 상담하세요. 교육 일정과 커리큘럼은 협의 후 안내됩니다.</p><button class=\"btn\" id=\"customApply\" disabled>상담 준비 중</button></div><div class=\"custom-list\"><div class=\"custom-item\"><span class=\"n\">01</span><div><h3>기업 단체교육</h3><p>팀 단위로 필요한 실무 역량을 함께 학습</p></div></div><div class=\"custom-item\"><span class=\"n\">02</span><div><h3>현장 방문교육</h3><p>기업의 업무 환경에 맞춰 방문교육 상담</p></div></div><div class=\"custom-item\"><span class=\"n\">03</span><div><h3>교육기관 맞춤교육</h3><p>교원 및 학생 대상 교육과 실습 과정 상담</p></div></div></div></div></section>\n<section class=\"section\" id=\"online\"><div class=\"wrap\"><div class=\"section-head\"><div><h2>온라인 상시교육</h2><p>정해진 일정 없이 상시 수강할 수 있는 온라인 과정입니다.</p></div></div><div class=\"online-grid\" id=\"onlineCards\"></div></div></section>\n<section class=\"section alt\" id=\"infra\"><div class=\"wrap\"><div class=\"section-head\"><div><h2>전국 교육장 안내</h2><p>수도권부터 충청, 영남권까지 4곳의 교육장에서 실습을 진행합니다. 회차별 교육장은 일정에서 확인하세요.</p></div></div><div class=\"venue-grid\"><article class=\"venue-card\"><span class=\"venue-region\">SEOUL</span><h3>YC College</h3><p>서울특별시 성동구 마조로3길 10, 1F YC College</p><a href=\"https://www.google.com/maps/search/?api=1&amp;query=서울특별시%20성동구%20마조로3길%2010%20YC%20College\" target=\"_blank\" rel=\"noopener\">위치 확인 ↗</a></article><article class=\"venue-card\"><span class=\"venue-region\">GYEONGGI</span><h3>YC Factory</h3><p>경기도 화성시 정남면 귀래리 461, YC Factory</p><a href=\"https://www.google.com/maps/search/?api=1&amp;query=경기도%20화성시%20정남면%20귀래리%20461\" target=\"_blank\" rel=\"noopener\">위치 확인 ↗</a></article><article class=\"venue-card\"><span class=\"venue-region\">CHEONAN</span><h3>천안 교육장</h3><p>충청남도 천안시 서북구 천안천4길 32</p><a href=\"https://www.google.com/maps/search/?api=1&amp;query=충청남도%20천안시%20서북구%20천안천4길%2032\" target=\"_blank\" rel=\"noopener\">위치 확인 ↗</a></article><article class=\"venue-card\"><span class=\"venue-region\">CHANGWON</span><h3>창원 교육장</h3><p>경상남도 창원시 성산구 용지로169번길 11-31, 3층</p><a href=\"https://www.google.com/maps/search/?api=1&amp;query=경상남도%20창원시%20성산구%20용지로169번길%2011-31\" target=\"_blank\" rel=\"noopener\">위치 확인 ↗</a></article></div></div></section><section class=\"section\" id=\"faq\"><div class=\"wrap faq-grid\"><div><h2>자주 묻는 질문</h2><p class=\"sub\">교육 신청 전에 확인해 보세요.</p></div><div class=\"faq-list\"><details><summary>교육은 어떻게 신청하나요?</summary><p>원하는 교육의 상세정보 또는 신청 버튼을 선택하면 해당 브랜드의 기존 교육 페이지나 신청 양식으로 이동합니다.</p></details><details><summary>교육비는 어디에서 확인할 수 있나요?</summary><p>교육별 상세 안내에서 무료·유료 여부와 비용을 확인할 수 있습니다. 비용이 정해지지 않은 교육은 별도 문의로 안내됩니다.</p></details><details><summary>기업 방문교육도 가능한가요?</summary><p>기업 맞춤교육 상담을 통해 희망 솔루션, 교육 인원, 일정 등을 문의할 수 있습니다.</p></details><details><summary>일정이 맞는 교육이 없으면 어떻게 하나요?</summary><p>다른 지역이나 솔루션의 교육을 찾아보거나, 기업 맞춤교육 상담을 이용해 주세요.</p></details></div></div></section></main>\n<dialog id=\"modal\"><div class=\"modal-inner\" id=\"modalContent\"></div></dialog>";

    const {host:nextHost,content:shadow}=ctx.root(true);
    nextHost.setAttribute('data-yc-event-root','true');
    nextHost.style.display='block';nextHost.style.width='100%';
    await ctx.scope.stylesheetReady(CSS_URL,shadow);
    ctx.scope.assertActive();
    const template=document.createElement('template');
    template.innerHTML=LANDING_HTML;shadow.appendChild(template.content.cloneNode(true));

    ctx.scope.hide(ctx.page);
    ctx.scope.listen(shadow,'click',event=>{
      const anchor=event.composedPath().find(node=>node&&node.tagName==='A'&&node.getAttribute);
      if(!anchor)return;
      const href=anchor.getAttribute('href')||'';
      if(!href.startsWith('#')||href.length<2)return;
      let targetId;try{targetId=decodeURIComponent(href.slice(1));}catch(e){targetId=href.slice(1);}
      const target=shadow.getElementById(targetId);
      if(target){event.preventDefault();target.scrollIntoView({behavior:'smooth',block:'start'});}
    },true);
    (async()=>{'use strict';

const q=new URLSearchParams(location.search);
const UTM_KEYS=['utm_source','utm_medium','utm_campaign','utm_content','utm_term'];
const UTM_STORE_KEY='yc_event_education_utm_v1';
function getStoredUtm(){
  let saved={};
  try{saved=JSON.parse(sessionStorage.getItem(UTM_STORE_KEY)||'{}')||{};}catch(e){}
  const incoming=new URLSearchParams(location.search);
  const hasIncoming=UTM_KEYS.some(k=>incoming.has(k));
  if(hasIncoming){
    saved={};
    for(const key of UTM_KEYS)if(incoming.has(key))saved[key]=incoming.get(key);
    try{sessionStorage.setItem(UTM_STORE_KEY,JSON.stringify(saved));}catch(e){}
  }
  return saved;
}
const trackedUrl=(raw,forceUtm=false)=>{
  if(!raw)return null;
  try{
    const u=new URL(raw,location.href);
    if(!['http:','https:'].includes(u.protocol))return null;
    const isForm=forceUtm||u.hostname==='forms.monday.com'||u.hostname==='wkf.ms'||(u.hostname.endsWith('.monday.com')&&u.pathname.includes('/forms/'));
    if(isForm){
      const values=getStoredUtm();
      for(const key of UTM_KEYS)if(Object.prototype.hasOwnProperty.call(values,key))u.searchParams.set(key,values[key]);
    }
    return u.href;
  }catch(e){return null}
};const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'});const now=()=>{let p=fmt.formatToParts(new Date());return ['year','month','day'].map(k=>p.find(x=>x.type===k).value).join('-')};const today=now();const shift=(d,n)=>{let t=new Date(d+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)};const offset=n=>shift(today,n);
const taxonomy={solution:{ency:'ENCY CAM',fusion:'Fusion',carveco:'Carveco',inventor:'Inventor'},industry:{machining:'부품가공',mold:'금형',wood:'목공/가구',sign:'사인/조각',design:'기계설계'},region:{seoul:'서울',gyeonggi:'경기',chungnam:'충남',incheon:'인천',busan:'부산',daejeon:'대전',daegu:'대구',gwangju:'광주',ulsan:'울산',sejong:'세종',gangwon:'강원',chungbuk:'충북',jeonbuk:'전북',jeonnam:'전남',gyeongbuk:'경북',gyeongnam:'경남',jeju:'제주'},type:{regular:'정기교육',seminar:'세미나',webinar:'웨비나',event:'행사'}};
const programs=[{"id":"ency-regular","title":"ENCY 정기교육","brand":"ENCY","solutions":["ency"],"industries":[],"type":"regular","description":"교육 과정, 일정 및 신청 방법은 ENCY 교육 페이지에서 확인하세요.","detailUrl":"https://www.encycadcam.co.kr/edu","applyUrl":null},{"id":"fusion-regular","title":"Fusion 교육","brand":"Fusion","solutions":["fusion"],"industries":[],"type":"regular","description":"교육 과정, 일정 및 신청 방법은 Fusion 교육 페이지에서 확인하세요.","detailUrl":"https://nextwood.co.kr/fusionclass","applyUrl":null},{"id":"carveco-regular","title":"Carveco 교육","brand":"Carveco","solutions":["carveco"],"industries":[],"type":"regular","description":"교육 과정, 일정 및 신청 방법은 Carveco 교육 페이지에서 확인하세요.","detailUrl":"https://nextwood.co.kr/artcamclass","applyUrl":null},{"id":"yc-online","title":"YC 온라인 교육","brand":"YC","solutions":[],"industries":[],"type":"online","description":"필요한 강의를 온라인에서 찾아보세요.","detailUrl":"https://ycc.liveklass.com/","applyUrl":null},{"id":"ency-online","title":"ENCY 온라인 교육","brand":"ENCY","solutions":["ency"],"industries":[],"type":"online","description":"ENCY 온라인 교육 과정과 학습 안내를 확인하세요.","detailUrl":"https://www.encycadcam.co.kr/eduonline","applyUrl":null},{"id":"yc-custom","title":"기업 맞춤교육","brand":"YC","solutions":[],"industries":[],"type":"custom","description":"기업 맞춤교육 안내 및 상담","detailUrl":"https://www.ycgroup.co.kr/education","applyUrl":null}];
const solutionPages={ency:'https://www.encycadcam.co.kr/edu',fusion:'https://nextwood.co.kr/fusionclass',carveco:'https://nextwood.co.kr/artcamclass'};
const knownIndustryAliases={'부품가공':'machining','금형':'mold','목공/가구':'wood','사인/조각':'sign','기계설계':'design'};
const knownRegionAliases={'서울':'seoul','서울시':'seoul','서울특별시':'seoul','경기':'gyeonggi','경기도':'gyeonggi','인천':'incheon','부산':'busan','대전':'daejeon','대구':'daegu','광주':'gwangju','울산':'ulsan','세종':'sejong','강원':'gangwon','충북':'chungbuk','충청북도':'chungbuk','충남':'chungnam','충청남도':'chungnam','전북':'jeonbuk','전라북도':'jeonbuk','전남':'jeonnam','전라남도':'jeonnam','경북':'gyeongbuk','경상북도':'gyeongbuk','경남':'gyeongnam','경상남도':'gyeongnam','제주':'jeju'};
const normalizeText=value=>String(value??'').normalize('NFKC').replace(/\s+/g,'').toLowerCase();
const slugify=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[^a-z0-9가-힣]+/g,'-').replace(/^-+|-+$/g,'').slice(0,64)||'education';
function ensureTaxonomy(group,label){
  const raw=String(label??'').trim();
  if(!raw)return null;
  const norm=normalizeText(raw);
  const found=Object.entries(taxonomy[group]||{}).find(([key,value])=>normalizeText(value)===norm);
  if(found)return found[0];
  const key=group+'-'+slugify(raw);
  taxonomy[group][key]=raw;
  return key;
}
function splitLabels(value){
  return String(value??'').split(/[,;|]+/).map(x=>x.trim()).filter(Boolean);
}
function descriptionText(value){
  let html=String(value??'');
  html=html.replace(/<a\b[^>]*href=["']([^"']+)["'][^>]*>[\s\S]*?<\/a>/gi,'$1');
  html=html.replace(/<br\s*\/?\s*>/gi,'\n').replace(/<\/(?:p|div|li|tr|h[1-6])\s*>/gi,'\n').replace(/<li\b[^>]*>/gi,'- ');
  html=html.replace(/<[^>]*>/g,'').replace(/&nbsp;|&#160;/gi,' ');
  const decoder=document.createElement('textarea');
  decoder.innerHTML=html;
  return decoder.value.replace(/\r/g,'').replace(/[ \t]+\n/g,'\n').trim();
}
function parseEventDescription(description){
  const aliases={
    '솔루션':'solution','브랜드':'brand','교육브랜드':'brand','교육주관':'brand','주관':'brand','교육기관':'brand','운영기관':'brand',
    '산업':'industry','지역':'region','교육지역':'region','유형':'type','교육유형':'type','일정유형':'type','일정구분':'type','행사유형':'type','행사구분':'type','카테고리':'type','분류':'type',
    '장소':'venue','교육장소':'venue','교육장':'venue','주소':'venue',
    '썸네일':'thumbnail','썸네일url':'thumbnail','썸네일이미지':'thumbnail','이미지url':'thumbnail','교육비':'fee','비용':'fee','참가비':'fee','참가비용':'fee','수강료':'fee',
    '교육대상':'target','대상':'target','참가대상':'target','참여대상':'target',
    '정원':'capacity','모집정원':'capacity','참가인원':'capacity',
    '준비물':'requirements','준비사항':'requirements','사전준비':'requirements',
    '문의':'contact','문의처':'contact','연락처':'contact','담당자':'contact','교육문의':'contact',
    '신청마감':'registrationDeadline','접수마감':'registrationDeadline','모집마감':'registrationDeadline',
    '모집시작':'registrationOpen','접수시작':'registrationOpen','신청시작':'registrationOpen',
    '신청':'applyUrl','신청링크':'applyUrl','신청url':'applyUrl','신청페이지':'applyUrl','신청페이지url':'applyUrl','신청폼':'applyUrl','신청폼링크':'applyUrl','접수':'applyUrl','접수링크':'applyUrl','접수페이지':'applyUrl','등록링크':'applyUrl','등록페이지':'applyUrl','교육신청':'applyUrl','신청하기':'applyUrl','참가신청':'applyUrl','참가신청링크':'applyUrl','참가링크':'applyUrl',
    '상세페이지':'detailUrl','교육페이지':'detailUrl','교육안내':'detailUrl','상세안내':'detailUrl','안내페이지':'detailUrl',
    '난이도':'level','소개':'description','교육소개':'description','일정소개':'description','상태':'status','모집상태':'status'
  };
  const result={};
  let activeField=null;
  for(const rawLine of descriptionText(description).split(/\r?\n/)){
    const cleanLine=rawLine.trim().replace(/^[-•*]\s*/,'');
    if(!cleanLine)continue;
    const labelOf=v=>normalizeText(v.replace(/[\[\]_*]/g,'').replace(/\u0060/g,''));
    const colon=cleanLine.search(/[:：]/);
    const field=colon>=0?aliases[labelOf(cleanLine.slice(0,colon))]:null;
    if(field){
      activeField=field;
      result[field]=cleanLine.slice(colon+1).trim();
    }else if(aliases[labelOf(cleanLine)]){
      activeField=aliases[labelOf(cleanLine)];
    }else if(activeField==='description'){
      result.description=(result.description?'\n':'')+cleanLine;
    }else if(activeField&&!result[activeField]){
      result[activeField]=cleanLine;
    }else{
      activeField=null;
    }
  }
  return result;
}
function safeHttpUrl(value){
  const text=String(value??'').trim();
  if(!text)return null;
  const found=text.match(/https?:\/\/[^\s<>"')\]]+/i);
  const raw=(found?found[0]:text).replace(/^<|>$/g,'').replace(/[),.;]+$/g,'');
  try{
    const candidate=/^https?:\/\//i.test(raw)?raw:'https://'+raw;
    const url=new URL(candidate);
    return ['http:','https:'].includes(url.protocol)?url.href:null;
  }catch(e){return null}
}
function localCalendarDate(value){
  if(!value)return null;
  return new Intl.DateTimeFormat('en-CA',{timeZone:CALENDAR_TIME_ZONE,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value));
}
function datePlus(value,days){
  const d=new Date(value+'T12:00:00Z');
  d.setUTCDate(d.getUTCDate()+days);
  return d.toISOString().slice(0,10);
}
function getSolutionKeys(value){
  return splitLabels(value).map(label=>{
    const norm=normalizeText(label);
    if(norm.includes('ency'))return 'ency';
    if(norm.includes('fusion'))return 'fusion';
    if(norm.includes('carveco')||norm.includes('artcam'))return 'carveco';
    if(norm.includes('inventor'))return 'inventor';
    return ensureTaxonomy('solution',label);
  }).filter(Boolean);
}
function inferKnownSolutionKeys(value){
  const norm=normalizeText(value);
  const keys=[];
  if(norm.includes('ency'))keys.push('ency');
  if(norm.includes('fusion'))keys.push('fusion');
  if(norm.includes('carveco')||norm.includes('artcam'))keys.push('carveco');
  if(norm.includes('inventor'))keys.push('inventor');
  return keys;
}
function getIndustryKeys(value){
  return splitLabels(value).map(label=>{
    const norm=normalizeText(label).replace(/[·ㆍ]/g,'/');
    const alias=knownIndustryAliases[norm]||knownIndustryAliases[normalizeText(label)];
    return alias||ensureTaxonomy('industry',label);
  }).filter(Boolean);
}
function getRegionKey(value){
  const raw=String(value??'').trim();
  if(!raw)return null;
  const norm=normalizeText(raw);
  const alias=knownRegionAliases[norm]||Object.entries(knownRegionAliases).find(([name])=>norm.includes(normalizeText(name)))?.[1];
  return alias||ensureTaxonomy('region',raw);
}
function inferRegionFromLocation(value){
  const norm=normalizeText(value);
  if(!norm)return null;
  return Object.entries(knownRegionAliases).find(([name])=>norm.includes(normalizeText(name)))?.[1]||null;
}
function getTypeKey(value,title=''){
  const raw=String(value??'').trim();
  const norm=normalizeText(raw||title||'정기교육');
  if(norm.includes('웨비나')||norm.includes('webinar'))return 'webinar';
  if(norm.includes('세미나')||norm.includes('seminar'))return 'seminar';
  if(norm.includes('행사')||norm.includes('전시')||norm.includes('expo')||norm.includes('event'))return 'event';
  if(norm.includes('온라인')||norm.includes('상시'))return 'online';
  if(norm.includes('맞춤')||norm.includes('방문교육'))return 'custom';
  if(norm.includes('정기')||norm.includes('교육')||norm==='training')return 'regular';
  return ensureTaxonomy('type',raw||'정기교육')||'regular';
}
async function fetchCalendarEvents(){
  if(!CALENDAR_API_KEY)throw new Error('Calendar API key missing');
  const minDate=datePlus(today,-365);
  const maxDate=datePlus(today,730);
  let pageToken=null;
  const items=[];
  do{
    const params=new URLSearchParams({
      key:CALENDAR_API_KEY,
      timeMin:new Date(minDate+'T00:00:00+09:00').toISOString(),
      timeMax:new Date(maxDate+'T23:59:59+09:00').toISOString(),
      singleEvents:'true',
      orderBy:'startTime',
      maxResults:'2500',
      timeZone:CALENDAR_TIME_ZONE
    });
    if(pageToken)params.set('pageToken',pageToken);
    const requestUrl='https://www.googleapis.com/calendar/v3/calendars/'+encodeURIComponent(CALENDAR_ID)+'/events?'+params.toString();
    const response=await fetch(requestUrl,{cache:'no-store',signal:ctx.signal});
    if(!response.ok)throw new Error('Google Calendar API '+response.status);
    const payload=await response.json();
    items.push(...(payload.items||[]));
    pageToken=payload.nextPageToken||null;
  }while(pageToken);
  return items;
}
function calendarEventToSession(event,index,programMap){
  if(!event?.start)return null;
  const allDay=Boolean(event.start.date);
  const startDate=allDay?event.start.date:localCalendarDate(event.start.dateTime);
  if(!startDate)return null;
  let endDate=startDate;
  if(allDay&&event.end?.date)endDate=datePlus(event.end.date,-1);
  else if(event.end?.dateTime){
    endDate=localCalendarDate(event.end.dateTime)||startDate;
    const endLocalTime=new Intl.DateTimeFormat('en-GB',{timeZone:CALENDAR_TIME_ZONE,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(event.end.dateTime));
    if(endDate>startDate&&endLocalTime==='00:00')endDate=datePlus(endDate,-1);
  }
  if(endDate<startDate)endDate=startDate;
  const meta=parseEventDescription(event.description);
  const type=getTypeKey(meta.type,event.summary);
  if(type==='online'||type==='custom')return null;
  const solutionKeys=[...new Set([...getSolutionKeys(meta.solution),...inferKnownSolutionKeys([meta.brand,event.summary,event.description].join(' '))])];
  const industryKeys=getIndustryKeys(meta.industry);
  const regionKey=getRegionKey(meta.region)||inferRegionFromLocation(event.location)||inferRegionFromLocation(event.summary);
  const title=String(event.summary||'교육 일정').trim();
  const solutionLabel=solutionKeys.map(key=>taxonomy.solution[key]||key).join(' / ');
  const brand=String(meta.brand||solutionLabel||'YC').trim();
  const programId='calendar-'+slugify(title)+'-'+slugify(solutionKeys.join('-')||'yc')+'-'+slugify(type);
  const detailUrl=safeHttpUrl(meta.detailUrl)||solutionKeys.map(key=>solutionPages[key]).find(Boolean)||null;
  const description=String(meta.description||'').trim()||'교육 일정과 신청 방법은 해당 교육 안내에서 확인하세요.';
  const statusText=normalizeText(meta.status||'');
  const override=event.status==='cancelled'?'cancelled':(/취소/.test(statusText)?'cancelled':(/마감|접수종료|모집종료/.test(statusText)?'closed':(/모집예정|접수예정|신청예정/.test(statusText)?'upcoming':undefined)));
  const applyUrl=safeHttpUrl(meta.applyUrl);
  const parseCalendarDate=value=>{const match=String(value||'').match(/(\d{4})[.\/-](\d{1,2})[.\/-](\d{1,2})/);return match?match[1]+'-'+String(match[2]).padStart(2,'0')+'-'+String(match[3]).padStart(2,'0'):null;};
  const registrationDeadline=parseCalendarDate(meta.registrationDeadline);
  const registrationOpen=parseCalendarDate(meta.registrationOpen);
  if(!programMap.has(programId)){
    programMap.set(programId,{
      id:programId,title,brand,solutions:solutionKeys,industries:industryKeys,type,description,detailUrl,applyUrl:null
    });
  }else{
    const existing=programMap.get(programId);
    existing.industries=[...new Set([...(existing.industries||[]),...industryKeys])];
    if((!existing.description||existing.description==='교육 일정과 신청 방법은 해당 교육 안내에서 확인하세요.')&&meta.description)existing.description=String(meta.description).trim();
  }
  return {
    id:event.id||programId+'-'+startDate+'-'+index,
    programId,startDate,endDate,region:regionKey||null,venue:String(meta.venue||event.location||'').trim()||null,
    thumbnail:safeHttpUrl(meta.thumbnail),fee:String(meta.fee||'').trim()||null,level:String(meta.level||'').trim()||null,
    target:String(meta.target||'').trim()||null,capacity:String(meta.capacity||'').trim()||null,requirements:String(meta.requirements||'').trim()||null,contact:String(meta.contact||'').trim()||null,
    registrationDeadline,registrationOpen,applyUrl,detailUrl,override,description:String(meta.description||'').trim()||null
  };
}
function mergeAdjacentSessions(sessions){
  const sorted=[...sessions].sort((a,b)=>a.startDate.localeCompare(b.startDate)||a.endDate.localeCompare(b.endDate));
  const merged=[];
  const signature=s=>[s.programId,s.venue||'',s.thumbnail||'',s.applyUrl||'',s.detailUrl||'',s.fee||'',s.level||'',s.target||'',s.capacity||'',s.requirements||'',s.contact||'',s.registrationDeadline||'',s.registrationOpen||'',s.override||'',s.description||''].join('|');
  for(const session of sorted){
    const last=merged[merged.length-1];
    if(last&&signature(last)===signature(session)&&session.startDate<=datePlus(last.endDate,1)){
      if(session.endDate>last.endDate)last.endDate=session.endDate;
      last.sourceEventIds.push(session.id);
    }else{
      merged.push({...session,sourceEventIds:[session.id]});
    }
  }
  return merged.map(({sourceEventIds,...session})=>session);
}
let data={schemaVersion:'1.0',timezone:CALENDAR_TIME_ZONE,programs:[...programs],sessions:[]};
let loadFailed=false;
try{
  const calendarItems=await fetchCalendarEvents();
  if(ctx.signal.aborted)return;
  const programMap=new Map(data.programs.map(program=>[program.id,program]));
  const converted=calendarItems.map((event,index)=>calendarEventToSession(event,index,programMap)).filter(Boolean);
  data.programs=[...programMap.values()];
  data.sessions=mergeAdjacentSessions(converted);
}catch(error){
  if(ctx.signal.aborted)return;
  loadFailed=true;
  console.warn('[YC Education] Google Calendar load failed:',error?.message||error);
}const el=id=>shadow.getElementById(id);const labels={solution:'솔루션',industry:'산업',region:'지역',type:'일정 유형'};let state={solution:'all',industry:'all',region:'all',type:'all'};for(const k of Object.keys(state))if(q.get(k)&&q.get(k)!=='all')state[k]=q.get(k);let mode='list';const allRows=data.sessions.map(s=>({...s,p:data.programs.find(p=>p.id===s.programId)})).filter(s=>s.p&&s.override!=='cancelled').sort((a,b)=>a.startDate.localeCompare(b.startDate));let rows=allRows.filter(s=>s.endDate>=today);let first=rows[0]?.startDate||today;let month=new Date(first.slice(0,7)+'-01T12:00:00Z');const vals=(r,k)=>k==='solution'?r.p.solutions:k==='industry'?r.p.industries:k==='region'?[r.region]:[r.p.type];const match=(r,except)=>Object.entries(state).every(([k,v])=>k===except||v==='all'||(vals(r,k)||[]).includes(v));const status=r=>r.override==='cancelled'?'cancelled':r.endDate<today?'ended':r.override==='closed'||(r.registrationDeadline&&r.registrationDeadline<today)||r.startDate<today?'closed':r.override==='upcoming'||(r.registrationOpen&&r.registrationOpen>today)?'upcoming':'open';const stLabel={open:'모집중',closed:'모집 마감',ended:'교육 종료',upcoming:'모집 예정',cancelled:'취소'};const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const dateLabel=(s,short=false)=>(short?s.slice(5):s).replaceAll('-','.')+'('+['일','월','화','수','목','금','토'][new Date(s+'T12:00:00Z').getUTCDay()]+')';const range=r=>dateLabel(r.startDate)+(r.startDate===r.endDate?'':' ~ '+dateLabel(r.endDate,r.startDate.slice(0,4)===r.endDate.slice(0,4)));const region=r=>taxonomy.region[r.region]||'지역 미정';const sol=r=>(r.p.solutions||[]).map(x=>taxonomy.solution[x]||x).join(' / ');const badge=r=>`<span class="status ${status(r)}">${stLabel[status(r)]}</span>`;const detail=r=>`<button class="btn out small" data-detail="${esc(r.id)}">상세정보</button>`;const apply=r=>{const explicitApply=r.applyUrl||r.p.applyUrl;const detailLink=r.detailUrl||r.p.detailUrl;const applicationUrl=trackedUrl(explicitApply,true);const informationUrl=trackedUrl(detailLink);const cta=r.p.type==='regular'?'신청하기':'참가 신청하기';if(status(r)!=='open')return `<button class="btn small" disabled>${stLabel[status(r)]}</button>`;if(applicationUrl)return `<a class="btn small" href="${esc(applicationUrl)}" target="_blank" rel="noopener">${cta} ↗</a>`;if(informationUrl)return `<a class="btn small" href="${esc(informationUrl)}" target="_blank" rel="noopener">일정 안내 ↗</a>`;return '<button class="btn small" disabled>신청 준비 중</button>';};
const productStyle={ency:{color:'#008f99',wash:'#e7f7f8',image:"https://ik.imagekit.io/smartware/kofurn/kofurn-ency.png?updatedAt=1787551045787",label:'ENCY'},fusion:{color:'#e26b16',wash:'#fff2e6',image:"https://ik.imagekit.io/smartware/kofurn/kofurn-fusion.png?updatedAt=1787551045769",label:'Fusion'},carveco:{color:'#a88439',wash:'#f6f0df',image:"https://ik.imagekit.io/smartware/yc/yc-mainpage/carveco.png?updatedAt=1795406741419",label:'Carveco'},inventor:{color:'#9c6a18',wash:'#fff5e5',image:'',label:'Inventor'}};const product=r=>productStyle[r.p.solutions?.[0]]||{color:'#0000CC',wash:'#eff0ff',image:'',label:r.p.brand};const productTag=r=>`<span class="product-tag" style="--product:${product(r).color};--productwash:${product(r).wash}"><span class="product-dot"></span>${esc(r.p.brand||product(r).label)}</span>`;const courseImage=r=>{const p=product(r);return `<div class="course-image" style="--product:${p.color};--productwash:${p.wash}">${"<svg class=\"fallback-art\" viewBox=\"0 0 600 340\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid slice\"><defs><pattern id=\"grid\" width=\"30\" height=\"30\" patternUnits=\"userSpaceOnUse\"><path d=\"M30 0H0V30\" fill=\"none\" stroke=\"currentColor\" opacity=\".11\"/></pattern></defs><rect width=\"600\" height=\"340\" fill=\"url(#grid)\"/><g transform=\"translate(300 160)\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linejoin=\"round\" fill=\"none\"><path d=\"M-180 20 0-83 180 20 0 124Z\" fill=\"currentColor\" fill-opacity=\".06\"/><path d=\"M-180 20v38L0 162l180-104V20M0 124v38\"/><path d=\"M-110 12 0-51 110 12 0 75Z\" fill=\"currentColor\" fill-opacity=\".12\"/><path d=\"M-110 12v23L0 99l110-64V12M0 75v24\"/><ellipse cy=\"12\" rx=\"61\" ry=\"35\" stroke-width=\"5\"/><ellipse cy=\"12\" rx=\"34\" ry=\"20\"/><path d=\"M-20-130H20V-43L0-22l-20-21Z\" fill=\"currentColor\" fill-opacity=\".12\"/><path d=\"M0-22V12\" stroke-dasharray=\"4 6\"/><path d=\"M-143-50 110 96M-145-20 80 111\" stroke-dasharray=\"5 8\" opacity=\".4\"/></g></svg>".replaceAll('id="grid"','id="grid-'+esc(r.id)+'"').replaceAll('url(#grid)','url(#grid-'+esc(r.id)+')')}<div class="course-logo-box">${p.image?`<img loading="lazy" src="${p.image}" alt="${esc(p.label)}" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span hidden>${esc(p.label)}</span>`:`<span>${esc(p.label)}</span>`}</div></div>`};
let miniView=new Date(today.slice(0,7)+'-01T12:00:00Z');let selectedDate=allRows.find(r=>r.startDate<=today&&r.endDate>=today)?.startDate||allRows[0]?.startDate||today;
function mini(){let y=miniView.getUTCFullYear(),m=miniView.getUTCMonth(),n=new Date(Date.UTC(y,m+1,0)).getUTCDate(),w=new Date(Date.UTC(y,m,1)).getUTCDay();el('miniMonth').textContent=`${y}년 ${m+1}월`;let h=['일','월','화','수','목','금','토'].map(x=>`<span class="dayname">${x}</span>`).join('')+'<span></span>'.repeat(w);for(let d=1;d<=n;d++){let dt=`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`,first=allRows.find(r=>r.startDate<=dt&&r.endDate>=dt);h+=first?`<button type="button" class="mini-day has-event${dt===selectedDate?' selected':''}${dt===today?' today':''}" data-detail="${esc(first.id)}" data-date="${dt}" style="--event-color:${product(first).color};--event-wash:${product(first).wash}" aria-label="${dt} ${esc(first.p.title)} 상세보기">${d}</button>`:`<span class="mini-day${dt===selectedDate?' selected':''}${dt===today?' today':''}">${d}</span>`}h+='<span aria-hidden="true"></span>'.repeat(42-w-n);el('miniCal').innerHTML=h;el('miniEvents').innerHTML=allRows.filter(r=>r.startDate<=`${y}-${String(m+1).padStart(2,'0')}-${n}`&&r.endDate>=`${y}-${String(m+1).padStart(2,'0')}-01`).slice(0,2).map(r=>`<div class="preview-line" data-detail="${esc(r.id)}" data-date="${r.startDate}" role="button" tabindex="0"><div class="preview-date">${Number(r.startDate.slice(5,7))}월<strong>${r.startDate.slice(8)}</strong></div><div><b>${esc(r.p.title)}</b><small>${esc(sol(r))} · ${esc(region(r))}</small></div>${badge(r)}</div>`).join('')||'<p class="mini-empty">이 달의 등록된 일정이 없습니다.</p>'}
function feeLabel(value){const raw=String(value??'').trim();if(!raw)return '비용 별도 안내';if(raw==='무료'||/^0\s*원?$/.test(raw))return '무료';const m=raw.match(/^([\d,]+)\s*원?(\s*\(.*\))?$/);return m?Number(m[1].replaceAll(',','')).toLocaleString('ko-KR')+'원'+(m[2]||''):raw;}
function cityLabel(r){const v=String(r.venue||'');if(/온라인|\bzoom\b|웨비나/i.test(v)||(!v&&r.p.type==='webinar'))return '온라인';const metro=v.match(/서울|부산|대구|인천|광주광역시|대전|울산|세종/);if(metro)return metro[0].replace('광역시','');const city=v.match(/(?:^|\s)([가-힣]{2,8})(?:시|군)(?=\s|,|$)/);return city?city[1]:region(r);}
function upcoming(){const rail=el('upcomingCards');const items=rows.filter(r=>['open','upcoming','closed'].includes(status(r))).slice(0,12);if(!items.length){rail.innerHTML='<div class="empty">'+(loadFailed?'일정을 불러오지 못했습니다.':'등록된 일정이 없습니다.')+'</div>';return;}rail.innerHTML=items.map(r=>{const p=product(r);return `<article class="schedule-card is-clickable" data-detail="${esc(r.id)}" role="button" tabindex="0" aria-label="${esc(r.p.title)} 상세보기"><div class="schedule-thumb">${courseImage(r)}${r.thumbnail?`<img class="event-thumb" loading="lazy" src="${esc(r.thumbnail)}" alt="" onerror="this.hidden=true">`:''}<div class="schedule-flags"><span>${esc(taxonomy.type[r.p.type]||r.p.type)}</span><span class="flag-${status(r)}">${stLabel[status(r)]}</span></div><div class="schedule-logo">${p.image?`<img loading="lazy" src="${esc(p.image)}" alt="${esc(r.p.brand)}" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span hidden>${esc(r.p.brand)}</span>`:`<span>${esc(r.p.brand)}</span>`}</div></div><div class="schedule-body"><h3>${esc(r.p.title)}</h3><p class="schedule-date">${range(r)}</p><span class="schedule-fee">${esc(feeLabel(r.fee))}</span><p class="schedule-city"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>${esc(cityLabel(r))}</p></div></article>`;}).join('');}
function filters(){el('filters').innerHTML=Object.keys(state).map(k=>{let base=rows.filter(r=>match(r,k));let options=Object.entries(taxonomy[k]).filter(([v])=>base.some(r=>(vals(r,k)||[]).includes(v)));let selected=state[k];if(selected!=='all'&&!options.some(([v])=>v===selected))options.unshift([selected,taxonomy[k][selected]||selected]);if(!options.length)return '';return `<div class="field"><label for="f-${k}">${labels[k]}</label><select id="f-${k}" data-filter="${k}"><option value="all">전체 ${labels[k]}</option>${options.map(([v,t])=>`<option value="${esc(v)}" ${v===selected?'selected':''}>${esc(t)}</option>`).join('')}</select></div>`}).join('')}
function empty(){if(!rows.length)return '<div class="empty"><strong>'+(loadFailed?'일정을 불러오지 못했습니다.':'현재 등록된 일정이 없습니다.')+'</strong>'+(loadFailed?'잠시 후 다시 확인해 주세요.':'온라인 상시교육을 확인하거나 맞춤교육을 문의해 보세요.')+'<div><a class="btn out small" href="#upcoming">다가오는 일정</a> <a class="btn small" href="#custom">맞춤교육 안내</a></div></div>';return '<div class="empty"><strong>조건에 맞는 일정이 없습니다.</strong>다른 조건으로 검색하거나 맞춤교육을 문의해 보세요.<div><button class="btn out small" data-reset>전체 일정 보기</button> <a class="btn small" href="#custom">맞춤교육 안내</a></div></div>'}
function render(){filters();const upcomingRows=rows.filter(r=>match(r));let f=(mode==='calendar'?allRows:rows).filter(r=>match(r));el('count').textContent=upcomingRows.length;el('listMode').setAttribute('aria-pressed',mode==='list');el('calMode').setAttribute('aria-pressed',mode==='calendar');if(!f.length&&mode==='list'){el('results').innerHTML=empty();return}if(mode==='list'){el('results').innerHTML='<div class="list">'+f.map(r=>`<article class="listrow is-clickable" data-detail="${esc(r.id)}" role="group" tabindex="0" aria-label="${esc(r.p.title)} 상세보기"><div class="d">${range(r)}</div><div class="main-info"><div class="product-labels">${productTag(r)}</div><h3>${esc(r.p.title)}</h3><p class="meta">${esc([...r.p.industries.map(x=>taxonomy.industry[x]||x),taxonomy.type[r.p.type]||r.p.type].filter(Boolean).join(' · '))}</p></div><div class="region">${esc(region(r))}${r.venue?'<br>'+esc(r.venue):''}</div>${badge(r)}<div class="right">${detail(r)}${apply(r)}</div></article>`).join('')+'</div>';return}let y=month.getUTCFullYear(),m=month.getUTCMonth(),n=new Date(Date.UTC(y,m+1,0)).getUTCDate(),w=new Date(Date.UTC(y,m,1)).getUTCDay();let h=['일','월','화','수','목','금','토'].map(x=>`<div class="weekday">${x}</div>`).join('');for(let i=0;i<Math.ceil((n+w)/7)*7;i++){let d=i-w+1;if(d<1||d>n){h+='<div class="cell muted"></div>';continue}let dt=`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`,dayRows=f.filter(r=>r.startDate<=dt&&r.endDate>=dt),first=dayRows[0];h+=`<div class="cell${first?' has-event':''}${dt===selectedDate?' selected':''}" style="${first?`--event-color:${product(first).color};--event-wash:${product(first).wash}`:''}">${first?`<button class="num event-day" data-detail="${esc(first.id)}" data-date="${dt}" aria-label="${dt} 일정 상세보기">${d}</button>`:`<div class="num">${d}</div>`}${dayRows.map(r=>`<button style="background:${product(r).wash};color:${product(r).color};border-left:2px solid ${product(r).color}" data-detail="${esc(r.id)}" data-date="${dt}" title="${esc(r.p.title)}">${esc(r.p.title)}</button>`).join('')}</div>`}el('results').innerHTML=`<div class="calnav"><button data-month="-1" aria-label="이전 달"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15.5 5l-7 7 7 7"/></svg></button><strong>${y}년 ${m+1}월</strong><button data-month="1" aria-label="다음 달"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 5l7 7-7 7"/></svg></button></div><div class="calgrid">${h}</div><p class="calendar-foot">${f.filter(r=>r.startDate<=`${y}-${String(m+1).padStart(2,'0')}-${n}`&&r.endDate>=`${y}-${String(m+1).padStart(2,'0')}-01`).length}개 일정이 이 달에 있습니다. 날짜나 일정을 선택해 상세정보를 확인할 수 있습니다.</p>`}
function reset(){for(let k of Object.keys(state))state[k]='all';render()}
function show(title,body){el('modalContent').innerHTML=`<div class="modal-head"><h2>${esc(title)}</h2><button class="close" data-close aria-label="닫기">×</button></div>${body}`;if(!el('modal').open)el('modal').showModal()}
function showDetail(r){const fields=[['일정 유형',taxonomy.type[r.p.type]||r.p.type],['브랜드',r.p.brand],['일정',range(r)],['솔루션 / 지역',[sol(r),region(r)].filter(Boolean).join(' / ')],['장소',r.venue],['소개',r.description||r.p.description],['참가 대상',r.target],['교육비 / 참가비',feeLabel(r.fee||r.p.fee)],['난이도',r.level||r.p.level],['모집 정원',r.capacity],['준비 사항',r.requirements],['신청 마감',r.registrationDeadline],['문의',r.contact],['모집 상태',stLabel[status(r)]]].filter(([label,value])=>value);const detailUrl=trackedUrl(r.detailUrl||r.p.detailUrl);show(r.p.title,`<dl class="modal-info">${fields.map(([label,value])=>`<dt>${esc(label)}</dt><dd>${esc(value)}</dd>`).join('')}</dl>${detailUrl&&(r.applyUrl||r.p.applyUrl)?`<a class="textlink" href="${esc(detailUrl)}" target="_blank" rel="noopener">상세 안내 페이지 ↗</a>`:''}<div class="actions modal-actions">${apply(r)}</div>`)}
el('filters').addEventListener('change',e=>{if(e.target.dataset.filter){state[e.target.dataset.filter]=e.target.value;render()}});el('reset').onclick=reset;el('listMode').onclick=()=>{mode='list';render()};el('calMode').onclick=()=>{mode='calendar';const f=rows.filter(r=>match(r));if(f.length)month=new Date(f[0].startDate.slice(0,7)+'-01T12:00:00Z');render()};shadow.addEventListener('click',e=>{const target=e.target.closest('[data-detail]');if(target&&!e.target.closest('a')&&(!e.target.closest('button')||e.target.closest('button')===target)){const r=allRows.find(x=>x.id===target.dataset.detail);if(r){if(target.dataset.date)selectedDate=target.dataset.date;mini();if(mode==='calendar')render();showDetail(r);return;}}let b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-close'))el('modal').close();if(b.hasAttribute('data-reset'))reset();if(b.dataset.miniMonth){miniView.setUTCMonth(miniView.getUTCMonth()+Number(b.dataset.miniMonth));mini()}if(b.dataset.month){month.setUTCMonth(month.getUTCMonth()+Number(b.dataset.month));render()}});el('modal').addEventListener('click',e=>{if(e.target===el('modal'))el('modal').close()});shadow.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-detail][tabindex="0"]')){e.preventDefault();const r=allRows.find(x=>x.id===e.target.dataset.detail);if(r)showDetail(r)}});el('onlineCards').innerHTML=data.programs.filter(p=>p.type==='online').map(p=>`<article class="online-card"><div><span class="tag">${esc(p.brand)}</span><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p></div>${trackedUrl(p.detailUrl||p.applyUrl)?`<a class="btn out small" href="${esc(trackedUrl(p.detailUrl||p.applyUrl))}" target="_blank" rel="noopener">교육 보기 ↗</a>`:'<button class="btn out small" disabled>안내 준비 중</button>'}</article>`).join('')||'<div class="empty">온라인 교육 정보를 준비하고 있습니다.</div>';const customProgram=data.programs.find(p=>p.type==='custom'&&trackedUrl(p.applyUrl||p.detailUrl));if(customProgram){const a=document.createElement('a');a.className='btn';a.href=trackedUrl(customProgram.applyUrl||customProgram.detailUrl);a.target='_blank';a.rel='noopener';a.textContent='맞춤교육 상담하기 ↗';el('customApply').replaceWith(a)}mini();upcoming();render();

    })().catch(error=>{if(!ctx.signal.aborted)console.error('[YC Education] render failed:',error?.message||error);});
}};
})(window);
