// 진주시 버스정보 API에 실제로 요청을 보내는 가장 아래 계층.
// serviceKey, base URL은 아직 정확한 값을 못 받아서 자리만 잡아뒀다.
//
// 사용법: .env 파일에 EXPO_PUBLIC_JINJU_BUS_SERVICE_KEY를 넣고 앱을 재시작하면 된다.
// (서비스키를 코드에 직접 박아넣지 않기 위함 - 실수로 커밋되는 것 방지)

// 진주시 버스정보 API의 base URL.
const BASE_URL = 'https://apis.data.go.kr/5310000/jinjubus';

const SERVICE_KEY = process.env.EXPO_PUBLIC_JINJU_BUS_SERVICE_KEY ?? '';

/**
 * 진주시 버스정보 API의 한 엔드포인트(operation)를 호출한다.
 * @param operation 예: "getRouteList", "getRouteDetail"
 * @param params serviceKey를 제외한 나머지 요청 파라미터
 */
export async function requestJinjuBusApi<T>(
  operation: string,
  params: Record<string, string | number | undefined> = {}
): Promise<T> {
  if (!SERVICE_KEY) {
    throw new Error(
      'EXPO_PUBLIC_JINJU_BUS_SERVICE_KEY가 설정되지 않았습니다. .env 파일을 확인하세요.'
    );
  }

  const query = new URLSearchParams({ serviceKey: SERVICE_KEY, _type: 'json' });
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) {
      query.set(key, String(value));
    }
  });

  const url = `${BASE_URL}/${operation}?${query.toString()}`;

  const response = await fetch(url);
  const rawText = await response.text();

  if (!response.ok) {
    // data.go.kr은 403/401 같은 에러 상태에서도 원인을 담은 본문(JSON 또는 XML)을 같이 보내는
    // 경우가 많다. 상태 코드만 던지면 원인을 못 찾으니 본문을 최대한 같이 보여준다.
    throw new Error(
      `진주시 버스 API 요청 실패: ${operation} (status ${response.status})\n응답 본문: ${rawText.slice(0, 500)}`
    );
  }

  let data: any;
  try {
    data = JSON.parse(rawText);
  } catch {
    throw new Error(
      `진주시 버스 API 응답을 JSON으로 해석할 수 없습니다: ${operation}\n응답 본문: ${rawText.slice(0, 500)}`
    );
  }

  if (data.resultCode !== '200') {
    throw new Error(`진주시 버스 API 오류: ${operation} - ${data.resultMsg ?? '알 수 없는 오류'}`);
  }

  return data as T;
}