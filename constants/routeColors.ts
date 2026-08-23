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
  { up: '#DC2626', down: '#e9830e' }, // 제 1노선
  { up: '#90f50b', down: '#29ffbf' }, // 제 2노선
  { up: '#3d7aff', down: '#7918e9' }, // 제 3노선
];

export function getRouteColorPair(selectionIndex: number): RouteColorPair {
  return ROUTE_COLOR_PALETTE[selectionIndex % ROUTE_COLOR_PALETTE.length];
}