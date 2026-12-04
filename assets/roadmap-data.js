(function (root) {
  'use strict';
  const isa = { title: 'ISA 공식 ISA-88 시리즈 안내', url: 'https://www.isa.org/standards-and-publications/isa-standards/isa-88-standards' };
  const ra = { title: 'Rockwell ControlLogix System User Manual', url: 'https://literature.rockwellautomation.com/idc/groups/literature/documents/um/1756-um001_-en-p.pdf' };
  const phase = { title: 'Rockwell PhaseManager User Manual', url: 'https://literature.rockwellautomation.com/idc/groups/literature/documents/um/logix-um001_-en-p.pdf' };
  const mits = { title: 'Mitsubishi Electric GX Works3 공식 매뉴얼 목록', url: 'https://www.mitsubishielectric.com/fa/download/search.page?kisyu=%2Fplceng&mode=manual' };
  function node(id, title, stage, description, tasks, deliverables, done, prerequisites, resources, level) {
    return { id, title, stage, description, level: level || 'required', goals: [description], tasks, deliverables, done, prerequisites: prerequisites || [], resources: resources || [isa] };
  }
  function common(vendor) {
    const vendorSource = vendor === 'ab' ? ra : mits;
    return [
      node('scan', 'PLC 스캔과 데이터의 수명', '01 기초', '입력 읽기, 프로그램 실행, 출력 갱신과 태스크 실행 조건을 구분합니다. 한 스캔 안에서 뒤에 실행한 쓰기가 결과를 바꿀 수 있음을 이해합니다.', ['간단한 자기유지 회로의 입력과 출력을 스캔별로 기록합니다.', '동일 상태 태그에 쓰는 위치를 모두 찾고 실행 순서를 정리합니다.', '전원 재인가와 Reset에서 유지할 값, 지울 값을 나눕니다.'], ['스캔 추적표', '초기화 및 유지 데이터 목록'], ['같은 태그의 모든 쓰기 위치를 설명할 수 있습니다.', '첫 스캔과 매 스캔 동작을 구분할 수 있습니다.'], [], [vendorSource]),
      node('scope', '적용 범위와 학습 설비 정하기', '01 기초', 'ISA-88은 배치 및 절차 중심 제어의 모델과 용어를 다룹니다. 이송 설비에 적용할 때는 차용한 설계 원칙과 실제 표준 적합성 주장을 구분합니다.', ['가상의 3 Station 이송 설비를 정의합니다.', '로직을 만들기 전 정상 운전, 중단, 복구의 요구사항을 적습니다.', '표준 원문을 확인할 항목과 프로젝트 자체 규칙을 나눕니다.'], ['설비 요구사항 1쪽', '표준 적용 범위 메모'], ['ISA-88 기반 학습 설계와 적합성 인증을 혼동하지 않습니다.'], ['scan']),
      node('models', '세 가지 모델 구분하기', '02 모델', '공정 모델은 제품에 필요한 처리, 절차 제어 모델은 실행 순서, 물리 모델은 수행할 장비의 구조를 설명합니다. 서로를 같은 트리로 표시하지 않습니다.', ['공정: Process / Process Stage / Process Operation / Process Action을 구분합니다.', '절차: Procedure / Unit Procedure / Operation / Phase를 구분합니다.', '장비: Process Cell / Unit / Equipment Module / Control Module의 적용 범위를 정합니다.'], ['공정·절차·장비 다이어그램 3장', '서로의 대응 관계 표'], ['Process Action을 PLC 한 줄과 무조건 동일시하지 않습니다.', '프로젝트의 축약·확장 이유를 문서로 설명합니다.'], ['scope']),
      node('inventory', '기존 로직부터 읽기', '02 모델', '코드를 통합하거나 재작성하기 전에 현재 호출 관계, 명령 생성자, 상태 기록자와 외부 인터페이스를 증거로 정리합니다.', ['원본을 보존하고 루틴 호출 관계를 그립니다.', 'Start, Reset, Stop, Home, Depart의 생성·소비·완료 신호를 추적합니다.', '주석이나 루틴 이름과 실제 실행 조건을 대조합니다.'], ['호출 관계도', '명령·상태 추적표', 'As-is와 변경안의 차이표'], ['각 전환 조건을 실제 코드 위치로 추적할 수 있습니다.', '이름에 unused가 있어도 호출 여부를 직접 확인합니다.'], ['models'], [vendorSource]),
      node('equipment', '장비 기능과 소유권 나누기', '03 구조', 'Unit, Equipment Module, Control Module의 책임을 프로젝트에 맞게 정의하고, 한 출력과 한 상태의 최종 작성자를 정합니다.', ['가상 이송 Unit의 Station, 이동 기능, 구동기 경계를 그립니다.', 'HMI·상위 설비·수동 조작의 명령 중재자를 정합니다.', '같은 자원을 두 Phase가 요구할 때의 획득·해제 규칙을 적습니다.'], ['장비 계층도', '출력 작성자 표', '자원 소유권 표'], ['중복 명령을 받았을 때 누가 결정하는지 명확합니다.', '모든 필수 ISA-88 계층을 코드 폴더로 억지 생성하지 않습니다.'], ['inventory']),
      node('phase-contract', 'Phase의 경계와 계약 정하기', '04 절차', 'Phase를 재사용 가능한 장비 동작 단위로 정의합니다. 시작 허용, 입력 파라미터, 진행, 성공, 실패와 중단 결과를 외부에 드러냅니다.', ['MoveToStation 예제의 요청·상태 인터페이스를 표로 만듭니다.', '도착 완료, 시간 초과, 이동 불가를 구분합니다.', 'Phase가 직접 제어할 장비와 호출할 하위 기능을 정합니다.'], ['Phase 명세서', '입력·출력 데이터 사전'], ['명령을 수락한 것과 실제 동작 성공을 구분합니다.', '하위 장비 오류를 정상 완료로 처리하지 않습니다.'], ['equipment']),
      node('state', '상태 전환과 명령 허용표', '04 절차', '모드, 상태와 작업 Step을 서로 구분하고 상태별 허용 명령을 정의합니다. 이 로드맵은 특정 상태 수를 ISA-88 필수 요건으로 제시하지 않습니다.', ['현재 상태·입력 명령·허용 조건·다음 상태를 표로 작성합니다.', 'Start와 Stop이 동시에 들어오는 경우의 우선순위를 정합니다.', 'Reset이 물리 상태를 확인하지 않고 Ready로 바꾸지 않도록 검토합니다.'], ['상태 전환표', '명령 우선순위 표'], ['Hold, Stop, Abort를 프로젝트에서 어떤 의미로 쓰는지 설명합니다.', 'PackML 상태 모델과 Phase 모델을 동일한 것으로 주장하지 않습니다.'], ['phase-contract']),
      node('handshake', '요청·수락·완료를 연결하기', '05 구현', '지속 비트 또는 명령 번호를 이용한 핸드셰이크를 설계하고 재전송, 중복 실행, 오래된 완료 신호를 처리합니다.', ['Request / Accepted / Busy / Done / Error의 의미와 작성자를 지정합니다.', '명령 번호와 결과 번호를 연결하거나 이에 준하는 소비 규칙을 정합니다.', '통신 단절·이중 요청·지난 사이클 Done 유지 상황을 시험합니다.'], ['인터페이스 표', '명령 수명 다이어그램'], ['요청 신호가 짧게 들어와도 처리 여부를 판단할 수 있습니다.', '이전 Done으로 다음 명령을 완료하지 않습니다.'], ['state'], [vendorSource]),
      node('parameters', '레시피와 장비 제어 분리', '05 구현', '이동 목표와 생산 조건은 데이터로 관리하고 장비 실행 로직과 분리합니다. 일반 설정 파일 하나가 ISA-88 레시피 전체를 구현했다고 단정하지 않습니다.', ['속도, 목표 위치, 허용 오차와 단위를 명시합니다.', '명령 수락 시 사용할 파라미터를 고정하는 시점을 정합니다.', '범위 밖 값·누락 값·실행 중 변경의 처리 방침을 적습니다.'], ['파라미터 표', '범위 검증 규칙', '레시피 버전 기록'], ['단위를 바꿀 때 변환 위치가 한 곳에 있습니다.', '실행 도중 HMI 입력이 동작 목표를 뜻밖에 변경하지 않습니다.'], ['handshake']),
      node('exceptions', '중단·고장·재시작 설계', '06 검증', '정상 순서와 별도로 고장·일시 보류·정지·중단·전원 재인가 시 장비와 내부 상태가 어떻게 일치하는지 정의합니다.', ['동작 중 Stop, 센서 불일치, 통신 단절을 주입합니다.', 'Clear Fault 성공·실패를 나누고 복구 허용 조건을 확인합니다.', '재기동 전 실제 위치·점유·원점 상태를 다시 확인합니다.'], ['예외 처리 표', '재시작 조건표'], ['Reset만으로 물리 상태가 정상이라고 가정하지 않습니다.', '일반 PLC 순서 제어와 별도 안전 기능을 구분합니다.'], ['parameters'], [vendorSource]),
      node('verification', '정상·경계·고장 시험', '06 검증', '설계 문서, IDE 빌드, 시뮬레이션과 실기 시험을 서로 구분하고 각각의 증거를 남깁니다.', ['미도착 1대, 잘못된 ID, 배열 경계, 명령 동시 입력을 시험합니다.', '완료 집계가 모든 대상의 완료인지, 한 대상의 완료인지 확인합니다.', '수정 전후 조건과 결과를 같은 시험표에 기록합니다.'], ['시험 절차서', '빌드·시뮬레이션 결과', '변경 이력'], ['다이어그램만 보고 표준 적합성이나 실기 운전을 승인하지 않습니다.', '실행하지 않은 시험을 통과로 기록하지 않습니다.'], ['exceptions'], [vendorSource])
    ];
  }
  const ab = common('ab');
  ab.splice(4, 0, node('ab-project', 'Task / Program / Routine', '03 구조', 'Studio 5000의 실행 구조를 실제 호출 경로로 읽습니다. 폴더와 루틴 이름만으로 ISA-88 계층을 판정하지 않습니다.', ['주기·이벤트·연속 Task의 프로젝트 적용 여부를 확인합니다.', '각 Program의 MainRoutine부터 JSR 호출 경로를 기록합니다.', '상태 갱신과 모션 요청 생성의 실행 순서를 고정합니다.'], ['Task·Program·Routine 맵', '실행 순서 표'], ['호출되지 않는 루틴과 조건부 호출을 구분합니다.'], ['inventory'], [ra]));
  ab.splice(6, 0, node('ab-data', 'UDT와 AOI로 책임 캡슐화', '03 구조', '명령·상태·파라미터를 구조화하고 반복 장비 기능을 인스턴스별로 분리합니다. AOI와 Phase를 무조건 같은 개념으로 취급하지 않습니다.', ['Cmd, Sts, Par, Alarm 데이터 구조를 정의합니다.', 'AOI를 두 인스턴스로 호출해 내부 데이터가 섞이지 않는지 확인합니다.', 'Enable 조건, 초기화와 인스턴스별 메모리를 검토합니다.'], ['UDT 데이터 사전', 'AOI 인터페이스 설계'], ['각 상태의 유일한 작성자를 설명할 수 있습니다.'], ['equipment', 'ab-project'], [ra]));
  ab.splice(9, 0, node('ab-phasemanager', 'PhaseManager 적용 판단', '04 절차', 'PhaseManager는 Rockwell의 장비 Phase 구현 기능입니다. 지원 CPU, 펌웨어, 소프트웨어 에디션과 필요한 라이선스는 실제 환경에서 확인합니다.', ['공식 매뉴얼에서 Equipment Phase의 상태·명령 인터페이스를 확인합니다.', 'PhaseManager 사용안과 자체 상태기계 설계안을 비교합니다.', '상위 레시피 시스템과의 연동 범위를 별도로 정의합니다.'], ['지원성 확인표', 'Phase 구현 선택 기록'], ['선택한 기능의 지원 조건을 실제 버전으로 확인합니다.', '자체 상태기계가 제품 기능과 동일 인증이라고 주장하지 않습니다.'], ['state', 'ab-data'], [phase], 'optional'));
  ab.splice(ab.length - 1, 0, node('ab-motion', '모션 명령의 수명 연결', '06 검증', '모션 요청, 실행 중, 완료와 오류를 Phase 결과에 연결합니다. 지원 모션 명령과 상태 비트는 실제 장비 매뉴얼을 따릅니다.', ['명령 재실행 조건과 실행 중 중복 요청을 확인합니다.', '도착 판정과 명령 완료가 프로젝트에서 같은 의미인지 검토합니다.', '모션 오류 후 장비 상태와 Phase 상태를 함께 복구합니다.'], ['모션·Phase 연결표', '정지·오류 시험 결과'], ['모션 요청을 냈다는 사실만으로 성공 처리하지 않습니다.'], ['exceptions'], [ra], 'recommended'));
  const mi = common('mitsubishi');
  mi.splice(4, 0, node('mi-project', 'GX Works3 프로그램 실행 구성', '03 구조', '실행형 프로그램, POU와 호출 순서를 실제 프로젝트 설정에서 확인합니다. 다른 CPU 계열의 특수 릴레이 주소를 그대로 사용하지 않습니다.', ['프로그램 실행 조건과 실행 순서를 기록합니다.', 'Global / Local Label의 범위와 데이터형을 정리합니다.', '초기 실행과 상시 실행 조건을 대상 CPU 매뉴얼에서 확인합니다.'], ['프로그램 실행 맵', '라벨 범위표'], ['각 로직이 언제 호출되는지 설명합니다.'], ['inventory'], [mits]));
  mi.splice(6, 0, node('mi-fb', '구조체·라벨·FB 인스턴스', '03 구조', 'GX Works3에서 구조체와 FB를 이용해 명령·상태·파라미터와 장비 책임을 나눕니다. FB 인스턴스의 내부 상태와 초기화 경계를 명시합니다.', ['Cmd, Sts, Par용 구조체를 설계합니다.', 'FB 인스턴스 두 개로 데이터 독립성을 확인합니다.', '입출력 인자, 내부 변수, 유지 설정을 CPU와 프로젝트에 맞춰 확인합니다.'], ['구조체·라벨 사전', 'FB 인터페이스 설계'], ['한 FB의 Reset이 다른 인스턴스를 초기화하지 않습니다.'], ['equipment', 'mi-project'], [mits]));
  mi.splice(9, 0, node('mi-phase-fb', 'Phase 역할의 FB 설계', '04 절차', 'ISA-88의 Phase 역할을 참고해 FB 인터페이스를 자체 설계합니다. GX Works3 FB라는 이유로 표준 적합성이 자동 확보되지는 않습니다.', ['MoveToStation FB의 명령·상태·오류를 정의합니다.', '현 상태와 다음 상태를 나눠 스캔 내 중복 전환을 검토합니다.', '상위 순서 로직이 장비 출력에 직접 쓰지 않도록 경계를 정합니다.'], ['Phase 역할 FB 명세', '상태 전환 구현안'], ['명령 처리와 상태 표시를 독립적으로 추적할 수 있습니다.'], ['state', 'mi-fb'], [mits]));
  mi.splice(mi.length - 1, 0, node('mi-multicpu', '멀티CPU와 통신 갱신', '06 검증', 'CPU 사이의 데이터 소유자와 갱신 시점을 정합니다. 주소 자체보다 데이터 일관성과 타임아웃, 재연결 동작을 먼저 설계합니다.', ['송신·수신 방향과 Bit/Word·형 변환을 표로 적습니다.', '완료 번호와 요청 번호의 일치, 갱신 번호 또는 생존 신호를 확인합니다.', '수신 중 단절·재연결·한쪽 CPU Reset을 시험합니다.'], ['멀티CPU 인터페이스 표', '재연결 시험 결과'], ['오래된 데이터로 새 명령을 실행하지 않습니다.', '실제 갱신 주기를 확인하고 타임아웃을 정합니다.'], ['exceptions', 'mi-project'], [mits], 'recommended'));
  root.ROADMAP_DATA = {
    version: 1,
    reviewedAt: '2026-12-04',
    tracks: {
      ab: { title: 'AB PLC ISA-88 로드맵', subtitle: 'Allen-Bradley · Studio 5000', manual: 'docs/ab-track.md', nodes: ab },
      mitsubishi: { title: '미쓰비시 PLC ISA-88 로드맵', subtitle: 'MELSEC iQ-R · GX Works3', manual: 'docs/mitsubishi-track.md', nodes: mi }
    }
  };
}(typeof window !== 'undefined' ? window : globalThis));
