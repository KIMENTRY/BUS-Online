// 향후 진주시 버스 실시간 위치 API 연동 시 사용할 데이터 타입 정의
// 현재 단계(지도 화면)에서는 아래 타입을 사용하는 실제 데이터가 없다.

/** 지도에 표시할 버스 한 대의 정보 */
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

/** 지도에 Polyline으로 표시할 버스 노선 정보 */
export type BusRoute = {
  id: string;
  routeNo: string;
  coordinates: BusRouteCoordinate[];
};

/** 향후 정류장 표시 기능에서 사용할 정류장 정보 */
export type BusStop = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
};
