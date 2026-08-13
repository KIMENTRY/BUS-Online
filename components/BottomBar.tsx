import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type BottomBarProps = {
  /** 지도 카메라의 현재 heading(도). 나침반 바늘 회전에 사용. */
  heading: number;
  onPressCompass: () => void;
  onPressLocate: () => void;
  isLocating?: boolean;
};

/**
 * 지도 위 하단 인터페이스.
 * - 현재 위치 버튼: 사용자의 현재 위치로 지도를 이동한다.
 * - 나침반 버튼: 현재 위치 버튼 우상단에 겹쳐진 배지 형태로, 지도 회전 방향을 표시하고
 *   누르면 다시 북쪽으로 정렬한다.
 * 하단 여백은 기기의 홈 인디케이터/제스처 바 높이(safe area)를 반영해 가변으로 계산한다.
 */
export default function BottomBar({
  heading,
  onPressCompass,
  onPressLocate,
  isLocating = false,
}: BottomBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[styles.container, { paddingBottom: insets.bottom + 16 }]}
      pointerEvents="box-none"
    >
      <View style={styles.locateWrapper}>
        {/* 나침반: 현재 위치 버튼 우상단에 겹쳐지는 배지 */}
        <Pressable
          style={({ pressed }) => [styles.compassButton, pressed && styles.buttonPressed]}
          onPress={onPressCompass}
          accessibilityLabel="지도 방향 초기화"
          hitSlop={8}
        >
          <View style={[styles.needle, { transform: [{ rotate: `${-heading}deg` }] }]}>
            <View style={styles.needleNorth} />
            <View style={styles.needleSouth} />
          </View>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.locateButton, pressed && styles.buttonPressed]}
          onPress={onPressLocate}
          disabled={isLocating}
        >
          <Text style={styles.locateButtonText}>
            {isLocating ? '위치 확인 중…' : '현재 위치'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const NEEDLE_HALF_HEIGHT = 9;

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 20,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  locateWrapper: {
    position: 'relative',
  },
  compassButton: {
    position: 'absolute',
    top: -14,
    right: -14,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
  },
  needle: {
    width: 8,
    height: NEEDLE_HALF_HEIGHT * 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  needleNorth: {
    width: 0,
    height: 0,
    borderLeftWidth: 4,
    borderRightWidth: 4,
    borderBottomWidth: NEEDLE_HALF_HEIGHT,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#DC2626',
  },
  needleSouth: {
    width: 0,
    height: 0,
    borderLeftWidth: 4,
    borderRightWidth: 4,
    borderTopWidth: NEEDLE_HALF_HEIGHT,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#9CA3AF',
  },
  locateButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 24,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  locateButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 14,
  },
  buttonPressed: {
    opacity: 0.8,
  },
});
