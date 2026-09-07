import { BusRouteCoordinate } from '../types/bus';

// 위경도 차이의 제곱합(유클리드 근사). 진주시처럼 좁은 범위에서는 이 정도로 충분하고,
// 정밀한 대권거리 계산보다 훨씬 가볍다 (매 폴링마다 버스 하나당 수백 개 좌표와 비교하므로).
function squaredDistance(a: BusRouteCoordinate, b: BusRouteCoordinate): number {
  const dLat = a.latitude - b.latitude;
  const dLng = a.longitude - b.longitude;
  return dLat * dLat + dLng * dLng;
}

function minDistanceToPath(point: BusRouteCoordinate, path: BusRouteCoordinate[]): number {
  let min = Infinity;
  for (const coordinate of path) {
    const d = squaredDistance(point, coordinate);
    if (d < min) min = d;
  }
  return min;
}

/**
 * 버스 위치가 상행 경로와 하행 경로 중 어느 쪽에 더 가까운지 판별한다.
 * 실시간 위치 API가 상행/하행 코드를 직접 안 줘서, 노선 경로(getRoutePath) 좌표와
 * 최근접 거리를 비교하는 방식으로 추정한다.
 */
export function classifyBusDirection(
  bus: BusRouteCoordinate,
  upPath: BusRouteCoordinate[],
  downPath: BusRouteCoordinate[]
): 'up' | 'down' {
  if (upPath.length === 0) return 'down';
  if (downPath.length === 0) return 'up';

  const distUp = minDistanceToPath(bus, upPath);
  const distDown = minDistanceToPath(bus, downPath);

  return distUp <= distDown ? 'up' : 'down';
}