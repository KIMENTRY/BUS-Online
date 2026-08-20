// 진주시 버스정보 API(getRouteList)에서 전체 노선 목록을 가져와
// data/routeRegistryAuto.ts 파일을 통째로 새로 써주는 동기화 스크립트.
//
// 이 스크립트는 앱 번들에 포함되지 않는다. 개발자가 터미널에서 수동으로 실행한다.
//
// 실행 방법:
//   npm run sync:routes
//
// 실행 전 준비물:
//   1. 프로젝트 루트에 .env 파일을 만들고 아래처럼 서비스키를 넣어둔다.
//      EXPO_PUBLIC_JINJU_BUS_SERVICE_KEY=여기에_발급받은_서비스키
//   2. services/jinjuBusApi/client.ts의 BASE_URL을 실제 요청 주소로 채워둔다.
//
// data/routeRegistryManual.ts(운수사/차량/정류장/배차시간표 등)는 이 스크립트가
// 절대 건드리지 않는다 - routeRegistryAuto.ts만 덮어쓴다.

import 'dotenv/config';
import fs from 'fs';
import path from 'path';

import { fetchAndGroupRouteList } from '../services/jinjuBusApi/fetchRouteList';
import { RouteAutoInfo } from '../types/bus';

function escapeString(value: string | undefined): string {
  if (value === undefined) return 'undefined';
  return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

function serializeEntry(route: RouteAutoInfo): string {
  return [
    '  {',
    `    routeNo: ${escapeString(route.routeNo)},`,
    `    suptNo: ${escapeString(route.suptNo)},`,
    `    routeType: ${escapeString(route.routeType)},`,
    `    remark: ${escapeString(route.remark)},`,
    `    origin: ${escapeString(route.origin)},`,
    `    turnaroundPoint: ${escapeString(route.turnaroundPoint)},`,
    `    destination: ${escapeString(route.destination)},`,
    '  },',
  ].join('\n');
}

function buildFileContent(routes: RouteAutoInfo[]): string {
  const header = `// 진주시 버스정보 API(getRouteList)로 자동 생성/갱신되는 파일.
//
// scripts/syncRouteList.ts를 실행하면 이 파일 전체가 새로 덮어써진다.
// 그러니 이 파일은 절대 손으로 고치지 않는다 - 손으로 관리할 정보(운수사, 차량,
// 정류장, 배차시간표 등)는 data/routeRegistryManual.ts에 넣는다.
//
// 마지막 동기화: ${new Date().toISOString()} (${routes.length}개 노선)

import { RouteAutoInfo } from '../types/bus';

export const ROUTE_REGISTRY_AUTO: RouteAutoInfo[] = [
`;

  const body = routes.map(serializeEntry).join('\n');

  return `${header}${body}\n];\n`;
}

async function main() {
  console.log('진주시 버스정보 API에서 노선 목록을 가져오는 중...');

  const routes = await fetchAndGroupRouteList();
  console.log(`${routes.length}개 노선을 가져왔습니다.`);

  const outputPath = path.resolve(process.cwd(), 'data/routeRegistryAuto.ts');
  fs.writeFileSync(outputPath, buildFileContent(routes), 'utf-8');

  console.log(`data/routeRegistryAuto.ts 파일을 갱신했습니다. (${outputPath})`);
}

main().catch((error) => {
  console.error('동기화 실패:', error);
  process.exit(1);
});
