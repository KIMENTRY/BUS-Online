import { RouteLabelMarker } from '../types/bus';

// 이 정도 소수점 자리까지 같으면 "같은 지점"으로 취급한다 (대략 11m 이내).
const GROUP_PRECISION = 4;
// 겹치는 라벨들을 벌릴 때 쓰는 간격 (도 단위, 대략 60~70m).
const OFFSET_DEGREES = 0.0006;

function coordKey(latitude: number, longitude: number): string {
  return `${latitude.toFixed(GROUP_PRECISION)},${longitude.toFixed(GROUP_PRECISION)}`;
}

/**
 * 여러 노선이 같은(또는 매우 가까운) 정류장/기점/회차지를 공유하면 라벨이 겹쳐 보인다.
 * 같은 지점으로 묶이는 라벨들을 찾아서, 작은 원을 그리듯 살짝씩 좌표를 벌려
 * 겹치지 않고 나란히 보이게 만든다. 하나뿐인 지점은 그대로 둔다.
 */
export function spreadOverlappingLabels(labels: RouteLabelMarker[]): RouteLabelMarker[] {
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
        latitude: label.latitude + OFFSET_DEGREES * Math.sin(angle),
        longitude: label.longitude + OFFSET_DEGREES * Math.cos(angle),
      });
    });
  }

  return result;
}