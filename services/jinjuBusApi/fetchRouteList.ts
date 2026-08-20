import { requestJinjuBusApi } from './client';
import { JinjuRouteListResponse, JinjuRouteListItem } from './types';
import { RouteAutoInfo } from '../../types/bus';

/** getRouteList를 호출해서 원본 응답을 그대로 돌려준다. */
export async function fetchRouteListRaw(): Promise<JinjuRouteListItem[]> {
  const response = await requestJinjuBusApi<JinjuRouteListResponse>('getRouteList');
  return response.routeAll;
}

/**
 * routeNo가 같은 여러 suptNo(지원 노선) 항목 중, 대표로 쓸 하나를 고른다.
 * suptNo가 "0"인 걸 우선하고, 없으면 배열에서 처음 나온 걸 쓴다.
 */
export function pickPrimaryVariant(items: JinjuRouteListItem[]): JinjuRouteListItem {
  const zero = items.find((item) => item.suptNo === '0');
  return zero ?? items[0];
}

/**
 * getRouteList 원본 응답을, 노선 번호(routeNo) 기준으로 하나씩만 남도록 그룹핑해서
 * RouteAutoInfo 배열로 변환한다. (data/routeRegistryAuto.ts가 최종적으로 이 형태를 담는다.)
 */
export function groupRouteListIntoAutoInfos(items: JinjuRouteListItem[]): RouteAutoInfo[] {
  const byRouteNo = new Map<string, JinjuRouteListItem[]>();

  for (const item of items) {
    const list = byRouteNo.get(item.routeNo) ?? [];
    list.push(item);
    byRouteNo.set(item.routeNo, list);
  }

  return Array.from(byRouteNo.entries()).map(([routeNo, variants]) => {
    const primary = pickPrimaryVariant(variants);

    return {
      routeNo,
      suptNo: primary.suptNo,
      routeType: primary.routeType,
      remark: primary.rmrk || undefined,
      origin: primary.stptNm,
      turnaroundPoint: primary.turplNm ?? undefined,
      destination: primary.edpntNm,
    };
  });
}

/** getRouteList를 호출하고, 바로 그룹핑된 RouteAutoInfo 배열로 반환한다. */
export async function fetchAndGroupRouteList(): Promise<RouteAutoInfo[]> {
  const raw = await fetchRouteListRaw();
  return groupRouteListIntoAutoInfos(raw);
}
