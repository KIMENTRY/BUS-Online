import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RefreshCw } from 'lucide-react-native';

type RealtimeRefreshButtonProps = {
  onPress: () => void;
};

// TopBar(기본 상태: 로고+검색창) 높이 근사치. 그 아래에 이 버튼을 띄운다.
const TOP_BAR_APPROX_HEIGHT = 76;

/**
 * 실시간 버스 위치 기능이 활성화되어 있을 때(노선이 선택되어 지도에 버스가 떠 있을 때)만
 * 검색창 아래, 화면 우측 끝에 뜨는 원형 새로고침 버튼.
 */
export default function RealtimeRefreshButton({ onPress }: RealtimeRefreshButtonProps) {
  const insets = useSafeAreaInsets();

  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        { top: insets.top + TOP_BAR_APPROX_HEIGHT + 12 },
        pressed && styles.pressed,
      ]}
      onPress={onPress}
      accessibilityLabel="실시간 위치 새로고침"
      hitSlop={8}
    >
      <RefreshCw size={20} color="#111827" strokeWidth={2.2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    right: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  pressed: {
    opacity: 0.7,
  },
});
