import React, { useCallback, useEffect, useRef, useState } from 'react';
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
import RouteSelectSheet, { ROUTE_SHEET_SNAP_POINTS } from './components/RouteSelectSheet';
import RealtimeRefreshButton from './components/RealtimeRefreshButton';
import { useCurrentLocation } from './hooks/useCurrentLocation';
import { useFavoriteRoutes } from './hooks/useFavoriteRoutes';
import { getSortedRouteNumbers } from './data/routeRegistry';
import { fetchBuses, fetchBusRoutes } from './services/busApi';
import { BusMarker, BusRoute } from './types/bus';

// 노선 관리 파일에서 정렬된 노선 번호 목록을 한 번만 계산해서 재사용한다.
const SORTED_ROUTE_NUMBERS = getSortedRouteNumbers();

// 실시간 위치 자동 갱신 주기 (5~10초 범위 중간값).
const REALTIME_POLL_INTERVAL_MS = 7000;

// 화면 UI(App)와 지도 UI(components/MapView)를 분리했다.
// App은 상단/하단 인터페이스, 바텀시트, 탭 상태를 다루고,
// 실제 지도 렌더링은 AppMapView가 전담한다.
//
// 노선 선택은 지금은 단일 선택으로 동작하지만(같은 항목을 다시 누르면 해제),
// 상태를 string[]로 두어 나중에 다중 선택으로 바꿀 때 로직만 교체하면 되도록 해뒀다.
//
// 노선을 선택하면 바텀시트를 닫고, 곧바로 해당 탭에 맞는 데이터(실시간 위치/노선 경로)를
// API로 가져와서 지도에 반영한다.

function AppContent() {
  const mapRef = useRef<AppMapViewHandle>(null);
  const sheetRef = useRef<BottomSheet>(null);

  const [showsUserLocation, setShowsUserLocation] = useState(false);
  const [heading, setHeading] = useState(0);
  const [activeTab, setActiveTab] = useState<TabKey | null>(null);
  const [sheetIndex, setSheetIndex] = useState(-1);
  const [selectedRealtimeRoutes, setSelectedRealtimeRoutes] = useState<string[]>([]);
  const [selectedPathRoutes, setSelectedPathRoutes] = useState<string[]>([]);
  const [realtimeBuses, setRealtimeBuses] = useState<BusMarker[]>([]);
  const [routePolylines, setRoutePolylines] = useState<BusRoute[]>([]);

  const { getCurrentLocation, errorMessage } = useCurrentLocation();
  const { favorites, toggleFavorite } = useFavoriteRoutes();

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
    // snapPoints 중 '45%' 위치로 기본 오픈. snapPoints를 직접 커스텀하셨다면
    // 이 인덱스가 원하는 위치와 다를 수 있으니 필요하면 숫자만 조정하세요.
    sheetRef.current?.snapToIndex(2);
  };

  const handleSheetChangeIndex = useCallback((index: number) => {
    setSheetIndex(index);
    if (index === -1) {
      setActiveTab(null);
    }
  }, []);

  // 노선을 선택했을 때 시트를 어떻게 할지 정한다.
  // 지금 시트 크기가 40%보다 크면 40%로 줄이고, 40% 이하면 그대로 둔다 (완전히 닫지 않는다).
  const collapseSheetAfterSelection = useCallback(() => {
    const currentPercent =
      sheetIndex >= 0 ? parseFloat(ROUTE_SHEET_SNAP_POINTS[sheetIndex] ?? '0') : 0;

    if (currentPercent > 40) {
      const fortyIndex = ROUTE_SHEET_SNAP_POINTS.findIndex((sp) => parseFloat(sp) === 40);
      if (fortyIndex >= 0) {
        sheetRef.current?.snapToIndex(fortyIndex);
      }
    }
  }, [sheetIndex]);

  // 노선을 누르면: 선택 상태 갱신 → 시트 닫기 → 해당 탭에 맞는 데이터 API로 조회 → 지도에 반영.
  // 같은 노선을 다시 누르면 선택 해제되고 지도에서도 사라진다.
  const handleToggleRealtimeRoute = async (routeNo: string) => {
    const isDeselecting = selectedRealtimeRoutes.includes(routeNo);
    const next = isDeselecting ? [] : [routeNo];
    setSelectedRealtimeRoutes(next);

    if (isDeselecting) {
      setRealtimeBuses([]);
      return;
    }

    collapseSheetAfterSelection();
    const buses = await fetchBuses(routeNo);
    setRealtimeBuses(buses);
  };

  const handleTogglePathRoute = async (routeNo: string) => {
    const isDeselecting = selectedPathRoutes.includes(routeNo);
    const next = isDeselecting ? [] : [routeNo];
    setSelectedPathRoutes(next);

    if (isDeselecting) {
      setRoutePolylines([]);
      return;
    }

    collapseSheetAfterSelection();
    const routes = await fetchBusRoutes(routeNo);
    setRoutePolylines(routes);
  };

  const handlePressRefresh = async () => {
    if (selectedRealtimeRoutes.length === 0) return;
    const buses = await fetchBuses(selectedRealtimeRoutes[0]);
    setRealtimeBuses(buses);
  };

  // 실시간 위치 자동 갱신: 노선이 선택되어 있는 동안 일정 주기로 다시 조회한다.
  // 선택 해제되면(빈 배열) 자동으로 폴링이 멈춘다.
  useEffect(() => {
    if (selectedRealtimeRoutes.length === 0) return;

    const routeNo = selectedRealtimeRoutes[0];
    const intervalId = setInterval(async () => {
      const buses = await fetchBuses(routeNo);
      setRealtimeBuses(buses);
    }, REALTIME_POLL_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, [selectedRealtimeRoutes]);

  const isRealtimeTab = activeTab === 'realtime';

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <AppMapView
        ref={mapRef}
        showsUserLocation={showsUserLocation}
        onHeadingChange={setHeading}
        buses={realtimeBuses}
        routes={routePolylines}
      />

      <TopBar activeTab={activeTab} onPressRefresh={handlePressRefresh} />

      {/* 실시간 버스 위치 기능이 켜져있으면(노선 선택됨) 검색창 아래 우측에 원형 새로고침 버튼을 보여준다. */}
      {selectedRealtimeRoutes.length > 0 && (
        <RealtimeRefreshButton onPress={handlePressRefresh} />
      )}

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
        favorites={favorites}
        onToggleFavorite={toggleFavorite}
      />
    </View>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    'NanumSquareRound-ExtraBold': require('./assets/fonts/NanumSquareRoundEB.ttf'),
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
