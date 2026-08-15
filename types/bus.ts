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
  /** 진행 방향 (0~360도), 아이콘 회전에 사용 */
  heading?: number;
  /** 속도 (km/h) */
  speed?: number;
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
 * 노선의 정적(고정) 메타데이터.
 * data/routeRegistry.ts(노선 관리 파일)가 이 타입의 배열을 관리한다.
 */
export type BusRouteInfo = {
  routeNo: string;
  operator: BusOperator;
  vehicles: BusVehicle[];
  /** 경유 정류장 목록 (순서 포함) */
  routeStops: RouteStop[];
  dispatchTimes: DispatchTime[];
  /** 기점 */
  origin: string;
  /** 회차지 (없는 노선도 있을 수 있어 optional) */
  turnaroundPoint?: string;
  /** 종점 */
  destination: string;
  /** 첫차 시각, "HH:mm" */
  firstDeparture: string;
  /** 막차 시각, "HH:mm" */
  lastDeparture: string;
  /** 정류장 구간별 평균 소요시간 */
  segmentDurations: StopSegmentDuration[];
};

/** 특정 정류장의 도착 예정 정보 (동적, busApi.ts가 채움) */
export type StopArrivalEstimate = {
  stopId: string;
  routeNo: string;
  busId?: string;
  estimatedMinutes: number;
};