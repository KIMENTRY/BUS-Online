// 진주시 버스정보 API가 제공하지 않는, 사람이 직접 입력/관리하는 노선 정보.
//
// 운수사, 차량, 경유 정류장(순서), 배차시간표, 정류장 구간별 평균 소요시간 등이 여기 들어간다.
// data/routeRegistryAuto.ts와 달리 이 파일은 동기화 스크립트가 절대 덮어쓰지 않으므로,
// 안심하고 손으로 채워도 된다.
//
// routeNo가 여기 없는 노선은 data/routeRegistry.ts에서 자동으로 빈 값으로 채워진다.
// (즉, 모든 노선을 여기에 다 적어둘 필요는 없다 - 정보가 있는 노선만 추가하면 된다.)

import { RouteManualInfo } from '../types/bus';

/**
 * 구조를 보여주기 위해 두 노선(10, 150)은 모든 필드를 예시로 채워뒀다.
 * 실제 데이터로 교체하거나, 이 형태를 참고해서 나머지 노선도 채우면 된다.
 *
 * 300, 301, 300-1, 301-1은 순환 노선이라 경로 데이터만으로는 회차지를 정확히
 * 못 찾아서 manualTurnaround로 직접 좌표를 지정해뒀다.
 * 지금 넣은 좌표는 진주혁신도시(충무공동) 일대의 대략적인 근사치다 - 정확하지 않으니
 * 카카오맵/구글맵에서 LH8단지/LH9단지, 중흥센트럴시티를 검색해서 실제 좌표로 꼭 바꿔주세요
 * (지도 앱에서 위치를 길게 누르면 좌표가 뜬다).
 */
export const ROUTE_REGISTRY_MANUAL: RouteManualInfo[] = [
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
    firstDeparture: '05:40',
    lastDeparture: '22:00',
    segmentDurations: [
      { fromStopId: 'stop-jinju-station', toStopId: 'stop-city-hall', averageSeconds: 420 },
    ],
  },
  // --- 아래부터 300번대 순환 노선 회차지 수동 지정 (좌표는 근사치, 꼭 확인 후 교체) ---
  {
    routeNo: '300',
    operator: { name: '' },
    vehicles: [],
    routeStops: [],
    dispatchTimes: [],
    firstDeparture: '',
    lastDeparture: '',
    segmentDurations: [],
    manualTurnaroundName: 'LH8/LH9단지',
    manualTurnaround: { latitude: 35.17043, longitude: 128.14625 },
  },
  {
    routeNo: '301',
    operator: { name: '' },
    vehicles: [],
    routeStops: [],
    dispatchTimes: [],
    firstDeparture: '',
    lastDeparture: '',
    segmentDurations: [],
    manualTurnaroundName: 'LH8/LH9단지',
    manualTurnaround: { latitude: 35.17043, longitude: 128.14625 },
  },
  {
    routeNo: '300-1',
    operator: { name: '' },
    vehicles: [],
    routeStops: [],
    dispatchTimes: [],
    firstDeparture: '',
    lastDeparture: '',
    segmentDurations: [],
    manualTurnaroundName: '중흥센트럴시티',
    manualTurnaround: { latitude: 35.17343, longitude: 128.1442 },
  },
  {
    routeNo: '301-1',
    operator: { name: '' },
    vehicles: [],
    routeStops: [],
    dispatchTimes: [],
    firstDeparture: '',
    lastDeparture: '',
    segmentDurations: [],
    manualTurnaroundName: '중흥센트럴시티',
    manualTurnaround: { latitude: 35.17375, longitude: 128.14419 },
  },
];