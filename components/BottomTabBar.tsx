import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bus, MapPin, Route } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';

import { FONT_EXTRA_BOLD } from '../constants/fonts';

export type TabKey = 'realtime' | 'route' | 'directions';

type TabItem = {
  key: TabKey;
  label: string;
  Icon: LucideIcon;
};

const TABS: TabItem[] = [
  { key: 'realtime', label: '실시간 위치 조회', Icon: Bus },
  { key: 'route', label: '노선 경로 조회', Icon: Route },
  { key: 'directions', label: '길찾기', Icon: MapPin },
];

/** 다른 컴포넌트(TopBar 등)에서 탭 이름을 재사용할 수 있도록 내보낸다. */
export const TAB_LABELS: Record<TabKey, string> = {
  realtime: '실시간 위치 조회',
  route: '노선 경로 조회',
  directions: '길찾기',
};

/** 탭바 콘텐츠 높이 (safe area 제외). 다른 컴포넌트가 이 바 위로 여백을 잡을 때 사용. */
export const TAB_BAR_CONTENT_HEIGHT = 64;

type BottomTabBarProps = {
  activeTab: TabKey | null;
  onSelectTab: (tab: TabKey) => void;
};

/**
 * 화면 최하단 고정 탭바.
 * '길찾기'는 아직 구현되지 않은 기능이라 흐리게 표시하고, 눌러도 상위(App)에서 안내만 한다.
 * 바텀시트가 열리면 이 바 위로 시트가 겹쳐 올라오며 자연스럽게 가려진다.
 */
export default function BottomTabBar({ activeTab, onSelectTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      {TABS.map((tab, index) => {
        const isActive = activeTab === tab.key;
        const isComingSoon = tab.key === 'directions';
        const color = isActive ? '#111827' : '#6b7280';

        return (
          <React.Fragment key={tab.key}>
            {index > 0 && <View style={styles.divider} />}
            <Pressable style={styles.tabButton} onPress={() => onSelectTab(tab.key)}>
              <tab.Icon
                size={22}
                color={color}
                strokeWidth={2}
                style={isComingSoon ? styles.disabled : undefined}
              />
              <Text
                style={[styles.label, { color }, isComingSoon && styles.disabled]}
              >
                {tab.label}
              </Text>
            </Pressable>
          </React.Fragment>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#000000',
  },
  tabButton: {
    flex: 1,
    height: TAB_BAR_CONTENT_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  divider: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: '#9ca3af',
    marginVertical: 12,
  },
  label: {
    fontFamily: FONT_EXTRA_BOLD,
    fontSize: 11,
    textAlign: 'center',
  },
  disabled: {
    opacity: 0.35,
  },
});
