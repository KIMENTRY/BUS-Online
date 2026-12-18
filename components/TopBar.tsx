import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RefreshCw, Search } from 'lucide-react-native';

import { TAB_LABELS, TabKey } from './BottomTabBar';
import { FONT_EXTRA_BOLD } from '../constants/fonts';
import { PlaceSuggestion } from '../types/place';
import { RouteDirectionSeed } from '../utils/findDirections';

type TopBarProps = {
  /** 현재 활성화된 탭. null이면 기본 상태(로고+검색창)를 보여준다. */
  activeTab: TabKey | null;
  /** '실시간 위치 조회' 탭에서만 사용하는 새로고침 버튼 콜백. */
  onPressRefresh?: () => void;
  directionFrom?: string;
  directionTo?: string;
  onChangeDirectionFrom?: (value: string) => void;
  onChangeDirectionTo?: (value: string) => void;
  directionSuggestions?: PlaceSuggestion[];
  isSearchingPlaces?: boolean;
  activeDirectionField?: 'from' | 'to' | null;
  onFocusDirectionField?: (field: 'from' | 'to') => void;
  onSelectDirectionPlace?: (place: PlaceSuggestion) => void;
  routeSuggestions?: RouteDirectionSeed[];
  selectedDirectionRoute?: string | null;
  onSelectDirectionRoute?: (routeNo: string) => void;
  onSubmitDirections?: () => void;
};

/**
 * 지도 위 상단 인터페이스.
 * - 기본 상태: "BUS Online" 로고(assets/logo.png) + 검색창이 한 줄에 나란히
 * - 탭 활성화 상태: 로고/검색창 대신 현재 화면 타이틀로 교체 (+ 실시간 탭은 새로고침 버튼 추가)
 * - 길찾기 탭: 출발지/도착지 입력창을 한 줄로 배치해 후보 경로를 실시간으로 계산한다.
 */
