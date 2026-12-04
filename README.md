# 미쓰비시 PLC ISA-88 로직 설계 로드맵

**기존 PLC 로직을 읽는 단계부터 기능 분리, Phase 역할 설계, 구현과 검증까지** 따라가는 한국어 학습 로드맵입니다. MELSEC iQ-R / GX Works3를 사용하는 엔지니어가 한 기능을 문서와 로직으로 완성하도록 구성했습니다.

[단계별 학습](docs/track.md) · [ISA-88 기초](common/isa88-foundations.md) · [기존 로직 분석 시작](common/existing-logic-analysis.md) · [다른 PLC 트랙](https://github.com/mr-JSW/AB-PLC-ISA88-Roadmap)

![미쓰비시 PLC ISA-88 로드맵](assets/mitsubishi-roadmap.svg)

## 지금 시작하는 순서

1. **[기존 로직 분석](common/existing-logic-analysis.md)**에서 Start 또는 Reset 한 기능을 고릅니다. 서로 다른 개발자의 프로젝트는 각각 분석합니다.
2. **[공통 기초](common/isa88-foundations.md)**에서 공정, 절차, 장비의 세 모델을 구분합니다.
3. **[제조사별 단계 문서](docs/track.md)**를 따라 목표, 작업, 산출물과 완료 기준을 확인합니다.
4. **[Phase 명세](templates/phase-contract.md)**와 **[상태 전환표](templates/state-transitions.csv)**로 구현 전에 규칙을 정합니다.
5. **[시험표](templates/test-cases.csv)**에서 정상과 오류, 중단, 복귀를 확인합니다.

## 주제를 눌러 보는 웹 로드맵

저장소의 `Code → Download ZIP`으로 내려받아 압축을 푼 뒤 **[index.html](index.html)**을 브라우저로 엽니다. GitHub의 파일 화면 자체는 HTML 실행 화면이 아닙니다. 별도 설치나 외부 CDN 없이 동작합니다.

- 노드를 선택하면 목표, 실습, 산출물, 완료 기준과 공식 자료가 나옵니다.
- 검색과 필수/권장/선택 필터로 학습 범위를 좁힙니다.
- 두 트랙을 전환해 구현 도구의 차이를 비교합니다. 이 저장소의 기본 트랙은 미쓰비시 PLC입니다.
- 완료 체크는 현재 브라우저에 저장합니다. 자동 GitHub 동기화는 하지 않습니다.
- 진행 기록을 JSON으로 내보내고 가져올 수 있습니다. 브라우저·파일 위치·보안 설정에 따라 로컬 저장을 사용할 수 없으면 백업 기능을 사용합니다.

체크는 개인 학습 기록입니다. PLC의 Verify/리빌드 또는 실장비 시험 통과를 뜻하지 않습니다.

## 무엇을 설계합니까?

| 학습 단계 | 남길 결과 |
|---|---|
| PLC 기초와 기존 로직 읽기 | 실행 설정, 호출 지도, 요청의 쓰기 위치 |
| ISA-88 모델 이해 | 공정/절차/물리 모델과 대응표 |
| 장비 기능 분리 | 장치 제어, 협조 기능, 상위 절차의 책임 |
| 명령과 상태 | 수락·거절·Busy·완료·실패 계약과 소유권 |
| 설정과 실행 | 레시피 원본과 실행 설정 사본 |
| 예외와 복귀 | Hold/Restart/Stop/Abort/Reset 정책 |
| 검증과 인수인계 | 경계·부분 완료·시간초과·재기동 시험 기록 |

## 바로 수정해서 쓰는 양식

| 파일 | 쓰는 시점 |
|---|---|
| [routine-inventory.csv](templates/routine-inventory.csv) | Task/Program/Routine/FB와 호출·태그 목록 |
| [traceability.csv](templates/traceability.csv) | 요구, 기존 코드, 제안 설계와 시험의 연결 |
| [phase-contract.md](templates/phase-contract.md) | 기능 하나의 요청·상태·복귀 계약 |
| [state-transitions.csv](templates/state-transitions.csv) | 상태별 허용 조건과 전환 |
| [test-cases.csv](templates/test-cases.csv) | 예상값, 관측값과 증거 구분 |
| [transfer-recipe.json](examples/transfer-recipe.json) | 가상 이송 기능의 설정 데이터 예시 |

CSV는 UTF-8입니다. Excel에서 글자가 깨지면 `데이터 → 텍스트/CSV`로 가져오면서 UTF-8을 선택합니다.

## 적용 범위와 공식 근거

본 자료는 **ISA-88 개념을 응용한 교육용 설계 로드맵**입니다. ISA-88 표준 전문이나 인증, 조항별 적합성 판정을 제공하지 않습니다. 공정 계층과 절차 계층을 구분하고, 자체 상태기계·AOI·FB·태그를 표준의 의무 구현이라고 표시하지 않습니다.

모든 실습은 새로 구성한 가상 이송 장치 예제입니다. 회사 및 고객 코드, 대외비 자료, 장비 운전용 `.ACD`/`.GX3` 프로젝트는 포함하지 않습니다. 정적 문서·웹 검증과 PLC IDE·시뮬레이션·실장비 검증을 구분합니다.

- [공식 문서와 확인 범위](docs/track.md#공식-자료와-확인-범위)
- [공식 출처 등록부](docs/source-register.json)
- [설계 계약](common/design-contract.md) / [검증 절차](common/verification.md)
- [독립 검토 기록](docs/verification-review.md)
- [참고 저장소 및 권리](ATTRIBUTION.md)

구조 참고: [Embedded-Engineering-Roadmap](https://github.com/m3y54m/Embedded-Engineering-Roadmap). 원본의 문장, 그림과 코드를 복사하지 않고 주제별 로드맵 형식만 참고했습니다.

## 로컬 검증

Node.js를 사용할 수 있는 경우 저장소 루트에서 실행합니다.

```bash
node --test scripts/test-*.mjs
```

웹 데이터와 진행 기록 처리를 검증하는 테스트입니다. 실제 PLC 프로젝트를 빌드하지 않습니다.

작성 및 공식 자료 확인 기준일: **2026-12-04**
