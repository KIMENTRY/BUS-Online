// 노선 번호를 사람이 기대하는 순서로 정렬하기 위한 유틸.
//
// 규칙:
// 1) 숫자로 시작하는 노선("10", "150", "150-1")이 텍스트 노선("진주사천 직행")보다 항상 먼저 온다.
// 2) 숫자 노선끼리는 본번호 → 가지번호("-1", "-2") 순으로 오름차순.
// 3) 텍스트 노선끼리는 가나다순(한글 로케일 기준).

type ParsedRouteNo = {
  isNumeric: boolean;
  main: number;
  sub: number;
  raw: string;
};

function parseRouteNo(routeNo: string): ParsedRouteNo {
  const match = routeNo.match(/^(\d+)(?:-(\d+))?/);

  if (!match) {
    return { isNumeric: false, main: 0, sub: 0, raw: routeNo };
  }

  return {
    isNumeric: true,
    main: parseInt(match[1], 10),
    sub: match[2] ? parseInt(match[2], 10) : 0,
    raw: routeNo,
  };
}

/** 두 노선 번호를 비교한다. Array.prototype.sort에 바로 넘길 수 있다. */
export function compareRouteNumbers(a: string, b: string): number {
  const pa = parseRouteNo(a);
  const pb = parseRouteNo(b);

  if (pa.isNumeric && !pb.isNumeric) return -1;
  if (!pa.isNumeric && pb.isNumeric) return 1;

  if (pa.isNumeric && pb.isNumeric) {
    if (pa.main !== pb.main) return pa.main - pb.main;
    return pa.sub - pb.sub;
  }

  return pa.raw.localeCompare(pb.raw, 'ko');
}

/**
 * 임의의 배열을 노선 번호 기준으로 정렬한다.
 * getRouteNo로 각 항목에서 노선 번호 문자열을 뽑아내는 방법을 알려주면,
 * 문자열 배열이든 BusRouteInfo 배열이든 그대로 재사용할 수 있다.
 */
export function sortByRouteNumber<T>(items: T[], getRouteNo: (item: T) => string): T[] {
  return [...items].sort((a, b) => compareRouteNumbers(getRouteNo(a), getRouteNo(b)));
}