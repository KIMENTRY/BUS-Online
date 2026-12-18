// 진주시 버스 실시간 위치 API 연동 및 노선 관리에 사용할 데이터 타입 정의.
//
// 이 파일의 타입은 크게 두 종류로 나뉜다.
// 1) 정적(고정) 정보 - 노선 관리 파일(data/routeRegistry.ts)이 다루는 부분.
//    운수사, 차량, 정류장 목록, 배차시간표, 구간별 평균 소요시간 등 자주 안 바뀌는 정보.
// 2) 동적(실시간) 정보 - services/busApi.ts가 API로 채워주는 부분.
//    실시간 버스 위치, 특정 정류장 도착 예정 정보 등 계속 바뀌는 정보.
// 정적 정보와 동적 정보를 같은 파일/구조에 억지로 합치지 않고, 필요할 때 routeNo로 조합해서 쓴다.

/** 지도에 표시할 버스 한 대의 실시간 위치 (동적) */
export type BusMarker = {
  id: string;
  routeNo: string;
  latitude: number;
  longitude: number;
  /** 운행 방향. 상행은 up, 하행은 down으로 표시한다. */
  direction?: 'up' | 'down';
  /** 화면에 표시할 종점 또는 회차지. */
  destination?: string;
  /** 진행 방향 (0~360도). 지금 쓰는 API는 이 값을 안 줘서 항상 undefined다. */
  heading?: number;
  /** 속도 (km/h) */
  speed?: number;
  /** 상행/하행 경로와의 근접도로 추정한 색상. classifyBusDirection으로 계산해서 채운다. */
  color?: string;
};

/** 노선 경로를 이루는 좌표 한 점 */
export type BusRouteCoordinate = {
  latitude: number;
  longitude: number;
};

/** 지도에 Polyline으로 표시할 버스 노선 경로 (좌표 목록) */
export type BusRoute = {
  id: string;
  routeNo: string;
  coordinates: BusRouteCoordinate[];
  /** 이 선의 색상. 여러 노선을 비교할 때 노선별/방향별로 다르게 지정한다. */
  color?: string;
};

/** 지도 위 기점/회차지/종점 등에 노선 번호를 표시하는 라벨 마커 */
export type RouteLabelMarker = {
  id: string;
  routeNo: string;
  latitude: number;
  longitude: number;
};

/** 지도에 표시할 정류장 마커. route polyline에 역처럼 붙는 원형 표시용. */
export type BusStopMarker = {
  id: string;
  name: string;
  routeNo: string;
  latitude: number;
  longitude: number;
};

/** 정류장 자체 정보. 여러 노선이 같은 정류장을 공유할 수 있다. */
export type BusStop = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
};

/** 어떤 노선 안에서 특정 정류장이 몇 번째로 나오는지 (경유 순서) */
export type RouteStop = {
  stopId: string;
  /** 노선 내 경유 순번 (0부터 시작) */
  order: number;
};

/** 정류장 구간별 평균 소요시간 (통계 기반 정적 데이터, 도착 예정 시간 계산에 활용) */
export type StopSegmentDuration = {
  fromStopId: string;
  toStopId: string;
  averageSeconds: number;
};

/** 배차 시간표 한 항목 */
export type DispatchTime = {
  /** "HH:mm" 24시간제 형식, 예: "06:30" */
  time: string;
};

/** 차량 정보 */
export type BusVehicle = {
  id: string;
  plateNumber: string;
  /** 예: '일반', '저상', '전기' 등. 자유 확장을 위해 string으로 둔다. */
  vehicleType: string;
};

/** 운수사 정보 */
export type BusOperator = {
  name: string;
  phone?: string;
};

/**
 * API(진주시 버스정보 getRouteList 등)로 자동으로 채울 수 있는 노선 정적 정보.
 * data/routeRegistryAuto.ts를 동기화 스크립트가 통째로 덮어쓰며 관리한다.
 */
export type RouteAutoInfo = {
  routeNo: string;
  /** 지원(변형) 노선 번호. 진주시 API 기준 "0"이 기본/대표 노선. */
  suptNo: string;
  /** 진주시 API 원본 노선 유형 ("일반" | "순환" 등) */
  routeType: string;
  /** 진주시 API의 비고(rmrk) - 변형 노선 설명 등 */
  remark?: string;
  /** 기점 */
  origin: string;
  /** 회차지 (없는 노선도 있을 수 있어 optional) */
  turnaroundPoint?: string;
  /** 종점 */
  destination: string;
};

/**
 * API에 없어서 사람이 직접 입력/관리해야 하는 노선 정보.
 * data/routeRegistryManual.ts에서 관리하며, 동기화 스크립트는 이 파일을 절대 건드리지 않는다.
 */
export type RouteManualInfo = {
  routeNo: string;
  operator: BusOperator;
  vehicles: BusVehicle[];
  /** 경유 정류장 목록 (순서 포함) */
  routeStops: RouteStop[];
  dispatchTimes: DispatchTime[];
  /** 첫차 시각, "HH:mm" */
  firstDeparture: string;
  /** 막차 시각, "HH:mm" */
  lastDeparture: string;
  /** 정류장 구간별 평균 소요시간 */
  segmentDurations: StopSegmentDuration[];
  /**
   * 순환 노선처럼 경로 데이터만으로 회차지를 정확히 찾기 어려운 경우, 직접 좌표를 지정한다.
   * 이 값이 있으면 지도 라벨은 경로 데이터에서 자동 추출한 회차지 대신 이 좌표를 쓴다.
   */
  manualTurnaround?: {
    latitude: number;
    longitude: number;
  };
  /** 수동 회차지 좌표에 대응하는 표시명. */
  manualTurnaroundName?: string;
};

/**
 * 화면에서 실제로 쓰는 최종 노선 정보. RouteAutoInfo + RouteManualInfo를 routeNo로 합친 것.
 * data/routeRegistry.ts가 이 타입의 배열을 만들어서 내보낸다.
 */
export type BusRouteInfo = RouteAutoInfo & Omit<RouteManualInfo, 'routeNo'>;

/** 특정 정류장의 도착 예정 정보 (동적, busApi.ts가 채움) */
export type StopArrivalEstimate = {
  stopId: string;
  routeNo: string;
  busId?: string;
  estimatedMinutes: number;
};