import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import RNMapView, { Marker, Polyline, Region } from 'react-native-maps';

import { BusMarker, BusRoute, BusStopMarker, RouteLabelMarker } from '../types/bus';
import { MapRegion } from '../types/place';

/**
 * 진주시 중심 좌표 (진주시청 인근).
 * 진주시 전체가 적절히 보이도록 delta 값을 잡았다.
 * 필요하면 이 값만 조정하면 된다.
 */
export const JINJU_CENTER_REGION: Region = {
  latitude: 35.18,
  longitude: 128.1076,
  latitudeDelta: 0.15,
  longitudeDelta: 0.15,
};

export type AppMapViewHandle = {
  /** 지도를 특정 좌표/줌으로 부드럽게 이동시킨다. (예: 현재 위치 버튼) */
  animateToRegion: (region: Region, durationMs?: number) => void;
  /** 지도를 다시 북쪽(0도)으로 정렬한다. (나침반 버튼) */
  resetNorth: () => void;
};

type AppMapViewProps = {
  /** 사용자의 현재 위치(파란 점)를 지도에 표시할지 여부. 권한 요청은 이 컴포넌트가 하지 않는다. */
  showsUserLocation?: boolean;
  /** 실시간 버스 위치 목록. */
  buses?: BusMarker[];
  /** 노선 경로(Polyline) 데이터. route.color가 있으면 그 색으로, 없으면 기본색으로 그린다. */
  routes?: BusRoute[];
  /** 노선 폴리라인 위에 원형 정류장 마커를 표시한다. */
  routeStops?: BusStopMarker[];
  /** 기점/회차지/종점 등에 노선 번호를 표시하는 라벨 마커. */
  routeLabels?: RouteLabelMarker[];
  /** 지도가 회전할 때(카메라 heading 변경) 호출된다. 나침반 UI 표시용. */
  onHeadingChange?: (heading: number) => void;
  /** 지도 영역(줌 레벨 포함)이 바뀔 때마다 호출된다. 라벨 간격을 줌에 맞게 조정하는 데 쓴다. */
  onRegionChange?: (region: MapRegion) => void;
};

/**
 * 실시간 버스 위치 마커 하나. assets/busIcon.png를 진행 방향(heading)에 맞게 회전시켜 보여준다.
 *
 * 커스텀 이미지를 마커로 쓰면 뷰가 측정되기 전에 스냅샷이 찍혀 위치가 틀어지거나 안 보일 수
 * 있고, 반대로 tracksViewChanges를 계속 켜두면 실시간 폴링(7초마다)마다 매번 다시 스냅샷을
 * 찍어 성능 문제나 크래시로 이어질 수 있다. 그래서 위치/방향이 바뀐 직후 잠깐만 추적하고
 * 자리 잡으면 추적을 끄는 방식으로 절충한다 (라벨 마커와 동일한 패턴).
 */
function BusIconMarker({ bus, showInfo, onPress }: { bus: BusMarker; showInfo: boolean; onPress: () => void }) {
  const [tracksViewChanges, setTracksViewChanges] = useState(true);

  useEffect(() => {
    setTracksViewChanges(true);
    const timer = setTimeout(() => setTracksViewChanges(false), 300);
    return () => clearTimeout(timer);
  }, [bus.latitude, bus.longitude]);

  return (
    <Marker
      coordinate={{ latitude: bus.latitude, longitude: bus.longitude }}
      title={`${bus.routeNo}번`}
      anchor={{ x: 0.5, y: 0.5 }}
      tracksViewChanges={tracksViewChanges}
      zIndex={1000}
    >
      <Pressable
        style={styles.busMarkerContent}
        onPress={onPress}
      >
        {showInfo && (
          <View style={styles.busInfoBadge}>
            <Text style={styles.busInfoText} numberOfLines={2} ellipsizeMode="tail">
              {bus.routeNo} | {bus.direction === 'down' ? '하행' : bus.direction === 'up' ? '상행' : '방향 확인 중'}
              {'\n'}
              {bus.destination ? `${bus.destination} 방면` : '종점 정보 없음'}
            </Text>
          </View>
        )}
        <Image source={require('../assets/busIcon.png')} style={styles.busIcon} resizeMode="contain" />
      </Pressable>
    </Marker>
  );
}

/**
 * 기점/회차지/종점 라벨 배지 하나.
 *
 * react-native-maps에서 커스텀 View를 마커로 쓰면, 뷰 크기가 측정되기 전에
 * 스냅샷을 찍어버려서 위치가 틀어지거나 아예 안 보이는 경우가 있다.
 * 그렇다고 tracksViewChanges를 계속 true로 켜두면, 다른 마커(실시간 버스 등)가
 * 자주 갱신될 때마다 이 마커들도 매번 다시 스냅샷을 찍게 되어 - 특히 릴리스 빌드에서 -
 * 렌더링이 밀리거나 크래시로 이어질 수 있다.
 * 그래서 "내용이 바뀐 직후 잠깐만 추적하고, 자리 잡으면 추적을 끈다" 방식으로 절충한다.
 */
