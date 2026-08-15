import React, { useCallback, useRef, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import BottomSheet from '@gorhom/bottom-sheet';

import AppMapView, { AppMapViewHandle } from './components/MapView';
import TopBar from './components/TopBar';
import MapFloatingControls from './components/MapFloatingControls';
import BottomTabBar, { TabKey } from './components/BottomTabBar';
import RouteSelectSheet from './components/RouteSelectSheet';
import { useCurrentLocation } from './hooks/useCurrentLocation';
import { getSortedRouteNumbers } from './data/routeRegistry';

// 노선 관리 파일에서 정렬된 노선 번호 목록을 한 번만 계산해서 재사용한다.
const SORTED_ROUTE_NUMBERS = getSortedRouteNumbers();

// 화면 UI(App)와 지도 UI(components/MapView)를 분리했다.
// App은 상단/하단 인터페이스, 바텀시트, 탭 상태를 다루고,
// 실제 지도 렌더링은 AppMapView가 전담한다.
//
// 노선 선택은 지금은 단일 선택으로 동작하지만(같은 항목을 다시 누르면 해제),
// 상태를 string[]로 두어 나중에 다중 선택으로 바꿀 때 로직만 교체하면 되도록 해뒀다.

function AppContent() {
  const mapRef = useRef<AppMapViewHandle>(null);
  const sheetRef = useRef<BottomSheet>(null);

  const [showsUserLocation, setShowsUserLocation] = useState(false);
  const [heading, setHeading] = useState(0);
  const [activeTab, setActiveTab] = useState<TabKey | null>(null);
  const [selectedRealtimeRoutes, setSelectedRealtimeRoutes] = useState<string[]>([]);
  const [selectedPathRoutes, setSelectedPathRoutes] = useState<string[]>([]);

  const { getCurrentLocation, errorMessage } = useCurrentLocation();

  const handlePressLocate = async () => {
    const location = await getCurrentLocation();

    if (!location) {
      Alert.alert(
        '위치를 사용할 수 없습니다',
        errorMessage ?? '위치 권한을 확인해주세요.'
      );
      return;
    }

    setShowsUserLocation(true);
    mapRef.current?.animateToRegion({
      latitude: location.latitude,
      longitude: location.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
  };

  const handlePressCompass = () => {
    mapRef.current?.resetNorth();
  };

  const handleSelectTab = (tab: TabKey) => {
    if (tab === 'directions') {
      Alert.alert('준비 중인 기능입니다', '길찾기는 다음 단계에서 추가될 예정입니다.');
      return;
    }

    if (activeTab === tab) {
      sheetRef.current?.close();
      return;
    }

    setActiveTab(tab);
    // snapPoints: ['20%', '32%', '45%', '58%', '70%', '82%', '92%'] 중 index 2 = '45%'로 기본 오픈
    sheetRef.current?.snapToIndex(2);
  };

  const handleSheetChangeIndex = useCallback((index: number) => {
    if (index === -1) {
      setActiveTab(null);
    }
  }, []);

  // 현재는 단일 선택: 같은 항목을 누르면 해제, 다른 항목을 누르면 교체.
  // 다중 선택으로 바꾸려면 이 두 함수만 배열에 추가/제거하는 로직으로 바꾸면 된다.
  const handleToggleRealtimeRoute = (routeNo: string) => {
    setSelectedRealtimeRoutes((prev) => (prev.includes(routeNo) ? [] : [routeNo]));
  };

  const handleTogglePathRoute = (routeNo: string) => {
    setSelectedPathRoutes((prev) => (prev.includes(routeNo) ? [] : [routeNo]));
  };

  const handlePressRefresh = () => {
    // TODO: 실시간 버스 위치 API 재조회 (다음 단계에서 연결)
  };

  const isRealtimeTab = activeTab === 'realtime';

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <AppMapView
        ref={mapRef}
        showsUserLocation={showsUserLocation}
        onHeadingChange={setHeading}
      />

      <TopBar activeTab={activeTab} onPressRefresh={handlePressRefresh} />

      {/* 나침반/현재 위치 아이콘은 탭이 열려있지 않은 기본 화면에서만 보여준다. */}
      {activeTab === null && (
        <MapFloatingControls
          heading={heading}
          onPressCompass={handlePressCompass}
          onPressLocate={handlePressLocate}
        />
      )}

      <BottomTabBar activeTab={activeTab} onSelectTab={handleSelectTab} />

      <RouteSelectSheet
        ref={sheetRef}
        routes={SORTED_ROUTE_NUMBERS}
        selectedRoutes={isRealtimeTab ? selectedRealtimeRoutes : selectedPathRoutes}
        onToggleRoute={isRealtimeTab ? handleToggleRealtimeRoute : handleTogglePathRoute}
        onChangeIndex={handleSheetChangeIndex}
      />
    </View>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    'NanumSquareRound-ExtraBold': require('./constants/fonts/NanumSquareRoundEB.ttf'),
  });

  if (!fontsLoaded) {
    // 폰트 로드 전에는 빈 화면만 잠깐 보여준다 (스플래시 화면이 대신 떠 있는 상태).
    return null;
  }

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaProvider>
        <AppContent />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
