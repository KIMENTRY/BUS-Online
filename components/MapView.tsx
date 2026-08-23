import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import RNMapView, { Marker, Polyline, Region } from 'react-native-maps';

import { BusMarker, BusRoute, RouteLabelMarker } from '../types/bus';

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
  /** 기점/회차지/종점 등에 노선 번호를 표시하는 라벨 마커. */
  routeLabels?: RouteLabelMarker[];
  /** 지도가 회전할 때(카메라 heading 변경) 호출된다. 나침반 UI 표시용. */
  onHeadingChange?: (heading: number) => void;
};

/**
 * 지도 렌더링만 담당하는 컴포넌트.
 *
 * - 버스 API 호출 로직을 포함하지 않는다 (services/busApi.ts 에서 담당).
 * - buses / routes / routeLabels props로 데이터를 받아 그리기만 한다.
 * - 현재 위치 표시 여부와 권한 요청은 상위 컴포넌트(App)에서 제어한다.
 */
const AppMapView = forwardRef<AppMapViewHandle, AppMapViewProps>(
  ({ showsUserLocation = false, buses = [], routes = [], routeLabels = [], onHeadingChange }, ref) => {
    const mapRef = useRef<RNMapView>(null);

    useImperativeHandle(ref, () => ({
      animateToRegion: (region, durationMs = 500) => {
        mapRef.current?.animateToRegion(region, durationMs);
      },
      resetNorth: () => {
        mapRef.current?.animateCamera({ heading: 0 }, { duration: 300 });
      },
    }));

    const handleRegionChangeComplete = () => {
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
        onRegionChangeComplete={handleRegionChangeComplete}
      >
        {/* 실시간 버스 마커 */}
        {buses.map((bus) => (
          <Marker
            key={bus.id}
            coordinate={{ latitude: bus.latitude, longitude: bus.longitude }}
            title={`${bus.routeNo}번`}
            rotation={bus.heading ?? 0}
            anchor={{ x: 0.5, y: 0.5 }}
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

        {/* 기점/회차지/종점 등에 노선 번호를 보여주는 라벨 배지 */}
        {routeLabels.map((label) => (
          <Marker
            key={label.id}
            coordinate={{ latitude: label.latitude, longitude: label.longitude }}
            anchor={{ x: 0.5, y: 0.5 }}
            // 커스텀 View를 마커로 쓸 때 크기가 측정되기 전에 스냅샷이 찍히면
            // 위치가 틀어지거나 아예 안 보일 수 있다. 계속 추적하게 해서 이를 방지한다.
            tracksViewChanges
          >
            <View style={styles.routeLabelBadge}>
              <Text style={styles.routeLabelText} numberOfLines={1}>
                {label.routeNo}
              </Text>
            </View>
          </Marker>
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
});
