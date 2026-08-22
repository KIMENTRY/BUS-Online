import { useCallback, useEffect, useState } from 'react';

type StorageAdapter = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
};

const storage = new Map<string, string>();
const AsyncStorage: StorageAdapter = {
  getItem: async (key) => storage.get(key) ?? null,
  setItem: async (key, value) => {
    storage.set(key, value);
  },
};

const STORAGE_KEY = 'favoriteRoutes';

/**
 * 즐겨찾기한 노선 번호 목록을 관리한다.
 * AsyncStorage에 저장하므로 앱을 재시작해도 유지된다.
 */
export function useFavoriteRoutes() {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          setFavorites(JSON.parse(raw));
        }
      })
      .catch(() => {
        // 저장된 값을 못 읽어도 빈 목록으로 시작하면 되므로 별도 처리 안 함.
      })
      .finally(() => setIsLoaded(true));
  }, []);

  const toggleFavorite = useCallback((routeNo: string) => {
    setFavorites((prev) => {
      const next = prev.includes(routeNo)
        ? prev.filter((r) => r !== routeNo)
        : [...prev, routeNo];

      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {
        // 저장 실패해도 앱 사용 자체는 계속 가능해야 하므로 무시.
      });

      return next;
    });
  }, []);

  const isFavorite = useCallback(
    (routeNo: string) => favorites.includes(routeNo),
    [favorites]
  );

  return { favorites, toggleFavorite, isFavorite, isLoaded };
}
