import { RouteLabelMarker } from '../types/bus';

// 이 정도 소수점 자리까지 같으면 "같은 지점"으로 취급한다 (대략 11m 이내).
const GROUP_PRECISION = 4;
// latitudeDelta(줌 레벨) 대비 얼마나 벌릴지 비율. 기본 줌(0.15) 기준 0.0006도 정도로 튜닝됨.
const OFFSET_RATIO = 0.004;

function coordKey(latitude: number, longitude: number): string {
  return `${latitude.toFixed(GROUP_PRECISION)},${longitude.toFixed(GROUP_PRECISION)}`;
}

/**
 * 여러 노선이 같은(또는 매우 가까운) 정류장/기점/회차지를 공유하면 라벨이 겹쳐 보인다.
 * 같은 지점으로 묶이는 라벨들을 찾아서, 작은 원을 그리듯 살짝씩 좌표를 벌려
 * 겹치지 않고 나란히 보이게 만든다. 하나뿐인 지점은 그대로 둔다.
 *
 * @param labels 펼칠 라벨 목록
 * @param latitudeDelta 현재 지도의 줌 레벨(작을수록 확대). 값이 클수록(축소할수록)
 *   화면상 같은 간격을 유지하기 위해 좌표상 간격도 비례해서 커진다 - 그래서 줌 레벨과
 *   무관하게 항상 겹치지 않고 적당히 떨어져 보인다.
 */
export function spreadOverlappingLabels(
  labels: RouteLabelMarker[],
  latitudeDelta: number = 0.15
): RouteLabelMarker[] {
  const offsetDegrees = latitudeDelta * OFFSET_RATIO;

  const groups = new Map<string, RouteLabelMarker[]>();

  for (const label of labels) {
    const key = coordKey(label.latitude, label.longitude);
    const group = groups.get(key) ?? [];
    group.push(label);
    groups.set(key, group);
  }

  const result: RouteLabelMarker[] = [];

  for (const group of groups.values()) {
    if (group.length === 1) {
      result.push(group[0]);
      continue;
    }

    group.forEach((label, index) => {
      const angle = (2 * Math.PI * index) / group.length;
      result.push({
        ...label,
        latitude: label.latitude + offsetDegrees * Math.sin(angle),
        longitude: label.longitude + offsetDegrees * Math.cos(angle),
      });
    });
  }

  return result;
}