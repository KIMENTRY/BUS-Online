// 진주시 버스 실시간 위치/노선 API 연동 계층.
//
// 이 파일은 지도 컴포넌트(components/MapView.tsx)가 버스 데이터를
// 어디서 어떻게 가져오는지 알 필요 없도록, API 호출 로직을 분리해두기 위한 계층이다.
//
// fetchBuses는 실제로 getBusLoc API에 연결되어 있다 (응답 형태를 실제 테스트로 확인함).
// fetchBusRoutes, fetchBusStops는 아직 응답 필드명을 확인 못해서 자리표시자 상태다.

import { BusMarker, BusRoute, BusStop } from '../types/bus';
import { requestJinjuBusApi } from './jinjuBusApi/client';
import { JinjuBusLocResponse, JinjuRoutePathResponse } from './jinjuBusApi/types';

function isValidCoordinate(latitude: number, longitude: number): boolean {
  return Number.isFinite(latitude) && Number.isFinite(longitude);
}

function parseBusDirection(directionName: string | undefined): 'up' | 'down' | undefined {
  const normalized = String(directionName ?? '').trim().toLowerCase();
  if (!normalized) return undefined;
  if (/하행|down|^2$/.test(normalized)) return 'down';
  if (/상행|up|^1$/.test(normalized)) return 'up';
  return undefined;
}

/**
 * 실시간 버스 위치 목록을 가져온다. (getBusLoc 연동)
 * @param routeNo 조회할 노선 번호. 없으면 빈 배열을 반환한다 (전체 조회는 아직 지원 안 함).
 * @param suptNo 지원(변형) 노선 번호. 기본값 "0" (대표 노선).
 */
export async function fetchBuses(routeNo?: string, suptNo: string = '0'): Promise<BusMarker[]> {
  if (!routeNo) return [];

  try {
    const response = await requestJinjuBusApi<JinjuBusLocResponse>('getBusLoc', {
      routeNo,
      suptNo,
    });

    return response.busLoc.bus
      .map((bus) => ({
        id: bus.vhno,
        routeNo: response.busLoc.routeNo,
        latitude: Number(bus.lttd),
        longitude: Number(bus.lgtd),
        direction: parseBusDirection(bus.drctNm),
      }))
      .filter((bus) => isValidCoordinate(bus.latitude, bus.longitude));
  } catch (error) {
    console.warn('fetchBuses 실패:', error);
    return [];
  }
}

/**
 * 노선 경로(Polyline 좌표 목록)를 가져온다. (getRoutePath 연동)
 * 노선이 왕복이면 상행/하행(drct) 두 방향이 따로 오는데, 방향별로 각각 하나의
 * BusRoute(선)로 분리해서 반환한다 - 지도에서 두 방향이 겹쳐도 구분해 그릴 수 있도록.
 * @param routeNo 조회할 노선 번호. 없으면 빈 배열을 반환한다.
 * @param suptNo 지원(변형) 노선 번호. 기본값 "0" (대표 노선).
 */
export async function fetchBusRoutes(routeNo?: string, suptNo: string = '0'): Promise<BusRoute[]> {
  if (!routeNo) return [];

  try {
    const response = await requestJinjuBusApi<JinjuRoutePathResponse>('getRoutePath', {
      routeNo,
      suptNo,
    });

    const pointsByDirection = new Map<string, typeof response.routePath.path>();
    for (const point of response.routePath.path) {
      const list = pointsByDirection.get(point.drct) ?? [];
      list.push(point);
      pointsByDirection.set(point.drct, list);
    }

    return Array.from(pointsByDirection.entries())
      .map(([drct, points]) => ({
        id: `${response.routePath.routeNo}-dir${drct}`,
        routeNo: response.routePath.routeNo,
        coordinates: [...points]
          .sort((a, b) => a.sqno - b.sqno)
          .map((point) => ({ latitude: Number(point.lttd), longitude: Number(point.lgtd) }))
          .filter((point) => isValidCoordinate(point.latitude, point.longitude)),
      }))
      .filter((route) => route.coordinates.length > 0);
  } catch (error) {
    console.warn('fetchBusRoutes 실패:', error);
    return [];
  }
}

/**
 * 정류장 목록을 가져온다.
 * TODO: getRouteBsta 응답 필드명을 확인하는 대로 실제 연동. 지금은 빈 배열만 반환한다.
 */
export async function fetchBusStops(routeNo?: string): Promise<BusStop[]> {
  return [];
}