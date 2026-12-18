import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { findDirectionSuggestions, type RouteDirectionSeed } from './findDirections';

const SAMPLE_ROUTES: RouteDirectionSeed[] = [
  { routeNo: '10', origin: '반성터미널', destination: '진주역' },
  { routeNo: '150', origin: '진주역', destination: '롯데백화점' },
  { routeNo: '300', origin: '중흥센트럴시티', destination: 'LH9단지' },
];

describe('findDirectionSuggestions', () => {
  it('출발지와 도착지를 조합해 가장 적합한 노선을 우선 추천한다', () => {
    const results = findDirectionSuggestions('반성', '진주역', SAMPLE_ROUTES);

    assert.equal(results[0]?.routeNo, '10');
    assert.equal(results[0]?.origin, '반성터미널');
    assert.equal(results[0]?.destination, '진주역');
  });

  it('출발지 또는 도착지 하나만 입력해도 후보를 찾는다', () => {
    const results = findDirectionSuggestions('중흥', '', SAMPLE_ROUTES);

    assert.ok(results.length > 0);
    assert.equal(results[0]?.routeNo, '300');
  });

  it('정확히 매칭되는 후보가 없으면 빈 배열을 반환한다', () => {
    const results = findDirectionSuggestions('없는정류장', '없는목적지', SAMPLE_ROUTES);

    assert.deepEqual(results, []);
  });
});
