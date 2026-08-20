// 노선 관리 파일 - 최종 조합 계층.
//
// data/routeRegistryAuto.ts(API 자동 생성)와 data/routeRegistryManual.ts(수기 관리)를
// routeNo 기준으로 합쳐서, 화면에서 실제로 쓰는 BusRouteInfo[]를 만들어 내보낸다.
//
// 이 파일 자체는 손으로 데이터를 추가하는 곳이 아니다.
// - API로 채울 수 있는 정보 추가/갱신 → routeRegistryAuto.ts (동기화 스크립트가 관리)
// - API에 없는 정보 추가 → routeRegistryManual.ts (직접 관리)
//
// 새 노선을 추가할 때는 두 파일 중 어디에도, 어느 순서로 넣어도 상관없다 - 순서를 신경 쓸
// 필요 없이, getSortedRouteInfos() / getSortedRouteNumbers()가 항상 노선 번호 기준으로
// 정렬해서 돌려준다.

import { BusRouteInfo, RouteManualInfo } from '../types/bus';
import { sortByRouteNumber } from '../utils/sortRoutes';
import { ROUTE_REGISTRY_AUTO } from './routeRegistryAuto';
import { ROUTE_REGISTRY_MANUAL } from './routeRegistryManual';

const EMPTY_MANUAL_INFO: Omit<RouteManualInfo, 'routeNo'> = {
  operator: { name: '' },
  vehicles: [],
  routeStops: [],
  dispatchTimes: [],
  firstDeparture: '',
  lastDeparture: '',
  segmentDurations: [],
};

const manualByRouteNo = new Map(
  ROUTE_REGISTRY_MANUAL.map((manual) => [manual.routeNo, manual])
);

/** API 자동 정보 + 수기 정보를 routeNo로 합친 전체 노선 목록. (정렬 안 됨, 원본 순서) */
export const ROUTE_REGISTRY: BusRouteInfo[] = ROUTE_REGISTRY_AUTO.map((auto) => ({
  ...auto,
  ...(manualByRouteNo.get(auto.routeNo) ?? EMPTY_MANUAL_INFO),
}));

/** 노선 번호 기준으로 정렬된 전체 노선 정보 목록. (숫자 노선 먼저, 텍스트 노선은 뒤로) */
export function getSortedRouteInfos(): BusRouteInfo[] {
  return sortByRouteNumber(ROUTE_REGISTRY, (route) => route.routeNo);
}

/** 바텀시트 그리드처럼 노선 번호 문자열만 필요한 곳에서 쓰는 헬퍼. */
export function getSortedRouteNumbers(): string[] {
  return getSortedRouteInfos().map((route) => route.routeNo);
}

/** 노선 번호로 해당 노선의 정보를 찾는다. */
export function getRouteInfo(routeNo: string): BusRouteInfo | undefined {
  return ROUTE_REGISTRY.find((route) => route.routeNo === routeNo);
}
