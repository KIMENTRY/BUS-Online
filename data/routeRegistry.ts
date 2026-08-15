// 노선 관리 파일.
//
// 노선별 정적(고정) 정보를 이 배열 하나에서 관리한다.
// 운수사, 차량, 경유 정류장, 배차시간표, 기점/종점, 구간별 평균 소요시간 등이 여기 들어간다.
//
// 실시간 버스 위치나 특정 정류장 도착 예정 정보처럼 계속 바뀌는 값은 여기 두지 않는다.
// 그런 동적 정보는 services/busApi.ts가 API로 가져와서, 화면에서 routeNo로 이 파일의
// 정적 정보와 조합해서 보여준다.
//
// 새 노선을 추가할 때는 배열 어디에 넣어도 상관없다 — 순서를 신경 쓸 필요 없이,
// getSortedRouteInfos() / getSortedRouteNumbers()가 항상 노선 번호 기준으로 정렬해서 돌려준다.

import { BusRouteInfo } from '../types/bus';
import { sortByRouteNumber } from '../utils/sortRoutes';

/**
 * 구조를 보여주기 위해 두 노선(10, 150)은 모든 필드를 예시로 채워뒀다.
 * 실제 데이터로 교체하거나, 이 형태를 참고해서 나머지 노선도 채우면 된다.
 */
export const ROUTE_REGISTRY: BusRouteInfo[] = [
  {
    routeNo: '150',
    operator: { name: '진주시내버스(주)', phone: '055-000-0000' },
    vehicles: [
      { id: 'v150-1', plateNumber: '경남 70 자 1501', vehicleType: '저상' },
      { id: 'v150-2', plateNumber: '경남 70 자 1502', vehicleType: '일반' },
    ],
    routeStops: [
      { stopId: 'stop-jinju-station', order: 0 },
      { stopId: 'stop-city-hall', order: 1 },
      { stopId: 'stop-uniqlo-lotte', order: 2 },
    ],
    dispatchTimes: [{ time: '05:30' }, { time: '06:00' }, { time: '06:30' }],
    origin: '진주역',
    turnaroundPoint: '충무공동 회차지',
    destination: '개양오거리',
    firstDeparture: '05:30',
    lastDeparture: '22:30',
    segmentDurations: [
      { fromStopId: 'stop-jinju-station', toStopId: 'stop-city-hall', averageSeconds: 480 },
      { fromStopId: 'stop-city-hall', toStopId: 'stop-uniqlo-lotte', averageSeconds: 360 },
    ],
  },
  {
    routeNo: '10',
    operator: { name: '진주시내버스(주)', phone: '055-000-0000' },
    vehicles: [{ id: 'v10-1', plateNumber: '경남 70 자 1001', vehicleType: '일반' }],
    routeStops: [
      { stopId: 'stop-jinju-station', order: 0 },
      { stopId: 'stop-city-hall', order: 1 },
    ],
    dispatchTimes: [{ time: '05:40' }, { time: '06:10' }],
    origin: '진주역',
    destination: '상평공단',
    firstDeparture: '05:40',
    lastDeparture: '22:00',
    segmentDurations: [
      { fromStopId: 'stop-jinju-station', toStopId: 'stop-city-hall', averageSeconds: 420 },
    ],
  },

  // 아래는 그리드 표시를 위한 나머지 노선들. 정적 정보는 아직 비어있고,
  // 실제 데이터가 준비되는 대로 위 예시처럼 채우면 된다.
  ...([
    '20', '30', '30-1', '120', '130', '140', '150-1', '150-2', '160', '200',
    '200-1', '250', '251', '252', '280', '290', '300', '300-1', '301', '301-1',
    '360', '380', '470', '550', '730', '진주사천 직행', '진주사천 완행 (정촌)',
  ] as const).map(
    (routeNo): BusRouteInfo => ({
      routeNo,
      operator: { name: '' },
      vehicles: [],
      routeStops: [],
      dispatchTimes: [],
      origin: '',
      destination: '',
      firstDeparture: '',
      lastDeparture: '',
      segmentDurations: [],
    })
  ),
];

/** 노선 번호 기준으로 정렬된 전체 노선 정보 목록. (숫자 노선 먼저, 텍스트 노선은 뒤로) */
export function getSortedRouteInfos(): BusRouteInfo[] {
  return sortByRouteNumber(ROUTE_REGISTRY, (route) => route.routeNo);
}

/** 바텀시트 그리드처럼 노선 번호 문자열만 필요한 곳에서 쓰는 헬퍼. */
export function getSortedRouteNumbers(): string[] {
  return getSortedRouteInfos().map((route) => route.routeNo);
}

/** 노선 번호로 해당 노선의 정적 정보를 찾는다. */
export function getRouteInfo(routeNo: string): BusRouteInfo | undefined {
  return ROUTE_REGISTRY.find((route) => route.routeNo === routeNo);
}