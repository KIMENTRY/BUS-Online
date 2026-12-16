import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { buildRouteStopMarkers, mergeNearbyBusStops, type BusStopMarker } from './busStopMarkers';

const baseStops: BusStopMarker[] = [
  { id: 'up-1', name: '10-stop-4', routeNo: '10', latitude: 35.18, longitude: 128.10 },
  { id: 'down-1', name: '10-stop-4', routeNo: '10', latitude: 35.18002, longitude: 128.10003 },
  { id: 'other', name: '10-stop-8', routeNo: '10', latitude: 35.19, longitude: 128.11 },
];

describe('mergeNearbyBusStops', () => {
  it('50m 이내의 같은 이름 정류장은 중간 좌표로 합친다', () => {
    const merged = mergeNearbyBusStops(baseStops, 50);

    assert.equal(merged.length, 2);
    assert.equal(merged[0]?.name, '10-stop-4');
    assert.ok(Math.abs(merged[0].latitude - 35.18001) < 0.00001);
    assert.ok(Math.abs(merged[0].longitude - 128.100015) < 0.00001);
  });
});

it('기점/종점 이름을 가진 경로 정류장 마커를 만든다', () => {
  const markers = buildRouteStopMarkers(
    [
      {
        id: 'route-10-dir1',
        routeNo: '10',
        coordinates: [
          { latitude: 35.18, longitude: 128.10 },
          { latitude: 35.1901, longitude: 128.11 },
        ],
      },
    ],
    { '10': { origin: '반성터미널', destination: '진주역' } }
  );

  assert.equal(markers.length, 2);
  assert.equal(markers[0]?.name, '반성터미널');
  assert.equal(markers[1]?.name, '진주역');
});
