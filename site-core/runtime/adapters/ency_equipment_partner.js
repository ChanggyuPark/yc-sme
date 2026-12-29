/* Phase 4 candidate: pinned original template, CSS and form contract. */
(function(global){
'use strict';
const adapters=global.YCSiteAdapters||(global.YCSiteAdapters={});
adapters["ency_equipment_partner"]={lifecycleVersion:1,async mount(ctx){
  var landingHTML=`<section class="hero">
  <div class="hero-bg" aria-hidden="true"></div><div class="hero-grid" aria-hidden="true"></div>
  <div class="wrap hero-inner"><div class="hero-copy">
    <h1><span class="hero-light">장비값, 또 깎으실 건가요?</span><br><strong>이번엔 CAM으로 풀어보세요.</strong></h1>
    <p class="hero-sub"><strong>장비 견적에 ENCY CAM을 더하면, 가격 말고도 꺼낼 카드가 생깁니다.</strong><br>데모부터 설치·교육·기술지원은 ENCY KOREA가 맡습니다.</p>
    <div class="hero-actions"><a class="btn" href="#apply">파트너 상담 신청</a><a class="btn ghost" href="#opportunity">협력 방식 보기</a></div>
  </div></div>
</section>

<div class="proof-bridge"><div class="wrap">  <div class="proofbar">
    <div class="proof"><small>TOTAL COST</small><b>전체 도입비를 낮추는 선택지</b><p>장비와 CAM을 함께 검토합니다.</p></div>
    <div class="proof"><small>QUOTE</small><b>가격 외의 협상 카드</b><p>할인 대신 구성을 조정합니다.</p></div>
    <div class="proof"><small>S/W SUPPORT</small><b>기술은 ENCY KOREA가</b><p>데모·설치·교육·사후지원까지.</p></div>
  </div></div></div>

<section class="section opportunity" id="opportunity"><div class="wrap">
  <div class="opportunity-head"><h2 class="h2">같은 고객, 두 번째 견적.</h2><p class="desc">장비를 쓰는 고객이라면, CAM도 필요합니다. 그 자리에 ENCY를 제안해보세요.</p></div>
  <div class="routes">
    <article class="route-card"><span class="route-tag">MACHINE + CAM</span><h3>장비와 함께 제안</h3><p class="route-copy-first">신규 장비 견적에 ENCY CAM을<br class="desktop-break">함께 제안합니다.</p></article>
    <article class="route-card"><span class="route-tag">CAM</span><h3>기존 고객에게 추가 제안</h3><p>거래 중인 CNC·MCT·5축·턴밀 고객에게 ENCY CAM을 소개합니다.</p></article>
    <article class="route-card"><span class="route-tag">CAM + ROBOT</span><h3>새로운 수요를 연결</h3><p>CAM·로봇 수요가 보이면 연결해 주세요. 상담과 데모는 함께 진행합니다.</p></article>
  </div>
</div></section>

<section class="section quote-section"><div class="wrap">
  <div class="quote-head"><h2 class="h2"><span class="light-line">장비 가격을 깎기 전,</span><br><strong>CAM 구성을 먼저 바꿔보세요.</strong></h2><p class="desc">고객은 장비값보다, 최종 도입비를 봅니다.</p></div>
  <div class="quote-box">
    <div class="compare">
      <div class="compare-card">
        <small>기존 고가 CAM 연계 시</small><h4>장비 + 기존 CAM</h4>
        <div class="stack"><span class="chip">MACHINE</span><span class="chip">CAM</span></div>
        <div class="compare-points"><div class="compare-point">고객 총 도입비 부담 증가</div><div class="compare-point">장비 가격 할인 요구 증가</div><div class="compare-point">장비 가격 중심의 경쟁</div></div>
        <div class="result">CAM 비용이 커질수록 고객의 가격 부담이 장비 견적으로 돌아오기 쉽습니다.</div>
      </div>
      <div class="vs">VS</div>
      <div class="compare-card good">
        <small>ENCY 연계 시</small><h4>장비 + ENCY CAM + S/W SUPPORT</h4>
        <div class="stack"><span class="chip">MACHINE</span><span class="chip">ENCY CAM</span><span class="chip">S/W SUPPORT</span></div>
        <div class="compare-points"><div class="compare-point">전체 도입 부담을 낮출 수 있는 구성</div><div class="compare-point">가격 외 새로운 견적 선택지</div><div class="compare-point">데모·설치·교육·기술지원 연계</div></div>
        <div class="result">장비 가격만 조정하지 않고, CAM과 기술지원까지 포함해 전체 견적을 새롭게 제안할 수 있습니다.</div>
      </div>
    </div>
  </div>
  <div class="compare-slogan">장비 견적 경쟁력을 높이고 <strong>ENCY 판매 마진과 추가 사업 기회를 확보하실 수 있습니다.</strong></div>
</div></section>

<section class="section" id="support"><div class="wrap">
  <div class="role-head"><h2 class="h2">엔지니어 없이도,<br><strong>CAM을 제안할 수 있습니다.</strong></h2><p class="desc">장비사는 고객과 영업에 집중하고, CAM 기술 대응은 ENCY KOREA가 지원합니다.</p></div>
  <div class="role-grid refined-role">
    <div class="role-card"><h3>장비사</h3><div class="role-steps"><span>고객 발굴</span><span>장비 상담</span><span>수요 파악</span><span>ENCY 제안</span><span>고객 관계</span></div></div>
    <div class="role-card ency"><h3>ENCY KOREA</h3><div class="role-steps"><span>기술 상담</span><span>제품 데모</span><span>적용 검토</span><span>설치·교육</span><span>판매 후 기술지원</span></div></div>
  </div>
  <div class="support-visual-grid">
    <div class="support-visual"><div class="image-slot"><img src="https://ik.imagekit.io/smartware/ency-partner/landing-page/img-01.jpg" alt="파트너 지원 이미지 01"></div><div class="support-visual-copy"><span class="num">01</span><h3>잠재 영업 기회</h3><p>ENCY KOREA가 확보한 영업기회를 파트너와 공유할 수 있습니다.</p></div></div>
    <div class="support-visual"><div class="image-slot"><img src="https://ik.imagekit.io/smartware/ency-partner/landing-page/img-02.jpg" alt="파트너 지원 이미지 02"></div><div class="support-visual-copy"><span class="num">02</span><h3>제품 · 영업 자료</h3><p>브로셔, 제품 자료, 데모 영상과 적용 사례 등 고객 설명 콘텐츠를 제공합니다.</p></div></div>
    <div class="support-visual"><div class="image-slot"><img src="https://ik.imagekit.io/smartware/ency-partner/landing-page/img-03.jpg" alt="파트너 지원 이미지 03"></div><div class="support-visual-copy"><span class="num">03</span><h3>프로모션 지원</h3><p>제품 특성에 맞는 프로모션을 파트너 영업에 활용할 수 있도록 지원합니다.</p></div></div>
    <div class="support-visual"><div class="image-slot"><img src="https://ik.imagekit.io/smartware/ency-partner/landing-page/img-04.jpg" alt="파트너 지원 이미지 04"></div><div class="support-visual-copy"><span class="num">04</span><h3>교육 지원</h3><p>고객 및 파트너가 참여할 수 있는 제품 교육을 운영합니다.</p></div></div>
    <div class="support-visual"><div class="image-slot"><img src="https://ik.imagekit.io/smartware/ency-partner/landing-page/img-05.jpg" alt="파트너 지원 이미지 05"></div><div class="support-visual-copy"><span class="num">05</span><h3>기술지원</h3><p>고객 상담, 제품 데모, 적용 검토, 설치와 판매 이후 기술 대응을 함께합니다.</p></div></div>
    <div class="support-visual"><div class="image-slot"><img src="https://ik.imagekit.io/smartware/ency-partner/landing-page/img-06.jpg" alt="파트너 지원 이미지 06"></div><div class="support-visual-copy"><span class="num">06</span><h3>공동 마케팅</h3><p>전시회·세미나 등 공동 마케팅을 통해 고객 접점을 확대할 수 있습니다.</p></div></div>
  </div>
</div></section>

<section class="section expansion"><div class="wrap exp-grid">
  <div class="exp-copy"><h2 class="h2">CAM에서 시작해<br><span class="grad">더 넓은 제조 비즈니스로.</span></h2><p class="desc">ENCY CAM에서 Robot·Hyper까지, 고객의 다음 공정으로 제안을 넓혀보세요.</p><div class="product-flow"><span><i class="product-logo-slot"><img src="https://ik.imagekit.io/smartware/ency-partner/landing-page/icon-cam.png" alt=""></i>ENCY CAM</span><i>→</i><span><i class="product-logo-slot"><img src="https://ik.imagekit.io/smartware/ency-partner/landing-page/icon-robot.png" alt=""></i>ENCY Robot</span><i>→</i><span><i class="product-logo-slot"><img src="https://ik.imagekit.io/smartware/ency-partner/landing-page/icon-hyper.png" alt=""></i>ENCY Hyper</span><i>→</i><span><i class="product-logo-slot"><img src="https://ik.imagekit.io/smartware/ency-partner/landing-page/icon-yc.png" alt=""></i>제조 솔루션</span></div><div class="apps"><span>Robot Milling</span><span>Welding</span><span>3D Printing</span><span>Pick & Place</span><span>Painting</span><span>Deburring</span><span>Polishing</span><span>Sanding</span></div><div class="product-links"><a class="product-link" href="https://www.encycadcam.co.kr/" rel="noopener" target="_blank">ENCY 제품 자세히 보기</a><a class="product-link accent" href="https://www.encycadcam.co.kr/case-studies" rel="noopener" target="_blank">국내 고객 사용 사례</a></div></div>
  <div class="visual-stack">
    <figure class="video-figure"><a class="visual-link" href="https://www.youtube.com/shorts/mWeDDSFDs0o" target="_blank" rel="noopener" aria-label="CAM 5축 가공 영상 보기"><img src="https://ik.imagekit.io/smartware/ency-partner/landing-page/5-axis.jpg" alt="ENCY CAM 5축 가공"><span class="video-play" aria-hidden="true">▶</span><figcaption>CAM / 5-AXIS · VIDEO</figcaption></a></figure>
    <figure><img src="https://ik.imagekit.io/smartware/ency-partner/landing-page/State-of-art%20UI.png?updatedAt=1790657220938" alt="로봇 밀링 참고 이미지"><figcaption>ROBOT MILLING</figcaption></figure>
    <figure><img src="https://ik.imagekit.io/smartware/ency-partner/landing-page/ency-software.jpg" alt="ENCY Software"><figcaption>ENCY SOFTWARE</figcaption></figure>
  </div>
</div></section>

<section class="section white" id="join"><div class="wrap">
  <div class="join-head"><h2 class="h2">ENCY 파트너,<br><span class="grad">지금 바로 시작하세요.</span></h2><p class="desc">다루는 장비와 고객군을 남겨주시면, 조건과 협력 방식은 상담에서 자세히 안내해 드립니다.</p></div>
  <div class="process"><svg aria-hidden="true" class="process-path" preserveAspectRatio="none" viewBox="0 0 964 386"><path class="route" d="M20 20 H880 H916 Q944 20 944 48 V228 Q944 256 916 256 H880 H20"></path><path class="arrow" d="M270 15 L280 20 L270 25 Z"></path><path class="arrow" d="M665 15 L675 20 L665 25 Z"></path><path class="arrow" d="M939 135 L944 145 L949 135 Z"></path><path class="arrow" d="M665 251 L655 256 L665 261 Z"></path><path class="arrow" d="M270 251 L260 256 L270 261 Z"></path></svg><div class="step"><b>01</b><strong>상담 신청</strong><p>아래 신청서를 남겨주세요.</p></div><div class="step"><b>02</b><strong>담당자 상담</strong><p>고객군과 영업 방식을 듣습니다.</p></div><div class="step"><b>03</b><strong>협력 방식 확인</strong><p>영업 구조에 맞는 방식을 찾습니다.</p></div><div class="step"><b>04</b><strong>조건 협의</strong><p>조건은 개별로 정합니다.</p></div><div class="step"><b>05</b><strong>파트너 등록</strong><p>파트너로 등록합니다.</p></div><div class="step"><b>06</b><strong>영업 시작</strong><p>자료·교육·기술지원을 연결합니다.</p></div></div>
  <div class="faq">
    <div class="faq-item open"><button class="faq-q"><span>장비와 CAM을 반드시 패키지로 판매해야 하나요?</span><span>×</span></button><div class="faq-a">아닙니다. 장비와 함께 제안해도 되고, 기존 고객에게 CAM만 따로 소개해도 됩니다.</div></div>
    <div class="faq-item"><button class="faq-q"><span>사내에 CAM 전문 엔지니어가 없어도 괜찮나요?</span><span>+</span></button><div class="faq-a">네. 데모·설치·교육·사후 기술지원은 ENCY KOREA가 지원합니다.</div></div>
    <div class="faq-item"><button class="faq-q"><span>다른 CAM 제품을 취급하고 있어도 상담할 수 있나요?</span><span>+</span></button><div class="faq-a">상담은 가능합니다. 취급 제품과 사업 형태를 보고 협력 여부를 함께 판단합니다.</div></div>
    <div class="faq-item"><button class="faq-q"><span>ENCY 라이선스를 미리 구매해야 하나요?</span><span>+</span></button><div class="faq-a">선매입·재고 부담은 최소화하는 방향으로 운영합니다. 구체적인 계약 조건은 상담에서 안내합니다.</div></div>
    <div class="faq-item"><button class="faq-q"><span>공급 조건이나 파트너 수익 구조는 어떻게 되나요?</span><span>+</span></button><div class="faq-a">사업 형태와 협력 방식에 따라 달라서, 상담에서 개별 안내합니다.</div></div>
  </div>
</div></section>

<section class="cta"><div class="wrap cta-inner"><div class="cta-copy"><h2><span class="cta-light">영업의 다음 카드,</span><br><strong>ENCY가 되어드립니다.</strong></h2><p>장비와 함께, 또는 기존 고객의 새로운 수요에 ENCY를 제안해보세요.</p></div><a class="btn" href="#apply">파트너 상담 신청</a></div></section>

<section class="section" id="apply"><div class="wrap">
  <div class="apply-head"><h2 class="h2">파트너 상담 신청</h2><p class="desc">신청 내용을 확인한 후 ENCY KOREA 담당자가 개별 연락드립니다.</p></div>
  <div class="form-wrap"><form class="form" id="partnerApplicationForm">
    <div class="field"><label>이름 *</label><input name="name" placeholder="이름을 입력해주세요" required></div>
    <div class="field"><label>연락처 *</label><input name="phone" id="partnerPhone" inputmode="numeric" autocomplete="tel" maxlength="13" placeholder="010-0000-0000" required></div>
    <div class="field"><label>이메일 *</label><input name="email" placeholder="email@example.com" required type="email"></div>
    <div class="field"><label>파트너 유형 *</label><div class="options"><label><input name="partner_type" required type="radio" value="개인 파트너"><span>개인 파트너</span></label><label><input name="partner_type" required type="radio" value="사업자 파트너"><span>사업자 파트너</span></label><label><input name="partner_type" required type="radio" value="장비사 파트너"><span>장비사 파트너</span></label></div></div>
    <div class="field"><label>회사명 *</label><input name="company" placeholder="회사명을 입력해주세요" required><small class="company-help">개인 파트너인 경우 ‘개인’으로 입력해주세요.</small></div>
    <div class="field"><label>주요 활동 지역 *</label><input name="region" placeholder="예: 서울 · 경기" required></div>
    <div class="field"><label>현재 업종 · 직무 *</label><input name="job" placeholder="예: 공작기계 영업" required></div>
    <div class="field"><label>영업 · 판매 경험 *</label><input name="sales_experience" placeholder="예: 제조업 B2B 영업 5년" required></div>
    <div class="field"><label>주요 고객군 *</label><input name="customer_group" placeholder="예: 금형 · 자동차 부품 가공업체" required></div>
    <div class="field"><label>현재 취급 제품 · 솔루션 *</label><input name="current_products" placeholder="해당되는 경우 입력해주세요" required></div>
    <div class="field"><label>문의사항 *</label><textarea name="inquiry" placeholder="궁금한 내용을 자유롭게 남겨주세요" required></textarea></div>
    <div class="privacy-consent"><input id="privacyAgree" name="privacy_agree" required type="checkbox"><label for="privacyAgree"><strong>[필수] 개인정보 수집·이용에 동의합니다.</strong><br>수집항목: 신청서에 입력한 개인정보 · 이용목적: ENCY 파트너 신청 확인 및 상담 · 보유기간: 파트너 상담 및 관련 업무 종료 후 내부 개인정보 처리방침에 따른 기간까지</label></div>
    <button class="btn" id="partnerSubmitButton" type="submit">파트너 상담 신청</button><div id="partnerSubmitStatus" aria-live="polite" role="status"></div>
  </form>
  <aside class="phone"><span class="consult-label">유선 상담</span><strong class="consult-name">김유천 대표이사</strong><span class="contact-line">📱 <a href="tel:01091819077">010-9181-9077</a></span><span class="contact-line">✉️ <a href="mailto:yc@ycgroup.co.kr">yc@ycgroup.co.kr</a></span></aside></div>
</div></section>`;
  var WEBHOOK='https://hook.us2.make.com/liaghxhcen4vg55rg57xwbrjxpeoq3f2';
  function q(sel,ctx){return (ctx||document).querySelector(sel);}
  function qa(sel,ctx){return Array.prototype.slice.call((ctx||document).querySelectorAll(sel));}
function getFirstUtm(){ctx.refreshLinks();return ctx.utm;}
  function init(root){
    qa('.faq-q',root).forEach(function(btn){btn.addEventListener('click',function(){
      var item=btn.parentElement;
      qa('.faq-item',root).forEach(function(x){if(x!==item){x.classList.remove('open');var s=q('.faq-q span:last-child',x);if(s)s.textContent='+';}});
      item.classList.toggle('open');var last=q('span:last-child',btn);if(last)last.textContent=item.classList.contains('open')?'×':'+';
    });});
    var form=q('#partnerApplicationForm',root),phone=q('#partnerPhone',root),submitButton=q('#partnerSubmitButton',root),status=q('#partnerSubmitStatus',root);
    if(!form||!phone||!submitButton||!status)return; var submitting=false;
    function formatKoreanMobile(value){var d=String(value||'').replace(/\D/g,'').slice(0,11);if(d.length<=3)return d;if(d.length<=7)return d.slice(0,3)+'-'+d.slice(3);if(d.length===10)return d.slice(0,3)+'-'+d.slice(3,6)+'-'+d.slice(6);return d.slice(0,3)+'-'+d.slice(3,7)+'-'+d.slice(7);}
    phone.addEventListener('input',function(){this.value=formatKoreanMobile(this.value);}); phone.addEventListener('blur',function(){this.value=formatKoreanMobile(this.value);});
    form.addEventListener('submit',async function(e){
      e.preventDefault(); if(submitting)return; if(!form.checkValidity()){form.reportValidity();return;}
      var privacy=q('#privacyAgree',root); if(!privacy||!privacy.checked){if(privacy)privacy.focus();return;}
      phone.value=formatKoreanMobile(phone.value); var d=new FormData(form);
      var utm=getFirstUtm(); var payload={name:String(d.get('name')||'').trim(),phone:phone.value,email:String(d.get('email')||'').trim(),partner_type:String(d.get('partner_type')||''),company:String(d.get('company')||'').trim(),region:String(d.get('region')||'').trim(),job:String(d.get('job')||'').trim(),sales_experience:String(d.get('sales_experience')||'').trim(),customer_group:String(d.get('customer_group')||'').trim(),current_products:String(d.get('current_products')||'').trim(),inquiry:String(d.get('inquiry')||'').trim(),privacy_agree:true,utm_source:utm.utm_source,utm_medium:utm.utm_medium,utm_campaign:utm.utm_campaign,utm_content:utm.utm_content,utm_term:utm.utm_term,landing_page:'equipment_partner'};
      submitting=true; submitButton.disabled=true; submitButton.textContent='전송 중...'; status.className=''; status.textContent='';
      try{var response=await fetch(WEBHOOK,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});if(!response.ok)throw new Error('Webhook request failed: '+response.status);form.reset();status.className='submit-status success';status.textContent='신청이 접수됐습니다. 담당자가 확인 후 연락드리겠습니다.';submitButton.textContent='신청 완료';}
      catch(error){console.error(error);submitting=false;status.className='submit-status error';status.textContent='신청 전송 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';submitButton.disabled=false;submitButton.textContent='파트너 상담 신청';}
    });
  }
await ctx.scope.stylesheetReady(ctx.route.styleUrl);
ctx.scope.class(document.documentElement,'ency-equipment-partner-route');
ctx.scope.class(ctx.page,'ency-equipment-source-hidden');
const {content:root}=ctx.root();
root.innerHTML=landingHTML;
ctx.scope.hide(ctx.page);
init(root);
ctx.refreshLinks();
return {};
}};
})(window);

