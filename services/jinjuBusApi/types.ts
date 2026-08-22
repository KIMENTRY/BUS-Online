// 진주시 버스정보 API가 그대로 돌려주는 원본 응답 형태.
// 필드명은 실제 미리보기 테스트 응답에서 확인한 그대로 옮겨 적었다.
// 새 엔드포인트 스펙을 확인할 때마다 이 파일에 타입을 추가해나간다.

/** GET /getRouteList 응답의 배열 항목 하나. */
export type JinjuRouteListItem = {
  routeNo: string;
  /** 지원(변형) 노선 번호. "0"이 기본/대표 노선. */
  suptNo: string;
  /** 기점명 */
  stptNm: string;
  /** 회차지명. 순환 노선 등은 null일 수 있음. */
  turplNm: string | null;
  /** 종점명 */
  edpntNm: string;
  /** "일반" | "순환" 등 */
  routeType: string;
  /** 비고 (변형 노선 설명 등) */
  rmrk: string;
};

/** GET /getRouteList 전체 응답. */
export type JinjuRouteListResponse = {
  resultCode: string;
  resultMsg: string;
  timestamp: string;
  totalCount: number;
  routeAll: JinjuRouteListItem[];
};

/** GET /getBusLoc 응답의 버스 한 대 정보. */
export type JinjuBusLocItem = {
  /** 차량번호 */
  vhno: string;
  /** 저상버스 여부 (Y/N) */
  lfbusYn: string;
  /** 경도 */
  lgtd: number;
  /** 위도 */
  lttd: number;
  /** 방금 통과한 정류장 ID */
  pasgBstaSrvcId: number;
  /** 갱신 시각 */
  altrDtm: string;
  /** 행선지/방향명 */
  drctNm: string;
};

/** GET /getBusLoc 전체 응답. */
export type JinjuBusLocResponse = {
  resultCode: string;
  resultMsg: string;
  timestamp: string;
  totalCount: number;
  busLoc: {
    routeNo: string;
    suptNo: string;
    bus: JinjuBusLocItem[];
  };
};

/** GET /getRoutePath 응답의 좌표 한 점. */
export type JinjuRoutePathPoint = {
  /** 방향 ("1" 상행, "2" 하행으로 추정) */
  drct: string;
  /** 해당 방향 내 순번 */
  sqno: number;
  /** 경도 */
  lgtd: number;
  /** 위도 */
  lttd: number;
};

/** GET /getRoutePath 전체 응답. */
export type JinjuRoutePathResponse = {
  resultCode: string;
  resultMsg: string;
  timestamp: string;
  totalCount: number;
  routePath: {
    routeNo: string;
    suptNo: string;
    cordCnt: number;
    path: JinjuRoutePathPoint[];
  };
};

// TODO: getRouteDetail, getRouteBsta, getRouteTimeTable, getBusList, getTpcoList,
// getBstaList, getBstaArrival, getRouteBstaAvgTime 등 나머지 엔드포인트
// 스펙 확인되는 대로 원본 응답 타입을 여기에 추가한다.