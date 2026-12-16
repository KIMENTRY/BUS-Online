export type RouteDirectionSeed = {
  routeNo: string;
  origin: string;
  destination: string;
};

function normalizeText(value: string): string {
  return value.replace(/\s+/g, '').toLowerCase();
}

function scoreMatch(query: string, target: string): number {
  const normalizedQuery = normalizeText(query);
  const normalizedTarget = normalizeText(target);

  if (!normalizedQuery || !normalizedTarget) return 0;
  if (normalizedTarget === normalizedQuery) return 100;
  if (normalizedTarget.includes(normalizedQuery)) return 100;
  if (normalizedQuery.includes(normalizedTarget)) return 90;

  const queryChars = [...new Set(normalizedQuery)];
  const targetChars = new Set(normalizedTarget);
  const overlap = queryChars.filter((char) => targetChars.has(char)).length;

  if (normalizedQuery.length <= 2 && overlap === queryChars.length) return 20;
  if (normalizedQuery.length > 2 && overlap >= Math.ceil(normalizedQuery.length * 0.6) && queryChars.length <= 6) {
    return 15;
  }

  return 0;
}

export function findDirectionSuggestions(
  fromText: string,
  toText: string,
  routes: RouteDirectionSeed[]
): RouteDirectionSeed[] {
  const fromQuery = fromText.trim();
  const toQuery = toText.trim();

  if (!fromQuery && !toQuery) return [];

  return routes
    .map((route) => {
      const originScore = fromQuery ? scoreMatch(fromQuery, route.origin) : 0;
      const destinationScore = toQuery ? scoreMatch(toQuery, route.destination) : 0;
      const reverseOriginScore = toQuery ? scoreMatch(toQuery, route.origin) : 0;
      const reverseDestinationScore = fromQuery ? scoreMatch(fromQuery, route.destination) : 0;
      const combinedScore = fromQuery && toQuery ? scoreMatch(`${fromQuery}${toQuery}`, `${route.origin}${route.destination}`) : 0;

      const score =
        originScore * 6 +
        destinationScore * 6 +
        reverseOriginScore * 2 +
        reverseDestinationScore * 2 +
        combinedScore * 2;

      return { route, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ route }) => route);
}
