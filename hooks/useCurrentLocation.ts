import * as Location from 'expo-location';
import { useCallback, useState } from 'react';

export type Coordinate = {
  latitude: number;
  longitude: number;
};

/**
 * '현재 위치' 버튼을 눌렀을 때만 위치 권한을 요청하고 좌표를 가져오는 훅.
 * 앱 실행 시 자동으로 권한을 요청하지 않는다.
 */
export function useCurrentLocation() {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const getCurrentLocation = useCallback(async (): Promise<Coordinate | null> => {
    setErrorMessage(null);
    setIsLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        setErrorMessage('위치 권한이 없어 현재 위치를 사용할 수 없습니다.');
        return null;
      }

      // 캐시된 마지막 위치가 있으면 그걸 먼저 즉시 반환해서 체감 속도를 높인다.
      // (GPS 새로 잡는 getCurrentPositionAsync는 수 초씩 걸릴 수 있음)
      const lastKnown = await Location.getLastKnownPositionAsync({
        maxAge: 60000, // 1분 이내 캐시면 신선하다고 보고 그대로 사용
      });

      if (lastKnown) {
        return {
          latitude: lastKnown.coords.latitude,
          longitude: lastKnown.coords.longitude,
        };
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      return {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
    } catch (error) {
      setErrorMessage('현재 위치를 가져오는 중 문제가 발생했습니다.');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { getCurrentLocation, isLoading, errorMessage };
}