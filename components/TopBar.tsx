import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RefreshCw, Search } from 'lucide-react-native';

import { TAB_LABELS, TabKey } from './BottomTabBar';
import { FONT_EXTRA_BOLD } from '../constants/fonts';

type TopBarProps = {
  /** 현재 활성화된 탭. null이면 기본 상태(로고+검색창)를 보여준다. */
  activeTab: TabKey | null;
  /** '실시간 위치 조회' 탭에서만 사용하는 새로고침 버튼 콜백. */
  onPressRefresh?: () => void;
};

/**
 * 지도 위 상단 인터페이스.
 * - 기본 상태: "BUS Online" 로고(assets/logo.png) + 검색창이 한 줄에 나란히
 * - 탭 활성화 상태: 로고/검색창 대신 현재 화면 타이틀로 교체 (+ 실시간 탭은 새로고침 버튼 추가)
 * 검색 API(카카오/구글 Places)는 아직 연결 전이라 지금은 입력만 가능한 자리표시자다.
 */
export default function TopBar({ activeTab, onPressRefresh }: TopBarProps) {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');

  const title = activeTab ? TAB_LABELS[activeTab] : null;

  return (
    <View style={[styles.container, { paddingTop: insets.top + 10 }]} pointerEvents="box-none">
      {title ? (
        <View style={styles.titleRow}>
          <Text style={styles.titleText}>{title}</Text>
          {activeTab === 'realtime' && onPressRefresh && (
            <Pressable style={styles.refreshButton} onPress={onPressRefresh}>
              <Text style={styles.refreshButtonText}>새로고침</Text>
              <RefreshCw size={14} color="#374151" strokeWidth={2.5} />
            </Pressable>
          )}
        </View>
      ) : (
        <View style={styles.defaultRow}>
          <Image
            source={require('../assets/logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <View style={styles.searchBar}>
            <TextInput
              style={styles.searchInput}
              value={query}
              onChangeText={setQuery}
              placeholder=""
              returnKeyType="search"
            />
            <Search size={18} color="#111827" strokeWidth={2.2} />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingBottom: 14,
    paddingHorizontal: 20, // 좌우측 여백
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#000000',
  },
  defaultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 45,  // 로고와 검색창 사이 간격
  },
  logo: {
    width: 105,
    height: 25,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#111827',
    borderRadius: 20,
    paddingHorizontal: 16,
    height: 40,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
    padding: 0,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleText: {
    fontFamily: FONT_EXTRA_BOLD,
    fontSize: 22,
    color: '#111827',
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: '#111827',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  refreshButtonText: {
    fontFamily: FONT_EXTRA_BOLD,
    fontSize: 13,
    color: '#374151',
  },
});
