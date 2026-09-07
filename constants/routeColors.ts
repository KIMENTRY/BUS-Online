// 노선 경로 비교 기능에서 쓰는 색상 팔레트.
// 최대 3개 노선을 동시에 비교할 수 있고, 각 노선은 상행/하행 색상 쌍을 가진다.
// 선택 순서(0,1,2번째)에 따라 팔레트에서 하나씩 배정된다.

export type RouteColorPair = {
  /** 상행(drct "1") 색상 */
  up: string;
  /** 하행(drct "2") 색상 */
  down: string;
};

export const MAX_COMPARED_ROUTES = 3;

export const ROUTE_COLOR_PALETTE: RouteColorPair[] = [
  { up: '#DC2626', down: '#00ffdd' },
  { up: '#ff7b00', down: '#002fff' },
  { up: '#ffe600', down: '#5900ff' },
];

export function getRouteColorPair(selectionIndex: number): RouteColorPair {
  return ROUTE_COLOR_PALETTE[selectionIndex % ROUTE_COLOR_PALETTE.length];
}

/**
 * '실시간 위치 조회' 전용 색상 쌍. '노선 경로 조회'의 ROUTE_COLOR_PALETTE와
 * 겹치지 않는 별도 색상을 써서, 두 기능을 동시에 쓸 때 어떤 선이 어느 기능 것인지
 * 구분할 수 있게 한다.
 */
export const REALTIME_ROUTE_COLORS: RouteColorPair = { up: '#dab1b1', down: '#6b3a3a' };