function RouteLabelBadgeMarker({ label }: { label: RouteLabelMarker }) {
  const [tracksViewChanges, setTracksViewChanges] = useState(true);

  useEffect(() => {
    setTracksViewChanges(true);
    const timer = setTimeout(() => setTracksViewChanges(false), 300);
    return () => clearTimeout(timer);
    // 좌표나 번호가 실제로 바뀔 때만 다시 짧게 추적한다.
  }, [label.routeNo, label.latitude, label.longitude]);

  return (
    <Marker
      coordinate={{ latitude: label.latitude, longitude: label.longitude }}
      anchor={{ x: 0.5, y: 0.5 }}
      tracksViewChanges={tracksViewChanges}
      zIndex={10}
    >
      <View style={styles.routeLabelBadge}>
        <Text style={styles.routeLabelText} numberOfLines={1}>
          {label.routeNo}
        </Text>
      </View>
    </Marker>
  );
}

function RouteStopMarkerBadge({ stop }: { stop: BusStopMarker }) {
  return (
    <Marker
      coordinate={{ latitude: stop.latitude, longitude: stop.longitude }}
      anchor={{ x: 0.5, y: 0.5 }}
      zIndex={8}
    >
      <View style={styles.stopMarkerContainer}>
        <View style={styles.stopMarkerRing} />
        <Text style={styles.stopMarkerText} numberOfLines={1}>{stop.name}</Text>
      </View>
    </Marker>
  );
}

/**
 * 지도 렌더링만 담당하는 컴포넌트.
 *
 * - 버스 API 호출 로직을 포함하지 않는다 (services/busApi.ts 에서 담당).
 * - buses / routes / routeLabels props로 데이터를 받아 그리기만 한다.
 * - 현재 위치 표시 여부와 권한 요청은 상위 컴포넌트(App)에서 제어한다.
 */
const AppMapView = forwardRef<AppMapViewHandle, AppMapViewProps>(
  (
    {
      showsUserLocation = false,
      buses = [],
      routes = [],
      routeStops = [],
      routeLabels = [],
      onHeadingChange,
      onRegionChange,
    },
    ref
  ) => {
    const mapRef = useRef<RNMapView>(null);
    const [activeBusId, setActiveBusId] = useState<string | null>(null);

    useImperativeHandle(ref, () => ({
      animateToRegion: (region, durationMs = 500) => {
        mapRef.current?.animateToRegion(region, durationMs);
      },
      resetNorth: () => {
        mapRef.current?.animateCamera({ heading: 0 }, { duration: 300 });
      },
    }));

    const handleRegionChangeComplete = (region: Region) => {
      onRegionChange?.(region);

      if (!onHeadingChange) return;
      mapRef.current
        ?.getCamera()
        .then((camera) => onHeadingChange(camera.heading))
        .catch(() => {
          // 카메라 정보를 가져오지 못해도 지도 자체는 계속 정상 동작해야 한다.
        });
    };

    return (
      <RNMapView
        ref={mapRef}
        style={styles.map}
        initialRegion={JINJU_CENTER_REGION}
        showsUserLocation={showsUserLocation}
        showsMyLocationButton={false}
        showsCompass={false}
        zoomEnabled
        scrollEnabled
        rotateEnabled
        pitchEnabled
        onPress={() => setActiveBusId(null)}
        onRegionChangeComplete={handleRegionChangeComplete}
      >
        {/* 실시간 버스 마커. assets/busIcon.png를 방향에 맞게 회전시켜 보여준다. */}
        {buses.map((bus) => (
          <BusIconMarker
            key={bus.id}
            bus={bus}
            showInfo={activeBusId === bus.id}
            onPress={() => setActiveBusId(bus.id)}
          />
        ))}

        {/* 노선 경로. route.color가 있으면 노선/방향별 색상을 그대로 사용한다. */}
        {routes.map((route) => (
          <Polyline
            key={route.id}
            coordinates={route.coordinates}
            strokeWidth={4}
            strokeColor={route.color ?? '#2563eb'}
          />
        ))}

        {routeStops.map((stop) => (
          <RouteStopMarkerBadge key={stop.id} stop={stop} />
        ))}

        {/* 기점/회차지/종점 등에 노선 번호를 보여주는 라벨 배지. 항상 맨 위에 오도록 zIndex를 높게 둔다. */}
        {routeLabels.map((label) => (
          <RouteLabelBadgeMarker key={label.id} label={label} />
        ))}
      </RNMapView>
    );
  }
);

AppMapView.displayName = 'AppMapView';

export default AppMapView;

const styles = StyleSheet.create({
  map: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  busIcon: {
    width: 28,
    height: 24,
    tintColor: '#ffffff',
  },
  busMarkerContent: {
    alignItems: 'center',
  },
  busInfoBadge: {
    minWidth: 96,
    maxWidth: 240,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#111827',
    borderRadius: 7,
    paddingHorizontal: 5,
    paddingVertical: 2,
    marginBottom: 2,
  },
  busInfoText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#111827',
    textAlign: 'center',
    flexShrink: 1,
  },
  routeLabelBadge: {
    minWidth: 36,
    height: 26,
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#111827',
    borderRadius: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  routeLabelText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#111827',
  },
  stopMarkerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopMarkerRing: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#111827',
    shadowColor: '#000000',
    shadowOpacity: 0.18,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
  },
  stopMarkerText: {
    marginTop: 2,
    fontSize: 8,
    fontWeight: '800',
    color: '#111827',
  },
});
