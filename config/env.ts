export const appEnv = {
  jinjuBusServiceKey: process.env.EXPO_PUBLIC_JINJU_BUS_SERVICE_KEY ?? '',
  kakaoRestApiKey: process.env.EXPO_PUBLIC_KAKAO_REST_API_KEY ?? '',
} as const;
