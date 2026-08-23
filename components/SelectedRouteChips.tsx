import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RouteColorPair } from '../constants/routeColors';
import { FONT_EXTRA_BOLD } from '../constants/fonts';

type SelectedRouteChipsProps = {
  /** 선택 순서대로 [노선번호, 색상쌍] 목록. */
  routes: { routeNo: string; colors: RouteColorPair }[];
};

const TOP_BAR_APPROX_HEIGHT = 76;

/**
 * "노선 경로 조회"에서 선택된 노선들을 상단에 칩으로 보여준다.
 * 각 칩은 노선 번호 + 상행/하행 색상 점 두 개로 구성된다 (좌측=상행, 우측=하행).
 */
export default function SelectedRouteChips({ routes }: SelectedRouteChipsProps) {
  const insets = useSafeAreaInsets();

  if (routes.length === 0) return null;

  return (
    <View style={[styles.container, { top: insets.top + TOP_BAR_APPROX_HEIGHT + 12 }]} pointerEvents="none">
      {routes.map(({ routeNo, colors }) => (
        <View key={routeNo} style={styles.chip}>
          <Text style={styles.chipText}>{routeNo}</Text>
          <View style={styles.dotsRow}>
            <View style={[styles.dot, { backgroundColor: colors.up }]} />
            <View style={[styles.dot, { backgroundColor: colors.down }]} />
          </View>
        </View>
      ))}
    </View>
  );
}

// 원형 새로고침 버튼(RealtimeRefreshButton)이 오른쪽 끝(right:16, 폭 44)에 뜰 수 있어서,
// 칩이 거기까지 늘어나 겹치지 않도록 오른쪽에 항상 여유 공간을 남겨둔다.
const REFRESH_BUTTON_RESERVED_SPACE = 76;

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 16,
    right: REFRESH_BUTTON_RESERVED_SPACE,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    gap: 8,
  },
  chip: {
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#111827',
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
    gap: 4,
  },
  chipText: {
    fontFamily: FONT_EXTRA_BOLD,
    fontSize: 14,
    color: '#111827',
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 4,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});
