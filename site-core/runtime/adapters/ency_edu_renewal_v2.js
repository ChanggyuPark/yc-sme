/* Phase 8: pinned original ENCY education calendar, duplicate-date sessions preserved. */
(function(global){
'use strict';
const adapters=global.YCSiteAdapters||(global.YCSiteAdapters={});
adapters['ency_edu_renewal_v2']={lifecycleVersion:1,async mount(ctx){
const UTM_KEYS=['utm_source','utm_medium','utm_campaign','utm_content','utm_term'];
const STORE_KEY='ency_education_2026_utm';
const STYLE_URL='https://changgyupark.github.io/ency_edu_renewal_v2/ency-education.css';
const CONTENT="<main id=\"top\">\n<section class=\"hero\"><div class=\"container hero-centered\"><h1>ENCY 교육센터</h1><p class=\"hero-tagline\">현장에서 바로 쓰는 CAM 교육, ENCY에서 시작하세요.</p><p class=\"hero-description\">실무에 필요한 CAM 기술을 온라인으로 익히고, 오프라인 교육장에서 직접 실습해 보세요.</p><div class=\"hero-actions\"><a class=\"btn hero-primary\" href=\"https://wkf.ms/40mGiEF?utm_source=&amp;utm_medium=&amp;utm_campaign=&amp;utm_content=&amp;utm_term=\">수강 신청하기</a><a class=\"hero-secondary\" href=\"#programs\">교육과정 보기</a></div></div></section>\n<section class=\"section benefit-section\" id=\"benefits\"><div class=\"container\"><div class=\"section-top reveal\"><div><h2 class=\"title\">현장에 바로 적용하는 CAM 교육</h2><p class=\"lead\">실제 CNC 가공 업무를 기준으로 커리큘럼을 짰습니다.</p></div></div><div class=\"benefit-layout\"><div class=\"benefit-main reveal\"><span class=\"benefit-kicker\">현장 중심 실습</span><h3>도면부터 가공 프로그래밍까지, 실제 작업 순서대로</h3><p>기능을 하나씩 따로 배우지 않고, 실제 도면과 가공 과제로 CAM 프로그래밍 전 과정을 따라갑니다.</p><figure class=\"benefit-visual\"><img alt=\"ENCY CAM의 실제 3축 가공 툴패스 화면\" loading=\"lazy\" src=\"https://encycam.com/_next/image/?q=75&amp;url=https%3A%2F%2Fencycam.com%2Fwp-content%2Fuploads%2F2024%2F07%2F3-axis-scaled.jpg&amp;w=1920\"/><figcaption>ENCY CAM 가공 프로그래밍 화면</figcaption></figure></div><div class=\"benefit-details\"><div class=\"benefit-point reveal\"><h3>실무 적용 중심</h3><p>현장에서 자주 다루는 작업 위주로 배우기 때문에 교육이 끝나면 바로 업무에 쓸 수 있습니다.</p></div><div class=\"benefit-point reveal\"><h3>최대 20명 소규모 실습</h3><p>인원을 20명 이하로 운영해 실습 중 막히는 부분을 강사에게 바로 물어볼 수 있습니다.</p></div><div class=\"benefit-point reveal\"><h3>무료 교육, 교재 포함</h3><p>정기교육은 교재까지 전액 무료입니다. ENCY에 관심 있다면 누구나 신청할 수 있습니다.</p></div></div></div></div></section><section class=\"section grey audience-section\" id=\"audience\"><div class=\"container\"><div class=\"section-top reveal\"><div><h2 class=\"title\">이런 분들께 추천합니다</h2><p class=\"lead\">부품가공부터 정밀 제조까지, CAM을 다루는 다양한 현장의 실무자를 위한 교육입니다.</p></div></div><div class=\"audience-list\"><article class=\"audience-item reveal\"><h3 class=\"audience-title\">부품가공 실무자</h3><p>2D, 3D 형상 가공과 CNC 프로그래밍을 더 빠르게 하고 싶은 분</p></article><article class=\"audience-item reveal\"><h3 class=\"audience-title\">항공, 건축, 공예 분야</h3><p>CNC 라우터나 조각기로 정밀 가공하는 분</p></article><article class=\"audience-item reveal\"><h3 class=\"audience-title\">의료기기, 전자부품 제조</h3><p>고정밀 부품 가공에 CAM이 필요한 분</p></article></div><p class=\"industry-tags\"><span class=\"industry-tag\">#금형</span><span class=\"industry-tag\">#항공</span><span class=\"industry-tag\">#방산</span><span class=\"industry-tag\">#자동차부품</span><span class=\"industry-tag\">#의료기기</span><span class=\"industry-tag\">#정밀부품</span><span class=\"industry-tag\">#금속가공</span></p></div></section><section class=\"section methods-section\" id=\"methods\"><div class=\"container\"><div class=\"section-top reveal\"><div><h2 class=\"title\">온라인으로 기초를, 교육장에서 실습을</h2><p class=\"lead\">기본 개념은 온라인으로 먼저 익히고, 오프라인 정기교육에서 직접 실습해 보세요.</p></div></div><div class=\"learning-gallery reveal\"><figure class=\"learning-photo\"><img alt=\"서울 YC College 교육장 내부\" loading=\"lazy\" src=\"https://ik.imagekit.io/smartware/26conference/ewk2026-261029/43.jpg\"/><figcaption>오프라인 실습 교육</figcaption></figure><figure class=\"learning-photo\"><img alt=\"ENCY CAM 툴패스 학습 화면\" loading=\"lazy\" src=\"https://encycam.com/_next/image/?q=75&amp;url=https%3A%2F%2Fencycam.com%2Fwp-content%2Fuploads%2F2024%2F07%2FHSM-scaled.jpg&amp;w=1920\"/><figcaption>ENCY CAM 온라인 학습</figcaption></figure></div><div class=\"split-panel\"><article class=\"mode reveal\"><h3 class=\"mode-title\">오프라인 정기교육</h3><p>강사와 함께 직접 프로그래밍하며 배우는 실습 교육</p><div class=\"mode-bottom\"><a class=\"btn dark\" href=\"#schedule\">교육 일정 보기</a><a class=\"text-link\" href=\"#programs\">커리큘럼 ↗</a></div></article><article class=\"mode online reveal\"><h3 class=\"mode-title\">온라인 교육</h3><p>기초 개념과 기능 사용법을 원하는 시간에</p><div class=\"mode-bottom\"><a class=\"btn dark\" href=\"https://ency.liveklass.com/\" rel=\"noopener\" target=\"_blank\">온라인 교육 바로가기</a></div></article></div></div></section>\n<section class=\"section grey\" id=\"schedule\"><div class=\"container\"><div class=\"section-top reveal\"><div><h2 class=\"title\">다가오는 정기교육</h2><p class=\"lead\">현재 신청할 수 있는 오프라인 교육입니다. 회차에 따라 강사와 운영 정보가 달라질 수 있습니다.</p></div><a class=\"text-link\" href=\"#calendar\">월별 캘린더 확인 ↗</a></div><div class=\"upcoming-list\" id=\"upcomingList\" aria-live=\"polite\"><p>최신 교육 일정을 확인하는 중…</p></div><p class=\"notice\">※ 세부 시간과 모집 인원은 신청 후 개별 안내드립니다.</p></div></section>\n<section class=\"section\" id=\"programs\"><div class=\"container\"><div class=\"program-course-header reveal\"><h2 class=\"title\">실무에 맞춰 넓어지는 교육과정</h2><p class=\"lead\">가공 분야와 실무 목적에 맞는 교육과정을 선택해 보세요.</p></div><div class=\"program-cards\"><article class=\"program-detail reveal\" id=\"part-machining\"><p class=\"program-duration\">3일 과정</p><h3>부품가공 실무교육</h3><p class=\"desc\">부품 하나를 처음부터 끝까지 가공합니다. 2D 도면 기반 밀링부터 선반, Y축 Turn-Mill까지 3일 동안 이어서 배웁니다.</p><figure class=\"program-visual\"><img alt=\"ENCY CAM 머신 시뮬레이션 화면\" loading=\"lazy\" src=\"https://encycam.com/_next/image?q=75&amp;url=https%3A%2F%2Fencycam.com%2Fwp-content%2Fuploads%2F2024%2F07%2FMachine-simulation-scaled.jpg&amp;w=828\"/><figcaption>ENCY CAM 머신 시뮬레이션 예시</figcaption></figure><div class=\"program-days\"><div class=\"day-row\"><b>1일차</b><div><h4>2D 도면을 활용한 밀링 가공</h4><p>도면을 읽고 밀링 공정을 세웁니다.</p></div></div><div class=\"day-row\"><b>2~3일차</b><div><h4>선반 및 Y축 Turn-Mill 가공</h4><p>같은 부품으로 선반과 Turn-Mill 공정을 마무리합니다.</p></div></div></div><div class=\"program-cta\"><a class=\"btn dark\" href=\"https://forms.monday.com/forms/5cb713c9f6a936ab378b360e04ccd865?r=use1\" rel=\"noopener\" target=\"_blank\">수강 신청하기</a></div></article><article class=\"program-detail reveal\" id=\"turn-mill\"><p class=\"program-duration\">2일 과정</p><h3>선반 턴밀 실무교육</h3><p class=\"desc\">선반 CAM 공구 경로부터 Y축 Turn-Mill 복합가공 프로그래밍까지 2일 동안 집중 실습합니다.</p><figure class=\"program-visual\"><img alt=\"ENCY CAM의 밀턴 장비 디지털 트윈과 가공 시뮬레이션 예시\" loading=\"lazy\" src=\"https://encycam.com/img/ency-mill-turn-doosan-digital-twin-20261130-875eaefe-1080w.avif\"/><figcaption>ENCY CAM 선반·턴밀 시뮬레이션 예시</figcaption></figure><div class=\"program-days\"><div class=\"day-row\"><b>1~2일차</b><div><h4>선반 및 Y축 Turn-Mill 가공</h4><p>선반 CAM 공구 경로 생성과 Y축 복합가공 프로그래밍을 실습합니다.</p></div></div></div><div class=\"program-cta\"><a class=\"btn dark\" href=\"https://forms.monday.com/forms/5cb713c9f6a936ab378b360e04ccd865?r=use1\" rel=\"noopener\" target=\"_blank\">수강 신청하기</a></div></article></div></div></section>\n<section class=\"section grey\" id=\"calendar\"><div class=\"container\"><div class=\"section-top reveal\"><div><h2 class=\"title\">월별 교육 캘린더</h2><p class=\"lead\">교육 날짜를 선택하면 기간과 장소를 확인할 수 있습니다.</p></div></div><div class=\"calendar-layout\"><div class=\"calendar-panel reveal\"><div class=\"calendar-head\"><strong aria-live=\"polite\" id=\"calendarMonth\">교육 일정</strong><div class=\"cal-controls\"><button aria-label=\"이전 달\" id=\"prevMonth\" type=\"button\">‹</button><button aria-label=\"다음 달\" id=\"nextMonth\" type=\"button\">›</button></div></div><div aria-label=\"교육 일정 달력\" class=\"calendar-grid\" id=\"calendarGrid\" role=\"group\"></div><div class=\"calendar-legend\"><i></i> 교육 일정이 있는 날짜</div><div aria-live=\"polite\" class=\"cal-status\" id=\"calendarStatus\"></div></div><aside aria-live=\"polite\" class=\"detail-panel reveal\" id=\"calendarDetail\"><p class=\"label\">선택한 교육</p><h3>달력에서 날짜를 선택하세요.</h3></aside></div></div></section>\n<section class=\"laptop-section\" id=\"preparation\"><div class=\"container laptop-layout\"><div class=\"laptop-copy reveal\"><h2 class=\"title\">교육 전 준비사항</h2><p>오프라인 정기교육 수강 시에 개인 노트북 지참은 필수입니다.</p></div><div class=\"laptop-notes reveal\"><h3>준비물</h3><p><strong>개인 노트북 (필수)</strong><span>Windows 10 64bit 이상, i5 이상, RAM 16GB 이상</span></p><p><strong>노트북 대여</strong><span>대여 필요 시 사전 문의 필수 (유료)</span></p><p><strong>프로그램 설치</strong><span>신청 후 개별 안내</span></p></div></div></section><section class=\"section\" id=\"information\"><div class=\"container\"><div class=\"reveal\"><h2 class=\"title\">신청 전 확인해 주세요</h2><p class=\"lead\">과정별로 세부 운영 내용이 다를 수 있습니다.</p></div><div class=\"basics\"><div class=\"basic reveal\"><small>교육 대상</small><strong>ENCY CAM 관심자</strong><p>가공 실무자 추천</p></div><div class=\"basic reveal\"><small>교육 비용</small><strong>무료</strong><p>교재 포함</p></div><div class=\"basic reveal\"><small>교육 장소</small><strong>전국 YC 교육장</strong><p>회차별 장소는 일정에서 확인</p></div></div><div class=\"practical reveal\">교육 문의: <strong>YC코퍼레이션 강준 팀장</strong> · <a href=\"mailto:jkang@ycgroup.co.kr\">jkang@ycgroup.co.kr</a> · <a href=\"tel:01033648530\">010-3364-8530</a></div></div></section>\n<section class=\"section grey\" id=\"venues\"><div class=\"container\"><div class=\"section-top reveal\"><div><h2 class=\"title\">전국 교육장 안내</h2><p class=\"lead\">수도권부터 충청, 영남권까지 4곳의 교육장에서 실습을 진행합니다. 회차별 교육장은 일정에서 확인하세요.</p></div></div><div class=\"venues\"><article class=\"venue reveal\"><img alt=\"서울 YC College 교육장\" loading=\"lazy\" src=\"https://ik.imagekit.io/smartware/26conference/ewk2026-261029/43.jpg\"/><div class=\"venue-info\"><h3>YC College</h3><p>서울특별시 성동구 마조로3길 10, 1F YC College</p><a href=\"https://map.kakao.com/link/search/서울특별시 성동구 마조로3길 10\" rel=\"noopener\" target=\"_blank\">위치 확인</a></div></article><article class=\"venue reveal\"><img alt=\"화성 YC Factory\" loading=\"lazy\" src=\"https://i.imgur.com/XSmsqgb.jpeg\"/><div class=\"venue-info\"><h3>YC Factory</h3><p>경기도 화성시 정남면 귀래리 461, YC Factory</p><a href=\"https://map.kakao.com/link/search/경기도 화성시 정남면 귀래리 461\" rel=\"noopener\" target=\"_blank\">위치 확인</a></div></article><article class=\"venue reveal\"><img alt=\"천안 교육장\" loading=\"lazy\" src=\"https://i.imgur.com/dTJA96R.jpeg\"/><div class=\"venue-info\"><h3>천안 교육장</h3><p>충청남도 천안시 서북구 천안천4길 32</p><a href=\"https://map.kakao.com/link/search/천안시 서북구 천안천4길 32\" rel=\"noopener\" target=\"_blank\">위치 확인</a></div></article><article class=\"venue reveal\"><img alt=\"창원 교육장\" loading=\"lazy\" src=\"https://i.imgur.com/zydLWvU.jpeg\"/><div class=\"venue-info\"><h3>창원 교육장</h3><p>경상남도 창원시 성산구 용지로169번길 11-31, 3층</p><a href=\"https://map.kakao.com/link/search/경상남도 창원시 성산구 용지로169번길 11-31\" rel=\"noopener\" target=\"_blank\">위치 확인</a></div></article></div></div></section>\n<section class=\"section\" id=\"faq\"><div class=\"container\"><h2 class=\"title reveal\">자주 묻는 질문</h2><div class=\"faq-list\"><details class=\"faq-item reveal\"><summary>초보자도 수강할 수 있나요?</summary><p>네. 처음이라면 온라인 교육으로 기초를 먼저 보고 오시길 권합니다.</p></details><details class=\"faq-item reveal\"><summary>어떤 가공 방식을 배우나요?</summary><p>밀링, 선반, Turn-Mill을 다룹니다. 지금 열린 부품가공 실무교육은 3일 과정입니다.</p></details><details class=\"faq-item reveal\"><summary>온라인과 오프라인을 같이 들을 수 있나요?</summary><p>네, 권장합니다. 온라인으로 기초를 익히고 정기교육에서 실습하는 순서가 가장 좋습니다.</p></details><details class=\"faq-item reveal\"><summary>신청하면 바로 확정되나요?</summary><p>아니요. 신청 내용을 확인한 뒤 담당자가 확정 여부를 연락드립니다.</p></details><details class=\"faq-item reveal\"><summary>노트북이 꼭 필요한가요?</summary><p>네. 대여가 필요하면 미리 문의해 주세요(유료).</p></details></div></div></section>\n<section class=\"cta\"><div class=\"container cta-layout\"><div><h2 class=\"title\">현장에 필요한 CAM 기술, 직접 배워보세요</h2><p>일정 확인부터 수강 상담까지, 교육 담당자가 직접 안내해 드립니다.</p></div><div style=\"display:flex;gap:12px;flex-wrap:wrap\"><a class=\"btn white\" href=\"https://forms.monday.com/forms/5cb713c9f6a936ab378b360e04ccd865?r=use1\" rel=\"noopener\" target=\"_blank\">교육 신청</a><a class=\"btn ghost\" href=\"https://wkf.ms/4fqiCDM\" rel=\"noopener\" style=\"color:white;border-color:#aad5d0\" target=\"_blank\">무료 체험판 신청</a></div></div></section>\n</main>";
function getUTM(){let old={};try{old=JSON.parse(sessionStorage.getItem(STORE_KEY)||'{}')||{};}catch(e){}const incoming=new URLSearchParams(location.search);let changed=false;for(const key of UTM_KEYS){if(incoming.has(key)){old[key]=incoming.get(key);changed=true;}}if(changed){try{sessionStorage.setItem(STORE_KEY,JSON.stringify(old));}catch(e){}}return old;}
function addUTM(href){try{const url=new URL(href,location.href);if(!['forms.monday.com','wkf.ms'].includes(url.hostname))return href;for(const [key,val] of Object.entries(getUTM())){if(UTM_KEYS.includes(key))url.searchParams.set(key,val);}return url.href;}catch(e){return href;}}
function setup(host,shadow){

(()=>{'use strict';
// 기존 iframe 코드에서 사용하던 Google Calendar를 유지. 운영 배포 시 API 키의 HTTP referrer 제한을 확인하세요.
const CAL_ID='8c95ebc71dd122c5584b1ed8f8d4dbaa40b0fdf89120da73b5070096de72430a@group.calendar.google.com';
const CAL_KEY='AIzaSyBA2Mc3O8VvGy9An6N0lAlVJVXyVZx1saE';
const $=s=>shadow.querySelector(s);
const pad=x=>String(x).padStart(2,'0');
const TZ='Asia/Seoul';
const nowDate=()=>{const p=new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());return ['year','month','day'].map(k=>p.find(x=>x.type===k).value).join('-');};
const today=nowDate();
const iso=(y,m,d)=>String(y)+'-'+pad(m+1)+'-'+pad(d);
const monthOf=date=>new Date(Number(date.slice(0,4)),Number(date.slice(5,7))-1,1);
const addDays=(s,n)=>{const d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
const dateFromTime=value=>{const p=new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(value));return ['year','month','day'].map(k=>p.find(x=>x.type===k).value).join('-');};
const inclusive=(date,e)=>date>=e.start&&date<=e.end;
const formUrl='https://forms.monday.com/forms/5cb713c9f6a936ab378b360e04ccd865?r=use1';
let current=monthOf(today),selected='',events=[],loadedMin='',loadedMax='',requestId=0;
function make(tag,cls,value){const el=document.createElement(tag);if(cls)el.className=cls;if(value!==undefined)el.textContent=value;return el;}
function parseMeta(description){
  const aliases={'브랜드':'brand','교육브랜드':'brand','교육주관':'brand','솔루션':'solution','지역':'region','교육지역':'region','장소':'venue','교육장소':'venue','교육장':'venue','주소':'venue','일정유형':'type','교육유형':'type','유형':'type','모집상태':'status','상태':'status','모집시작':'open','신청시작':'open','신청마감':'deadline','모집마감':'deadline','접수마감':'deadline','소개':'description','교육소개':'description','강사':'teacher','담당강사':'teacher'};
  const plain=String(description||'').replace(/<br\s*\/?>|<\/(?:div|p|li)>/gi,'\n').replace(/<[^>]*>/g,'');
  const decoder=document.createElement('textarea');decoder.innerHTML=plain;
  const fields={};let active=null;
  for(const rawLine of decoder.value.split(/\r?\n/)){
    const line=rawLine.trim().replace(/^[-•*]\s*/,'');if(!line)continue;
    const i=line.search(/[:：]/),key=i<0?'':line.slice(0,i).replace(/[\s\[\]_*]/g,'');
    if(aliases[key]){active=aliases[key];fields[active]=line.slice(i+1).trim();}
    else if(i>=0&&/^[가-힣\s]+$/.test(line.slice(0,i))){active=null;}
    else if(active==='description')fields[active]+='\n'+line;
    else if(active&&!fields[active]){fields[active]=line;active=null;}
    else active=null;
  }
  return fields;
}
const isEncy=value=>String(value||'').split(/[,;|/]+/).some(v=>/^ency(?:\s*cam)?$/i.test(v.trim()));
const dateValue=value=>{const m=String(value||'').match(/(\d{4})[.\/-](\d{1,2})[.\/-](\d{1,2})/);return m?m[1]+'-'+pad(m[2])+'-'+pad(m[3]):'';};
function convert(x){
  if(!x.start||x.status==='cancelled')return null;
  const meta=parseMeta(x.description);
  if(!isEncy(meta.brand)&&!isEncy(meta.solution))return null;
  if(/취소|폐강/.test(meta.status||''))return null;
  const start=x.start.date||(x.start.dateTime?dateFromTime(x.start.dateTime):'');
  if(!start)return null;
  let end=x.end?.date?addDays(x.end.date,-1):x.end?.dateTime?dateFromTime(x.end.dateTime):start;
  if(x.end?.dateTime&&end>start&&new Intl.DateTimeFormat('en-GB',{timeZone:TZ,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(x.end.dateTime))==='00:00')end=addDays(end,-1);
  if(end<start)end=start;
  const title=x.summary||'ENCY 교육';
  if(start==='2026-12-09'&&end==='2026-12-11'&&title.replace(/\s/g,'').includes('부품가공실무교육'))return null;
  const location=meta.venue||String(x.location||'').trim()||meta.region||'별도 안내';
  const region=meta.region||location;
  const type=meta.type||'정기교육';
  if(/온라인|상시|맞춤|방문교육/.test(type))return null;
  const status=/마감|접수종료|모집종료/.test(String(meta.status||'').replace(/\s/g,''))||(dateValue(meta.deadline)&&dateValue(meta.deadline)<today)||end<today?'모집 마감':/모집예정|접수예정|신청예정/.test(String(meta.status||'').replace(/\s/g,''))||(dateValue(meta.open)&&dateValue(meta.open)>today)?'모집 예정':'모집중';
  return {id:x.id||[title,start,end,location,region].join('|'),title,start,end,location,region,type,status,teacher:meta.teacher||'추후 확정',description:meta.description||''};
}
function displayEvents(items){
  const el=$('#calendarDetail');el.replaceChildren();
  el.append(make('p','label',items.length>1?'선택한 교육 · '+items.length+'건':'선택한 교육'));
  items.forEach((e,index)=>{
    const wrap=make('div');if(index){wrap.style.borderTop='1px solid rgba(127,127,127,.25)';wrap.style.marginTop='20px';wrap.style.paddingTop='20px';}
    const h=make('h3','',e.title),dl=make('dl');
    [['기간',e.start.replaceAll('-','.')+' ~ '+e.end.replaceAll('-','.')],['시간','10:00 ~ 17:00'],['장소',e.location]].forEach(([a,b])=>dl.append(make('dt','',a),make('dd','',b)));
    const p=make('p','detail-desc',e.description||'교육 상세 과정과 수강 안내는 아래 교육과정 또는 신청 문의에서 확인해 주세요.');p.style.whiteSpace='pre-line';
    wrap.append(h,dl,p);
    if(e.status==='모집중'){const a=make('a','btn','수강 신청 문의');a.href=addUTM(formUrl);a.target='_blank';a.rel='noopener';wrap.append(a);}
    else wrap.append(make('p','detail-desc',e.status));
    el.append(wrap);
  });
}
function emptyDetail(){const el=$('#calendarDetail');el.replaceChildren(make('p','label','선택한 교육'),make('h3','','달력에서 날짜를 선택하세요.'));}
function render(){
  const y=current.getFullYear(),m=current.getMonth(),first=new Date(y,m,1).getDay(),count=new Date(y,m+1,0).getDate(),grid=$('#calendarGrid');
  $('#calendarMonth').textContent=y+'년 '+(m+1)+'월';grid.replaceChildren();
  ['일','월','화','수','목','금','토'].forEach(w=>grid.append(make('div','weekday',w)));
  for(let i=0;i<first;i++)grid.append(make('div','cal-cell blank'));
  for(let d=1;d<=count;d++){
    const date=iso(y,m,d),matches=events.filter(e=>inclusive(date,e)),btn=make('button','cal-cell'+(matches.length?' has-event':'')+(date===selected?' selected':''));
    btn.type='button';btn.setAttribute('aria-label',(m+1)+'월 '+d+'일'+(matches.length?' '+matches.map(e=>e.title+' ('+e.region+')').join(', '):''));btn.setAttribute('aria-pressed',String(date===selected));
    btn.append(make('span','num',String(d)));
    if(matches.length){const mark=make('i','dot');mark.setAttribute('aria-hidden','true');btn.append(mark);if(matches.length>1){const n=make('small','',matches.length+'건');n.style.fontSize='10px';n.style.lineHeight='1';btn.append(n);}}
    btn.addEventListener('click',()=>{selected=date;render();});grid.append(btn);
  }
  const chosen=events.filter(e=>selected&&inclusive(selected,e));if(chosen.length)displayEvents(chosen);else emptyDetail();
}
function renderUpcoming(){
  const list=$('#upcomingList');list.replaceChildren();
  const next=events.filter(e=>e.end>=today&&/정기|교육|training/i.test(e.type)&&!/세미나|웨비나|행사|전시/.test(e.type));
  if(!next.length){list.append(make('p','','다가오는 정기교육 일정이 없습니다.'));return;}
  const months=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
  next.forEach(e=>{
    const row=make('div','upcoming-row reveal seen'),date=make('div','date-block mono');
    date.append(make('span','',e.start.slice(0,4)+' / '+months[Number(e.start.slice(5,7))-1]),document.createTextNode(e.start.slice(5).replace('-','.')+(e.start===e.end?'':' — '+e.end.slice(5).replace('-','.'))));
    const info=make('div'),days=Math.round((new Date(e.end+'T12:00:00Z')-new Date(e.start+'T12:00:00Z'))/86400000)+1;
    info.append(make('div','course-name',e.title),make('div','course-meta',[e.region,days+'일 과정','강사 '+e.teacher,e.status].join(' · ')));
    const btn=make('button','detail-btn','교육 자세히');btn.type='button';
    btn.addEventListener('click',()=>{selected=e.start;current=monthOf(e.start);render();$('#calendar').scrollIntoView({behavior:'smooth',block:'start'});});
    row.append(date,info,btn);list.append(row);
  });
}
async function fetchRange(min,max){
  const items=[];let pageToken='';
  do{
    const qs=new URLSearchParams({key:CAL_KEY,timeMin:min+'T00:00:00+09:00',timeMax:max+'T00:00:00+09:00',singleEvents:'true',orderBy:'startTime',maxResults:'2500',timeZone:TZ});
    if(pageToken)qs.set('pageToken',pageToken);
    const res=await fetch('https://www.googleapis.com/calendar/v3/calendars/'+encodeURIComponent(CAL_ID)+'/events?'+qs,{cache:'no-store',signal:ctx.signal});
    if(!res.ok)throw new Error('Calendar '+res.status);
    const data=await res.json();items.push(...(data.items||[]));pageToken=data.nextPageToken||'';
  }while(pageToken);
  const unique=new Map();for(const raw of items){const e=convert(raw);if(e&&!unique.has(e.id))unique.set(e.id,e);}
  return [...unique.values()].sort((a,b)=>a.start.localeCompare(b.start)||a.end.localeCompare(b.end)||a.region.localeCompare(b.region));
}
async function loadEvents(initial=false){
  const req=++requestId;
  const monthStart=iso(current.getFullYear(),current.getMonth(),1),nextMonth=new Date(current.getFullYear(),current.getMonth()+1,1),monthEnd=iso(nextMonth.getFullYear(),nextMonth.getMonth(),1);
  if(!initial&&loadedMin&&monthStart>=loadedMin&&monthEnd<=loadedMax){$('#calendarStatus').textContent='교육 일정이 업데이트되었습니다.';render();return;}
  const baseMin=loadedMin||addDays(today,-365),baseMax=loadedMax||addDays(today,731);
  const min=monthStart<baseMin?monthStart:baseMin,max=monthEnd>baseMax?monthEnd:baseMax;
  $('#calendarStatus').textContent='최신 교육 일정을 확인하는 중…';render();
  try{
    const live=await fetchRange(min,max);
    if(ctx.signal.aborted||req!==requestId||!host.isConnected)return;
    events=live;loadedMin=min;loadedMax=max;
    if(initial){const upcoming=events.find(e=>e.end>=today);if(upcoming){selected=upcoming.start<today?today:upcoming.start;current=monthOf(selected);}}
    $('#calendarStatus').textContent='교육 일정이 업데이트되었습니다.';renderUpcoming();render();
  }catch(err){
    if(ctx.signal.aborted||req!==requestId||!host.isConnected)return;
    console.warn('[ENCY Education] Google Calendar load failed:',err.message);
    $('#calendarStatus').textContent='실시간 일정 연결이 어렵습니다. 잠시 후 다시 확인해 주세요.';
    if(!loadedMin)$('#upcomingList').replaceChildren(make('p','','실시간 교육 일정을 불러오지 못했습니다.'));
    render();
  }
}
$('#prevMonth').addEventListener('click',()=>{current.setMonth(current.getMonth()-1);selected='';loadEvents();});
$('#nextMonth').addEventListener('click',()=>{current.setMonth(current.getMonth()+1);selected='';loadEvents();});

if('IntersectionObserver'in window){host.classList.add('js-ready');const observer=new IntersectionObserver((entries)=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');observer.unobserve(e.target)}}),{threshold:.05,rootMargin:'0px 0px 30px 0px'});shadow.querySelectorAll('.reveal').forEach(el=>observer.observe(el));ctx.scope.cleanup(()=>observer.disconnect())}
loadEvents(true);})();

}

const {host,content:shadow}=ctx.root(true);
const font=document.createElement('link');font.rel='stylesheet';font.href='https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css';ctx.scope.node(font);shadow.append(font);const mont=document.createElement('link');mont.rel='stylesheet';mont.href='https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap';ctx.scope.node(mont);shadow.append(mont);await ctx.scope.stylesheetReady(STYLE_URL+'?v=20261116-01',shadow);ctx.scope.assertActive();const programStyle=document.createElement('style');programStyle.textContent="#programs .program-course-header{margin-bottom:clamp(24px,3.5vw,48px)}#programs .program-course-header .lead{max-width:670px}#programs .program-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;align-items:stretch}#programs .program-cards .program-detail{min-width:0;display:flex;flex-direction:column;padding:clamp(24px,3vw,44px);margin:0;box-sizing:border-box}#programs .program-duration{font-size:14px;line-height:1.3;color:#00AD91;font-weight:700;margin:0 0 12px}#programs .program-cards h3{margin:0 0 12px}#programs .program-cards .desc{margin:0 0 24px;line-height:1.65;min-height:3.3em}#programs .program-cards .program-visual{margin:0 0 24px}#programs .program-cards .program-visual img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;object-position:center}#programs .program-cards .program-visual figcaption{margin-top:8px}#programs .program-cards .program-days{flex:1}#programs .program-cards .day-row{display:grid;grid-template-columns:80px minmax(0,1fr);gap:16px}#programs .program-cards .program-cta{margin-top:28px}#programs .program-cards .day-row h4,#programs .program-cards .day-row p{overflow-wrap:anywhere}@media(max-width:820px){#programs .program-cards{grid-template-columns:1fr;gap:18px}#programs .program-cards .desc{min-height:0}}@media(max-width:480px){#programs .program-cards .program-detail{padding:22px 18px}#programs .program-cards .day-row{grid-template-columns:62px minmax(0,1fr);gap:10px}#programs .program-cards .program-cta .btn{width:100%;justify-content:center;box-sizing:border-box}}";shadow.append(programStyle);const body=document.createElement('div');body.innerHTML=CONTENT;shadow.append(body);
ctx.scope.hide(ctx.page);
ctx.scope.listen(shadow,'click',e=>{const a=e.target.closest?.('a[href]');if(!a)return;const h=a.getAttribute('href')||'';if(h.startsWith('#')&&h.length>1){const target=shadow.getElementById(h.slice(1));if(target){e.preventDefault();target.scrollIntoView({behavior:'smooth',block:'start'});}return;}const next=addUTM(h);if(next!==h)a.setAttribute('href',next);},true);
shadow.querySelectorAll('a[href]').forEach(a=>{const h=a.getAttribute('href');const next=addUTM(h);if(next!==h)a.href=next;});
setup(host,shadow);

}};
})(window);
