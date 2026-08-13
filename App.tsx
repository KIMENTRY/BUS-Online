import React, { useRef, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import AppMapView, { AppMapViewHandle } from './components/MapView';
import TopBar from './components/TopBar';
import BottomBar from './components/BottomBar';
import { useCurrentLocation } from './hooks/useCurrentLocation';

// 화면 UI(App)와 지도 UI(components/MapView)를 분리했다.
// App은 상단/하단 인터페이스 상태와 권한 요청 흐름만 다루고,
// 실제 지도 렌더링은 AppMapView가 전담한다.

function AppContent() {
  const mapRef = useRef<AppMapViewHandle>(null);
  const [showsUserLocation, setShowsUserLocation] = useState(false);
  const [heading, setHeading] = useState(0);
  const { getCurrentLocation, isLoading, errorMessage } = useCurrentLocation();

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

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <AppMapView
        ref={mapRef}
        showsUserLocation={showsUserLocation}
        onHeadingChange={setHeading}
      />

      <TopBar />

      <BottomBar
        heading={heading}
        onPressCompass={handlePressCompass}
        onPressLocate={handlePressLocate}
        isLocating={isLoading}
      />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
