import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LocateFixed, Navigation } from 'lucide-react-native';

import { TAB_BAR_CONTENT_HEIGHT } from './BottomTabBar';

type MapFloatingControlsProps = {
  /** 지도 카메라의 현재 heading(도). 나침반 아이콘 회전에 사용. */
  heading: number;
  onPressCompass: () => void;
  onPressLocate: () => void;
};

/**
 * 지도 위 우측에 떠 있는 나침반 / 현재 위치 아이콘.
 * 목업처럼 버튼 배경 없이 아이콘만 떠 있는 형태이며, 하단 탭바 바로 위에 위치한다.
 */
export default function MapFloatingControls({
  heading,
  onPressCompass,
  onPressLocate,
}: MapFloatingControlsProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        { bottom: insets.bottom + TAB_BAR_CONTENT_HEIGHT + 8 },
      ]}
      pointerEvents="box-none"
    >
      <Pressable
        style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
        onPress={onPressCompass}
        accessibilityLabel="지도 방향 초기화"
        hitSlop={12}
      >
        {/* lucide Navigation 아이콘은 기본적으로 북동쪽(45도)을 향하고 있어서
            -45도를 추가로 보정해야 heading=0일 때 정확히 북쪽을 가리킨다. */}
        <View style={{ transform: [{ rotate: `${-heading - 45}deg` }] }}>
          <Navigation size={28} color="#DC2626" fill="#DC2626" strokeWidth={1.5} />
        </View>
      </Pressable>

      <Pressable
        style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
        onPress={onPressLocate}
        accessibilityLabel="현재 위치로 이동"
        hitSlop={12}
      >
        <LocateFixed size={26} color="#111827" strokeWidth={2} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 16,
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
});
