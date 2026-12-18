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
import SelectedRouteChips from './components/SelectedRouteChips';
import { useCurrentLocation } from './hooks/useCurrentLocation';
import { useFavoriteRoutes } from './hooks/useFavoriteRoutes';
import { getSortedRouteInfos, getSortedRouteNumbers, getRouteInfo } from './data/routeRegistry';
import { fetchBuses, fetchBusRoutes } from './services/busApi';
import { BusMarker, BusRoute, BusStopMarker, RouteLabelMarker } from './types/bus';
import { MAX_COMPARED_ROUTES, getRouteColorPair, REALTIME_ROUTE_COLORS } from './constants/routeColors';
import { spreadOverlappingLabels } from './utils/spreadMapLabels';
import { classifyBusDirection } from './utils/classifyBusDirection';
import { findDirectionSuggestions, RouteDirectionSeed } from './utils/findDirections';
import { buildRouteStopMarkers } from './utils/busStopMarkers';
import { searchNearbyBusStops, searchPlaces } from './services/placeSearch';
import { MapRegion, PlaceSuggestion } from './types/place';

// 노선 관리 파일에서 정렬된 노선 번호 목록을 한 번만 계산해서 재사용한다.
const SORTED_ROUTE_NUMBERS = getSortedRouteNumbers();
const ROUTE_DIRECTION_SEEDS: RouteDirectionSeed[] = getSortedRouteInfos().map((route) => ({
  routeNo: route.routeNo,
  origin: route.origin,
  destination: route.destination,
}));

// 실시간 위치 자동 갱신 주기 (5~10초 범위 중간값).
const REALTIME_POLL_INTERVAL_MS = 5000;

function addRealtimeDisplayInfo(routeNo: string, buses: BusMarker[]): BusMarker[] {
  const routeInfo = getRouteInfo(routeNo);

  return buses.map((bus) => {
    const turnaround = routeInfo?.turnaroundPoint || routeInfo?.manualTurnaroundName;
    const destination = bus.direction === 'down'
      ? routeInfo?.destination
      : turnaround || routeInfo?.destination;

    return { ...bus, destination };
  });
}

// 화면 UI(App)와 지도 UI(components/MapView)를 분리했다.
// App은 상단/하단 인터페이스, 바텀시트, 탭 상태를 다루고,
// 실제 지도 렌더링은 AppMapView가 전담한다.
//
// 노선 선택은 탭마다 다르게 동작한다.
// - 실시간 위치 조회: 단일 선택 (같은 항목을 다시 누르면 해제)
// - 노선 경로 조회: 다중 선택, 최대 3개까지 (MAX_COMPARED_ROUTES). 선택 순서대로
//   색상이 배정되고, 상행/하행이 서로 다른 색으로 지도에 그려진다.
//
// 노선을 선택하면 바텀시트를 닫거나 40%로 줄이고, 곧바로 해당 탭에 맞는 데이터
// (실시간 위치/노선 경로)를 API로 가져와서 지도에 반영한다.

