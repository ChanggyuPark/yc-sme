# Phase 2 이후 HEAD 통합 사전 검증 (테스트 브랜치 전용)

## 완료된 기존 비교
커밋 71689e8eb75208e089be935cc8a5190315da28b4에서 Smart Dash 및 ENCY 치과기공의 원본 대비 PC·모바일 격리 Chromium 회귀 테스트 4/4 통과. 최초 화면 및 인터랙션 후 전체 화면 픽셀 차이 0. 실행: https://github.com/ChanggyuPark/yc-sme/actions/runs/52228550773

## 이번 변경
- 기존 manifest.json(29개 경로, 활성 3개), 기존 로더와 어댑터, 기존 회귀 테스트는 변경하지 않는다.
- manifest.phase2.json은 검증용 별도 manifest(기존 3개 + 신규 2개). 기본 로더가 이 파일을 자동 선택하지 않는다.
- tools/phase2-head.cjs는 사이트의 기존 JS/CSS 짝을 검증한 뒤, 지정된 신규 페이지의 자산만 제거하고 기존 로더 위치에서 명시적 candidate selector를 추가한다. 잘못된 loader, 중복 loader, 불완전·누락된 신규 JS/CSS 쌍은 오류로 중단한다. 나머지 문자열은 재직렬화하지 않는다.
- 사용자 제공 HEAD 복사본에 대해 YC Smart Dash와 ENCY 치과기공 각각 JS 1개와 CSS 1개만 제거, 기존 bootstrap 위치에서 교체, 다른 모든 문자열 일치 및 2차 실행 무변경 확인. 공통코드 HEAD는 건드리지 않았다. 원문 및 편집 사본은 공개 저장소에 포함하지 않는다.
- 별도 JSDOM 테스트 8/8 통과: 기존 manifest 유지, 대상 사이트별 HEAD 교체 및 재실행, 입력 불완전 오류, 3개 도메인의 실제 bootstrap/어댑터 지연 로딩, pathname 및 활성 Page ID 조건, 이탈·재진입, 같은 사이트의 두 랜딩 간 전환, UTM 수집. 기존 HEAD 테스트 8/8 통과.

## 재현 (격리 테스트)
```sh
cd site-core
npm install --ignore-scripts --no-audit --no-fund
node tests/head.test.cjs
node tests/phase2-head-integration.test.cjs
# 비공개 HEAD 입력을 검사할 때만: 출력 파일은 새 경로여야 함
node tools/phase2-head.cjs yc INPUT.txt OUTPUT.html
```

## 운영 전 필수 확인 사항
후보 HEAD의 data-yc-manifest는 현재 검토용 파일을 가리킨다. GitHub Pages 배포 및 실제 식스샵 연결을 완료했다는 의미가 아니므로 운영 HEAD에 삽입하지 않는다. 이번 검증은 실제 bootstrap/어댑터 코드와 격리 DOM을 사용한 것이며 외부 네트워크·실제 Sixshop SPA·실기기·Monday 폼 제출/보드 기록·검색엔진 색인은 미검증. 운영 실제 HEAD 최신본 확인, 승인된 테스트 환경 또는 실제 운영 적용 전 사용자 승인, 외부 폼 UTM 전달/테스트 보드 기록 및 롤백 검증이 별도로 필요하다.
