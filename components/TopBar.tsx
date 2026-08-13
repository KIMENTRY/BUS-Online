import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * 지도 위 상단 인터페이스.
 * 현재는 로고 배지 + 앱 이름만 표시한다.
 * 추후 검색창, 즐겨찾기 버튼 등을 이 바 안에 추가할 수 있다.
 * 상단 여백은 상태 표시줄 높이(safe area)를 반영해 가변으로 계산한다.
 */
export default function TopBar() {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[styles.container, { paddingTop: insets.top + 12 }]}
      pointerEvents="box-none"
    >
      <View style={styles.logoBadge}>
        <Text style={styles.logoEmoji}>🚌</Text>
      </View>
      <Text style={styles.title}>진주 버스</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingBottom: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  logoBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  logoEmoji: {
    fontSize: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
});
