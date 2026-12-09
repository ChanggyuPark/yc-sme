# YC · METAUNIX · ENCY 공통 코드 시범 전환

2026-12-09. 식스샵 공통 HEAD에서 해당 페이지의 코드만 불러오는 검토용 구현입니다. 페이지별 BODY 입력이 필요하지 않습니다. 운영 사이트에는 아직 연결하지 않았습니다.

## 이번 변경

| 항목 | 결과 |
| --- | --- |
| 공통 파일 로딩 | bootstrap.js → manifest.json → core.js → 현재 페이지 어댑터 |
| 시범 전환 | YC 혁신바우처, METAUNIX Connected Fab, ENCY Fusion × Claude |
| 나머지 페이지 | 기존 29개 매핑 중 26개는 pilotEnabled=false. 기존 JS 그대로 실행하지 않음 |
| 페이지별 코드 분리 | 마크업·이미지·영상·탭 등 페이지 기능은 어댑터, 경로·UTM·정리는 공통 코드에서 관리 |
| SEO 메타 | 세 페이지의 설명문 초안 작성. title·description·OG·canonical·WebPage JSON-LD 공통 적용 |
| UTM 보완 | URL 변경 직후 감지 주기 전에 클릭해도 최신 UTM 사용. 원래 폼 주소와 일반 쿼리 보존 |
| 기존 코드 충돌 방지 | 전환 대상의 예전 HEAD 스크립트가 남으면 부팅 중단 |

## 페이지 매핑

| 사이트 | 경로 | 식스샵 Page ID | 원본 저장소 |
| --- | --- | --- | --- |
| YC | /sme-voucher | page2766217 | ChanggyuPark/yc-sme |
| METAUNIX | /connected-fab | page2767632 | ChanggyuPark/metaunix_connected-fab |
| ENCY | /fusion-claude-ency | page2767228 | ChanggyuPark/fusion-claude-ency |

세 페이지의 원본 JS·CSS를 12월 9일 GitHub main에서 다시 읽었습니다. 원본 JS는 전날 검증본과 같았습니다. evidence의 sha는 파일 blob SHA이며 commit SHA와 구분합니다. 나머지 26개 매핑은 12월 8일 목록을 이어받았습니다.

## 검증

```sh
npm install
npm run check
npm test
```

- JavaScript 5개 구문 검사 통과.
- 기존 공통 엔진 테스트 53개 통과. 29개 실제 경로를 사용하지만 DOM 대부분은 모의 구성입니다.
- 추가 테스트 16개 통과. 실제 원본 JS 3개와 전환본의 렌더링된 마크업·이미지/영상/링크 주소를 비교했습니다. 반복 진입·이탈 시 정리와 복구, 키보드 탭, 새 UTM 첫 클릭, 파일 로딩 성공·실패·중복 실행도 검증했습니다.
- 합계 69개 통과. 폼 제출이나 Monday 보드 기록은 검증하지 않았습니다.
- Chromium 실행 파일 부재 및 브라우저 다운로드 HTTP 403으로 PC·모바일 화면 비교는 실행하지 못했습니다. tests/browser_check.py는 준비했으며 evidence/browser-results.json은 미실행 사유입니다. 시각 검수 통과로 계산하지 않습니다.

브라우저 비교를 실행할 환경에는 Python Playwright와 Pillow, Chromium이 필요합니다. `python3 tests/browser_check.py`로 실행하며, 별도 실행 파일은 `YC_CHROMIUM_EXECUTABLE` 환경변수로 지정합니다. 이 검사도 식스샵 DOM을 모사한 격리 화면이며 운영 Sixshop 검수와 구분합니다.

## 파일 구성

- runtime/bootstrap.js: 명시적 opt-in 부팅·manifest 읽기·현재 페이지 어댑터 다운로드·예전 HEAD 충돌 검사.
- runtime/core.js: 도메인 + pathname + 활성 Page ID 잠금·진입/이탈 정리·메타·UTM.
- runtime/manifest.json: 29개 매핑, 시범 활성 3개, 페이지별 SEO 초안.
- runtime/adapters/: 원본 기능을 유지한 세 페이지 전환 코드.
- tools/build-adapters.cjs: 확인한 원본에서 마크업 및 필요한 함수를 추출해 어댑터 재생성.
- tests/: 공통 및 시범 페이지 검증. evidence/: 원본 스냅샷과 결과.

## 적용 및 복구 순서

현재 코드는 검토용 브랜치에만 있습니다. 아래 HEAD 주소는 main 병합 후 Pages 반영 확인이 끝나야 사용할 수 있는 예정 주소입니다. 현시점에 동작하는 배포 URL로 안내하지 않습니다.

1. 실제 식스샵 PC·모바일, SPA 전환, 헤더/푸터와 CSS 로딩 실패·지연 검증을 마칩니다.
2. 해당 사이트 공통 HEAD 원본을 보관합니다. 전환하는 페이지의 기존 JS·CSS 삽입 쌍만 제거하고 다른 페이지·메뉴·분석/인증 태그는 보존합니다. 이미 실행된 기존 감지 루프가 남지 않도록 변경 후 새로 접속합니다.
3. 검증한 공통 HEAD 스크립트를 사이트당 한 번 연결합니다. manifest의 도메인 필터로 각 사이트의 시범 페이지 한 개만 실행됩니다. 다른 26개는 기존 방식으로 유지합니다.
4. 폼 UTM 전달부터 Monday 테스트 보드 기록까지 확인합니다.
5. 문제가 있으면 공통 HEAD를 제거하고 보관한 기존 JS·CSS 쌍을 복원한 뒤 새로 접속합니다. 다른 페이지 어댑터 활성화는 개별 전환과 검증 후 진행합니다.

```html
<!-- 예정 코드: 배포 및 실사이트 검증 전에는 삽입하지 마세요. -->
<script defer
  src="https://changgyupark.github.io/yc-sme/site-core/runtime/bootstrap.js"
  data-yc-enable="pilot"></script>
```

공통 HEAD는 JavaScript 실행 후 DOM·메타를 바꿉니다. 서버의 최초 HTML 본문을 바꾸지는 않습니다. 검색엔진 렌더링·색인·AI 검색 인용 성과는 별도 검증이 남아 있으며 SEO/GEO 활성화 완료로 표시하지 않습니다. 기존 HEAD에서 전역으로 읽는 다른 페이지 CSS의 간섭도 아직 전체 제거한 상태가 아닙니다.
