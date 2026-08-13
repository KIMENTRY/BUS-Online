// 진주시 버스 실시간 위치 API 연동 계층 (향후 구현 예정)
//
// 이 파일은 지도 컴포넌트(components/MapView.tsx)가 버스 데이터를
// 어디서 어떻게 가져오는지 알 필요 없도록, API 호출 로직을 분리해두기 위한
// 자리표시자(placeholder)이다.
//
// 1단계(지도 화면)에서는 아래 함수들을 실제로 호출하지 않는다.
// 추후 공공데이터포털(또는 진주시) 버스 위치 API 연동 시 이 파일 내부만 구현하면 되고,
// 화면/지도 컴포넌트 쪽 코드는 수정할 필요가 없도록 설계한다.

import { BusMarker, BusRoute, BusStop } from '../types/bus';

/**
 * 실시간 버스 위치 목록을 가져온다.
 * @param routeNo 특정 노선만 조회하고 싶을 때 사용 (미지정 시 전체)
 */
export async function fetchBuses(routeNo?: string): Promise<BusMarker[]> {
  // TODO: 진주시 버스 실시간 위치 API 연동
  return [];
}

/**
 * 노선 경로(Polyline 좌표 목록)를 가져온다.
 */
export async function fetchBusRoutes(routeNo?: string): Promise<BusRoute[]> {
  // TODO: 노선 경로 API 연동
  return [];
}

/**
 * 정류장 목록을 가져온다.
 */
export async function fetchBusStops(routeNo?: string): Promise<BusStop[]> {
  // TODO: 정류장 정보 API 연동
  return [];
}