export default function TopBar({
  activeTab,
  onPressRefresh,
  directionFrom = '',
  directionTo = '',
  onChangeDirectionFrom,
  onChangeDirectionTo,
  directionSuggestions = [],
  isSearchingPlaces = false,
  activeDirectionField,
  onFocusDirectionField,
  onSelectDirectionPlace,
  routeSuggestions = [],
  selectedDirectionRoute,
  onSelectDirectionRoute,
  onSubmitDirections,
}: TopBarProps) {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');

  const title = activeTab ? TAB_LABELS[activeTab] : null;

  return (
    <View style={[styles.container, { paddingTop: insets.top + 10 }]} pointerEvents="box-none">
      {title ? (
        <View style={styles.titleColumn}>
          <View style={styles.titleRow}>
            <Text style={styles.titleText}>{title}</Text>
            {activeTab === 'realtime' && onPressRefresh && (
              <Pressable style={styles.refreshButton} onPress={onPressRefresh}>
                <Text style={styles.refreshButtonText}>새로고침</Text>
                <RefreshCw size={14} color="#374151" strokeWidth={2.5} />
              </Pressable>
            )}
          </View>

          {activeTab === 'directions' && (
            <View style={styles.directionContent}>
              <View style={styles.directionInputRow}>
                <View style={styles.directionInputBox}>
                <Text style={styles.directionLabel}>출발</Text>
                <TextInput
                  style={styles.directionInput}
                  value={directionFrom}
                  onChangeText={onChangeDirectionFrom}
                  onFocus={() => onFocusDirectionField?.('from')}
                  onSubmitEditing={onSubmitDirections}
                  placeholder="예: 반성터미널"
                  placeholderTextColor="#9ca3af"
                  returnKeyType="done"
                />
                {activeDirectionField === 'from' && directionFrom.trim() && (
                  <View style={styles.suggestionList}>
                    {isSearchingPlaces ? <Text style={styles.suggestionStatus}>주변 위치 검색 중...</Text> : directionSuggestions.length > 0 ? directionSuggestions.map((place) => (
                      <Pressable key={place.id} style={styles.suggestion} onPress={() => onSelectDirectionPlace?.(place)}>
                        <Text style={styles.suggestionName}>{place.name}</Text>
                        <Text style={styles.suggestionAddress} numberOfLines={1}>{place.roadAddress || place.address}</Text>
                      </Pressable>
                    )) : <Text style={styles.suggestionStatus}>주변에서 관련 위치를 찾지 못했습니다.</Text>}
                  </View>
                )}
                </View>

                <Text style={styles.directionArrow}>→</Text>

                <View style={styles.directionInputBox}>
                <Text style={styles.directionLabel}>도착</Text>
                <TextInput
                  style={styles.directionInput}
                  value={directionTo}
                  onChangeText={onChangeDirectionTo}
                  onFocus={() => onFocusDirectionField?.('to')}
                  onSubmitEditing={onSubmitDirections}
                  placeholder="예: 진주역"
                  placeholderTextColor="#9ca3af"
                  returnKeyType="done"
                />
                {activeDirectionField === 'to' && directionTo.trim() && (
                  <View style={styles.suggestionList}>
                    {isSearchingPlaces ? <Text style={styles.suggestionStatus}>주변 위치 검색 중...</Text> : directionSuggestions.length > 0 ? directionSuggestions.map((place) => (
                      <Pressable key={place.id} style={styles.suggestion} onPress={() => onSelectDirectionPlace?.(place)}>
                        <Text style={styles.suggestionName}>{place.name}</Text>
                        <Text style={styles.suggestionAddress} numberOfLines={1}>{place.roadAddress || place.address}</Text>
                      </Pressable>
                    )) : <Text style={styles.suggestionStatus}>주변에서 관련 위치를 찾지 못했습니다.</Text>}
                  </View>
                )}
                </View>
              </View>
              {routeSuggestions.length > 0 && (
                <View style={styles.routeSuggestionPanel}>
                  <Text style={styles.routeSuggestionTitle}>추천 노선</Text>
                  <View style={styles.routeSuggestionList}>
                    {routeSuggestions.map((route) => (
                      <Pressable
                        key={route.routeNo}
                        style={[
                          styles.routeSuggestion,
                          selectedDirectionRoute === route.routeNo && styles.routeSuggestionSelected,
                        ]}
                        onPress={() => onSelectDirectionRoute?.(route.routeNo)}
                      >
                        <Text style={[
                          styles.routeSuggestionNumber,
                          selectedDirectionRoute === route.routeNo && styles.routeSuggestionSelectedText,
                        ]}>{route.routeNo}</Text>
                        <Text
                          style={[
                            styles.routeSuggestionText,
                            selectedDirectionRoute === route.routeNo && styles.routeSuggestionSelectedText,
                          ]}
                          numberOfLines={1}
                        >
                          {route.origin} → {route.destination}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              )}
              <Pressable style={styles.directionsSubmitButton} onPress={onSubmitDirections}>
                <Search size={16} color="#ffffff" strokeWidth={2.5} />
                <Text style={styles.directionsSubmitText}>길찾기</Text>
              </Pressable>
            </View>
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
  titleColumn: {
    gap: 12,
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
  directionInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    zIndex: 20,
  },
  directionInputBox: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#111827',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    position: 'relative',
  },
  directionLabel: {
    fontFamily: FONT_EXTRA_BOLD,
    fontSize: 10,
    color: '#6b7280',
    marginBottom: 4,
  },
  directionInput: {
    fontSize: 14,
    color: '#111827',
    padding: 0,
  },
  suggestionList: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    zIndex: 30,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    marginTop: 4,
    overflow: 'hidden',
  },
  suggestion: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  suggestionName: { fontFamily: FONT_EXTRA_BOLD, fontSize: 12, color: '#111827' },
  suggestionAddress: { fontSize: 10, color: '#64748b', marginTop: 2 },
  suggestionStatus: { paddingHorizontal: 10, paddingVertical: 10, fontSize: 11, color: '#64748b' },
  directionArrow: {
    fontFamily: FONT_EXTRA_BOLD,
    fontSize: 18,
    color: '#111827',
  },
  routeSuggestionPanel: {
    zIndex: 10,
  },
  routeSuggestionTitle: {
    fontFamily: FONT_EXTRA_BOLD,
    fontSize: 12,
    color: '#64748b',
    marginBottom: 6,
  },
  routeSuggestionList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  routeSuggestion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    maxWidth: '100%',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 16,
    backgroundColor: '#ffffff',
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  routeSuggestionSelected: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  routeSuggestionNumber: {
    fontFamily: FONT_EXTRA_BOLD,
    fontSize: 13,
    color: '#111827',
  },
  routeSuggestionText: {
    flexShrink: 1,
    fontSize: 11,
    color: '#475569',
  },
  routeSuggestionSelectedText: {
    color: '#ffffff',
  },
  directionsSubmitButton: {
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#111827',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  directionsSubmitText: {
    fontFamily: FONT_EXTRA_BOLD,
    fontSize: 12,
    color: '#ffffff',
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