function AppContent() {
  const mapRef = useRef<AppMapViewHandle>(null);
  const sheetRef = useRef<BottomSheet>(null);

  const [showsUserLocation, setShowsUserLocation] = useState(false);
  const [heading, setHeading] = useState(0);
  const [activeTab, setActiveTab] = useState<TabKey | null>(null);
  const [sheetIndex, setSheetIndex] = useState(-1);
  const [selectedRealtimeRoutes, setSelectedRealtimeRoutes] = useState<string[]>([]);
  const [selectedPathRoutes, setSelectedPathRoutes] = useState<string[]>([]);
  const [directionFrom, setDirectionFrom] = useState('');
  const [directionTo, setDirectionTo] = useState('');
  const [directionSuggestions, setDirectionSuggestions] = useState<RouteDirectionSeed[]>([]);
  const [placeSuggestions, setPlaceSuggestions] = useState<PlaceSuggestion[]>([]);
  const [isSearchingPlaces, setIsSearchingPlaces] = useState(false);
  const [activeDirectionField, setActiveDirectionField] = useState<'from' | 'to' | null>(null);
  const [selectedDirectionPlaces, setSelectedDirectionPlaces] = useState<{
    from?: PlaceSuggestion;
    to?: PlaceSuggestion;
  }>({});
  const [directionNearbyStops, setDirectionNearbyStops] = useState<BusStopMarker[]>([]);
  const [mapRegion, setMapRegion] = useState<MapRegion>({
    latitude: 35.18,
    longitude: 128.1076,
    latitudeDelta: 0.15,
    longitudeDelta: 0.15,
  });
  const [selectedDirectionRoute, setSelectedDirectionRoute] = useState<string | null>(null);
  const [realtimeBuses, setRealtimeBuses] = useState<BusMarker[]>([]);
  const [routePolylines, setRoutePolylines] = useState<BusRoute[]>([]);
  // 실시간 위치 조회 중인 노선의 경로(상행/하행)를 지도에 같이 그리기 위한 상태.
  const [realtimeRoutePolylines, setRealtimeRoutePolylines] = useState<BusRoute[]>([]);
  const [directionRoutePolylines, setDirectionRoutePolylines] = useState<BusRoute[]>([]);
  const [routeStopMarkers, setRouteStopMarkers] = useState<BusStopMarker[]>([]);
  const [routeLabels, setRouteLabels] = useState<RouteLabelMarker[]>([]);
  const [directionRouteLabels, setDirectionRouteLabels] = useState<RouteLabelMarker[]>([]);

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

  const handleSelectDirectionPlace = (place: PlaceSuggestion) => {
    const nextRegion = {
      latitude: place.latitude,
      longitude: place.longitude,
      latitudeDelta: 0.02,
      longitudeDelta: 0.02,
    };

    if (activeDirectionField === 'from') setDirectionFrom(place.name);
    if (activeDirectionField === 'to') setDirectionTo(place.name);
    if (activeDirectionField) {
      setSelectedDirectionPlaces((previous) => ({
        ...previous,
        [activeDirectionField]: place,
      }));
    }
    setPlaceSuggestions([]);
    mapRef.current?.animateToRegion(nextRegion);
    setMapRegion(nextRegion);
    setActiveDirectionField(null);
  };

  const handleSubmitDirections = async () => {
    const fromQuery = directionFrom.trim();
    const toQuery = directionTo.trim();
    if (!fromQuery || !toQuery) {
      Alert.alert('출발지와 도착지를 입력해주세요', '두 위치를 모두 입력한 뒤 다시 시도해주세요.');
      return;
    }

    let places = selectedDirectionPlaces;
    if (!places.from || places.from.name !== fromQuery) {
      const results = await searchPlaces(fromQuery, mapRegion);
      places = { ...places, from: results[0] };
    }
    if (!places.to || places.to.name !== toQuery) {
      const results = await searchPlaces(toQuery, mapRegion);
      places = { ...places, to: results[0] };
    }

    if (!places.from || !places.to) {
      Alert.alert('위치를 찾을 수 없습니다', '검색 결과에서 출발지와 도착지를 선택해주세요.');
      return;
    }

    setSelectedDirectionPlaces(places);
    const [fromStops, toStops] = await Promise.all([
      searchNearbyBusStops(places.from.latitude, places.from.longitude),
      searchNearbyBusStops(places.to.latitude, places.to.longitude),
    ]);

    setDirectionNearbyStops([
      ...fromStops.map((stop) => ({ ...stop, id: `from-${stop.id}`, routeNo: '출발 주변' })),
      ...toStops.map((stop) => ({ ...stop, id: `to-${stop.id}`, routeNo: '도착 주변' })),
    ]);
    mapRef.current?.animateToRegion({
      latitude: places.from.latitude,
      longitude: places.from.longitude,
      latitudeDelta: 0.03,
      longitudeDelta: 0.03,
    });
    setActiveDirectionField(null);
  };

  const handleSelectTab = (tab: TabKey) => {
    if (tab === 'directions') {
      sheetRef.current?.close();
      setActiveTab(tab);
      return;
    }

    if (activeTab === tab) {
      sheetRef.current?.close();
      return;
    }

    setActiveTab(tab);
    sheetRef.current?.snapToIndex(2);
  };

  const handleSheetChangeIndex = useCallback((index: number) => {
    setSheetIndex(index);
    if (index === -1 && activeTab !== 'directions') {
      setActiveTab(null);
    }
  }, [activeTab]);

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

  // 노선을 누르면: 선택 상태 갱신 → 시트 조정 → 해당 탭에 맞는 데이터 API로 조회 → 지도에 반영.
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
    setRealtimeBuses(addRealtimeDisplayInfo(routeNo, buses));
  };

  // 노선 경로 비교는 최대 3개까지 다중 선택. 이미 선택된 걸 누르면 해제, 아니면 추가한다.
  // 실제 데이터 조회/색상 배정은 아래 useEffect가 selectedPathRoutes 변화를 보고 한번에 처리한다.
  const handleTogglePathRoute = (routeNo: string) => {
    const isSelected = selectedPathRoutes.includes(routeNo);

    if (isSelected) {
      setSelectedPathRoutes((prev) => prev.filter((r) => r !== routeNo));
      return;
    }

    if (selectedPathRoutes.length >= MAX_COMPARED_ROUTES) {
      Alert.alert(
        '최대 3개까지 비교할 수 있습니다',
        '다른 노선을 비교하려면 먼저 하나를 해제해주세요.'
      );
      return;
    }

    setSelectedPathRoutes((prev) => [...prev, routeNo]);
    collapseSheetAfterSelection();
  };

  const handleToggleDirectionRoute = (routeNo: string) => {
    setSelectedDirectionRoute((prev) => (prev === routeNo ? null : routeNo));
    collapseSheetAfterSelection();
  };

  // 노선 경로 비교: 선택된 노선 목록(selectedPathRoutes)이 바뀔 때마다
  // 전부 다시 조회해서, 선택 순서에 따라 색상을 배정하고 기점/회차지 라벨을 만든다.
  useEffect(() => {
    let cancelled = false;

    async function loadPathRoutes() {
      if (selectedPathRoutes.length === 0) {
        setRoutePolylines([]);
        setRouteLabels([]);
        return;
      }

      const results = await Promise.all(
        selectedPathRoutes.map((routeNo) => fetchBusRoutes(routeNo))
      );

      if (cancelled) return;

      const nextDownPolylines: BusRoute[] = [];
      const nextUpPolylines: BusRoute[] = [];
      const nextLabels: RouteLabelMarker[] = [];

      selectedPathRoutes.forEach((routeNo, selectionIndex) => {
        const colors = getRouteColorPair(selectionIndex);
        const segments = results[selectionIndex];

        // API가 방향(drct)을 항상 "1"(상행)/"2"(하행)로 주지 않을 수 있다 - 순환 노선은
        // 하행(dir2)만 오는 경우가 있는 것으로 보인다. 그래서 "dir1이 무조건 있다"고
        // 가정하지 않고, 실제로 존재하는 방향 중 첫 번째를 "주 방향(상행 색상)"으로,
        // 나머지를 "보조 방향(하행 색상)"으로 다룬다.
        const sortedSegments = [...segments].sort((a, b) => a.id.localeCompare(b.id));

        sortedSegments.forEach((segment, segmentIndex) => {
          const isPrimaryDirection = segmentIndex === 0;
          const colored: BusRoute = {
            ...segment,
            color: isPrimaryDirection ? colors.up : colors.down,
          };
          // 주 방향(상행)이 항상 위에 그려지도록, 보조 방향을 먼저 쌓고 주 방향을 나중에 쌓는다
          // (지도 오버레이는 나중에 그려진 게 위에 보인다).
          if (isPrimaryDirection) {
            nextUpPolylines.push(colored);
          } else {
            nextDownPolylines.push(colored);
          }
        });

        // 순환 노선은 경로가 한 바퀴 도는 루프라 경로 데이터의 끝점이 회차지가 아니라
        // 그냥 다시 차고지 근처로 돌아온 지점일 수 있다. 이런 노선은 수동으로 지정해둔
        // 좌표(data/routeRegistryManual.ts의 manualTurnaround)가 있으면 그걸 우선 쓴다.
        const primarySegment = sortedSegments[0];
        const manualTurnaround = getRouteInfo(routeNo)?.manualTurnaround;

        if (primarySegment && primarySegment.coordinates.length > 0) {
          nextLabels.push({
            id: `${routeNo}-terminal`,
            routeNo,
            latitude: primarySegment.coordinates[0].latitude,
            longitude: primarySegment.coordinates[0].longitude,
          });

          const turnaroundCoordinate = manualTurnaround ?? {
            latitude: primarySegment.coordinates[primarySegment.coordinates.length - 1].latitude,
            longitude: primarySegment.coordinates[primarySegment.coordinates.length - 1].longitude,
          };

          nextLabels.push({
            id: `${routeNo}-turnaround`,
            routeNo,
            latitude: turnaroundCoordinate.latitude,
            longitude: turnaroundCoordinate.longitude,
          });
        }
      });

      setRoutePolylines([...nextDownPolylines, ...nextUpPolylines]);
      // 여러 노선이 같은 기점/회차지를 공유하면 라벨이 겹치니, 겹치는 것들은 살짝 펼쳐서 그린다.
      setRouteLabels(spreadOverlappingLabels(nextLabels));
    }

    loadPathRoutes();

    return () => {
      cancelled = true;
    };
  }, [selectedPathRoutes]);

  const handlePressRefresh = async () => {
    if (selectedRealtimeRoutes.length === 0) return;
    const routeNo = selectedRealtimeRoutes[0];
    const buses = await fetchBuses(routeNo);
    setRealtimeBuses(addRealtimeDisplayInfo(routeNo, buses));
  };

  // 실시간 위치 자동 갱신: 노선이 선택되어 있는 동안 일정 주기로 다시 조회한다.
  // 선택 해제되면(빈 배열) 자동으로 폴링이 멈춘다.
  useEffect(() => {
    if (selectedRealtimeRoutes.length === 0) return;

    const routeNo = selectedRealtimeRoutes[0];
    const intervalId = setInterval(async () => {
      const buses = await fetchBuses(routeNo);
      setRealtimeBuses(addRealtimeDisplayInfo(routeNo, buses));
    }, REALTIME_POLL_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, [selectedRealtimeRoutes]);

  // API의 방향명이 비어 있거나 모호한 경우, 실시간 버스 좌표를 상행/하행
  // Polyline과 비교해 실제로 가까운 방향을 표시한다.
  useEffect(() => {
    if (realtimeBuses.length === 0 || realtimeRoutePolylines.length === 0) return;

    const upPath = realtimeRoutePolylines.find(
      (route) => route.color === REALTIME_ROUTE_COLORS.up
    )?.coordinates ?? [];
    const downPath = realtimeRoutePolylines.find(
      (route) => route.color === REALTIME_ROUTE_COLORS.down
    )?.coordinates ?? [];

    if (upPath.length === 0 && downPath.length === 0) return;

    const nextBuses = realtimeBuses.map((bus) => ({
      ...bus,
      direction: classifyBusDirection(
        { latitude: bus.latitude, longitude: bus.longitude },
        upPath,
        downPath
      ),
    }));

    const hasChanged = nextBuses.some(
      (bus, index) => bus.direction !== realtimeBuses[index]?.direction
    );
    if (hasChanged) {
      const routeNo = selectedRealtimeRoutes[0];
      setRealtimeBuses(addRealtimeDisplayInfo(routeNo, nextBuses));
    }
  }, [realtimeBuses, realtimeRoutePolylines, selectedRealtimeRoutes]);

  // 실시간 위치 조회 중인 노선이 바뀔 때마다 그 노선의 경로(상행/하행)도 같이 가져와서
  // 지도에 그린다.
  useEffect(() => {
    let cancelled = false;

    async function loadRealtimeRoutePath() {
      if (selectedRealtimeRoutes.length === 0) {
        setRealtimeRoutePolylines([]);
        return;
      }

      const routeNo = selectedRealtimeRoutes[0];
      const segments = await fetchBusRoutes(routeNo);
      if (cancelled) return;

      const sortedSegments = [...segments].sort((a, b) => a.id.localeCompare(b.id));
      // '노선 경로 조회'의 색상 팔레트와 겹치지 않도록 실시간 위치 조회 전용 색상을 쓴다
      // (두 기능을 동시에 켜놔도 어떤 선이 어느 기능 것인지 구분되도록).
      const colors = REALTIME_ROUTE_COLORS;
      const upSegment = sortedSegments[0];
      const downSegment = sortedSegments[1];

      // '노선 경로 조회'에서 같은 노선을 동시에 선택할 수도 있어서, 거기서 만드는
      // BusRoute와 id가 겹치지 않도록 접두사를 붙인다 (Polyline key 중복 방지).
      // 상행이 항상 위에 그려지도록 하행을 먼저, 상행을 나중에 배열에 담는다
      // (지도 오버레이는 나중에 그려진 게 위에 보인다).
      const nextPolylines: BusRoute[] = [];

      if (downSegment) {
        nextPolylines.push({
          ...downSegment,
          id: `realtime-${downSegment.id}`,
          color: colors.down,
        });
      }

      if (upSegment) {
        nextPolylines.push({
          ...upSegment,
          id: `realtime-${upSegment.id}`,
          color: colors.up,
        });
      }

      setRealtimeRoutePolylines(nextPolylines);
    }

    loadRealtimeRoutePath();

    return () => {
      cancelled = true;
    };
  }, [selectedRealtimeRoutes]);

  useEffect(() => {
    const nextSuggestions = findDirectionSuggestions(directionFrom, directionTo, ROUTE_DIRECTION_SEEDS);
    setDirectionSuggestions(nextSuggestions.slice(0, 5));

    if (!selectedDirectionRoute || !nextSuggestions.some((route) => route.routeNo === selectedDirectionRoute)) {
      setSelectedDirectionRoute(nextSuggestions[0]?.routeNo ?? null);
    }
  }, [directionFrom, directionTo]);

  useEffect(() => {
    const query = activeDirectionField === 'from' ? directionFrom : directionTo;
    if (!activeDirectionField || query.trim().length < 1) {
      setPlaceSuggestions([]);
      setIsSearchingPlaces(false);
      return;
    }

    let cancelled = false;
    setIsSearchingPlaces(true);
    const timer = setTimeout(async () => {
      const results = await searchPlaces(query, mapRegion);
      if (!cancelled) {
        setPlaceSuggestions(results);
        setIsSearchingPlaces(false);
      }
    }, 120);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [activeDirectionField, directionFrom, directionTo, mapRegion]);

  useEffect(() => {
    const activeRoutes = [...routePolylines, ...realtimeRoutePolylines, ...directionRoutePolylines];
    const routeNames = Object.fromEntries(
      activeRoutes.map((route) => {
        const info = getRouteInfo(route.routeNo);
        return [route.routeNo, {
          origin: info?.origin ?? route.routeNo,
          destination: info?.destination ?? route.routeNo,
        }];
      })
    );

    setRouteStopMarkers([
      ...buildRouteStopMarkers(activeRoutes, routeNames),
      ...directionNearbyStops,
    ]);
  }, [routePolylines, realtimeRoutePolylines, directionRoutePolylines, directionNearbyStops]);

  useEffect(() => {
    let cancelled = false;

    async function loadDirectionRoute() {
      if (activeTab !== 'directions' || !selectedDirectionRoute) {
        setDirectionRoutePolylines([]);
        setDirectionRouteLabels([]);
        return;
      }

      const segments = await fetchBusRoutes(selectedDirectionRoute);
      if (cancelled) return;

      const sortedSegments = [...segments].sort((a, b) => a.id.localeCompare(b.id));
      const nextPolylines: BusRoute[] = sortedSegments.map((segment, index) => ({
        ...segment,
        id: `direction-${segment.id}`,
        color: index === 0 ? '#0ea5e9' : '#7dd3fc',
      }));

      const nextLabels: RouteLabelMarker[] = [];
      sortedSegments.forEach((segment, index) => {
        const routeInfo = getRouteInfo(selectedDirectionRoute);
        const firstCoordinate = segment.coordinates[0];
        const lastCoordinate = segment.coordinates[segment.coordinates.length - 1];

        if (firstCoordinate) {
          nextLabels.push({
            id: `${selectedDirectionRoute}-direction-origin-${index}`,
            routeNo: selectedDirectionRoute,
            latitude: firstCoordinate.latitude,
            longitude: firstCoordinate.longitude,
          });
        }

        if (lastCoordinate) {
          const manualTurnaround = routeInfo?.manualTurnaround ?? {
            latitude: lastCoordinate.latitude,
            longitude: lastCoordinate.longitude,
          };

          nextLabels.push({
            id: `${selectedDirectionRoute}-direction-turnaround-${index}`,
            routeNo: selectedDirectionRoute,
            latitude: manualTurnaround.latitude,
            longitude: manualTurnaround.longitude,
          });
        }
      });

      setDirectionRoutePolylines(nextPolylines);
      setDirectionRouteLabels(spreadOverlappingLabels(nextLabels));
    }

    loadDirectionRoute();

    return () => {
      cancelled = true;
    };
  }, [activeTab, selectedDirectionRoute]);

  const isRealtimeTab = activeTab === 'realtime';
  const isDirectionsTab = activeTab === 'directions';

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <AppMapView
        ref={mapRef}
        showsUserLocation={showsUserLocation}
        onHeadingChange={setHeading}
        buses={realtimeBuses}
        routes={[...routePolylines, ...realtimeRoutePolylines, ...directionRoutePolylines]}
        routeStops={routeStopMarkers}
        routeLabels={[...routeLabels, ...directionRouteLabels]}
        onRegionChange={setMapRegion}
      />

      <TopBar
        activeTab={activeTab}
        onPressRefresh={handlePressRefresh}
        directionFrom={directionFrom}
        directionTo={directionTo}
        onChangeDirectionFrom={setDirectionFrom}
        onChangeDirectionTo={setDirectionTo}
        directionSuggestions={placeSuggestions}
        isSearchingPlaces={isSearchingPlaces}
        activeDirectionField={activeDirectionField}
        onFocusDirectionField={setActiveDirectionField}
        onSelectDirectionPlace={handleSelectDirectionPlace}
        routeSuggestions={directionSuggestions}
        selectedDirectionRoute={selectedDirectionRoute}
        onSelectDirectionRoute={setSelectedDirectionRoute}
        onSubmitDirections={handleSubmitDirections}
      />

      {/* 노선 경로 비교 중이면 검색창 아래에 선택된 노선(색상 포함) 칩을 보여준다. */}
      <SelectedRouteChips
        routes={selectedPathRoutes.map((routeNo, index) => ({
          routeNo,
          colors: getRouteColorPair(index),
        }))}
      />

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
        routes={isDirectionsTab ? directionSuggestions.map((route) => route.routeNo) : SORTED_ROUTE_NUMBERS}
        selectedRoutes={
          isRealtimeTab
            ? selectedRealtimeRoutes
            : isDirectionsTab
              ? selectedDirectionRoute ? [selectedDirectionRoute] : []
              : selectedPathRoutes
        }
        onToggleRoute={
          isRealtimeTab
            ? handleToggleRealtimeRoute
            : isDirectionsTab
              ? handleToggleDirectionRoute
              : handleTogglePathRoute
        }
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
