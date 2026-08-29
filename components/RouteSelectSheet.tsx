import React, { forwardRef, useCallback, useMemo, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import BottomSheet, { BottomSheetFlatList, BottomSheetFlatListMethods } from '@gorhom/bottom-sheet';
import { Star } from 'lucide-react-native';

import { FONT_EXTRA_BOLD } from '../constants/fonts';

export type RouteSelectSheetHandle = BottomSheet;

// App.tsx가 '현재 시트 크기가 몇 %인지' 판단할 때 같이 써야 해서 밖으로 내보낸다.
// 스냅 지점을 촘촘하게 둬서 자유롭게 조절하는 느낌을 준다.
// 가장 작은 지점을 화면의 20%(1/5)로 잡아서, 그보다 더 아래로 끌면
// enablePanDownToClose에 의해 시트가 자동으로 닫히도록 한다.
export const ROUTE_SHEET_SNAP_POINTS = [
  '20%', '25%', '45%', '35%', '40%', '30%', '50%', '55%', '60%', '65%', '70%', '75%', '80%', '85%', '88.15%',
];

type RouteSelectSheetProps = {
  routes: string[];
  /** 현재 선택된 노선 번호 목록. 지금은 단일 선택만 쓰지만, 배열로 두어 다중 선택으로 쉽게 확장할 수 있다. */
  selectedRoutes: string[];
  onToggleRoute: (routeNo: string) => void;
  onChangeIndex?: (index: number) => void;
  favorites: string[];
  onToggleFavorite: (routeNo: string) => void;
};

type RouteButtonProps = {
  routeNo: string;
  isSelected: boolean;
  isFavorite: boolean;
  onPress: () => void;
  onToggleFavorite: () => void;
  /** true면 flexWrap 컨테이너(즐겨찾기 섹션)용 고정 비율 너비, false면 FlatList numColumns 행용 flex:1 */
  fixedWidth?: boolean;
};

function RouteButton({
  routeNo,
  isSelected,
  isFavorite,
  onPress,
  onToggleFavorite,
  fixedWidth = false,
}: RouteButtonProps) {
  return (
    <View style={[styles.routeButtonWrapper, fixedWidth && styles.routeButtonWrapperFixed]}>
      <Pressable
        style={[styles.routeButton, isSelected && styles.routeButtonSelected]}
        onPress={onPress}
      >
        <Text
          style={[styles.routeButtonText, isSelected && styles.routeButtonTextSelected]}
          numberOfLines={1}
        >
          {routeNo}
        </Text>
      </Pressable>
      <Pressable style={styles.favoriteBadge} onPress={onToggleFavorite} hitSlop={8}>
        <Star
          size={14}
          color={isFavorite ? '#f59e0b' : '#d1d5db'}
          fill={isFavorite ? '#f59e0b' : 'transparent'}
        />
      </Pressable>
    </View>
  );
}

/**
 * 노선 번호를 그리드로 보여주는 바텀시트.
 * '실시간 위치 조회' / '노선 경로 조회' 탭이 이 컴포넌트를 공유해서 쓰고,
 * routes와 선택 콜백만 다르게 넘긴다. 타이틀은 TopBar가 담당하므로 여기서는 그리지 않는다.
 * 즐겨찾기한 노선은 리스트 상단(ListHeaderComponent)에 별도 섹션으로 모아서 보여준다.
 */
const RouteSelectSheet = forwardRef<RouteSelectSheetHandle, RouteSelectSheetProps>(
  ({ routes, selectedRoutes, onToggleRoute, onChangeIndex, favorites, onToggleFavorite }, ref) => {
    const snapPoints = useMemo(() => ROUTE_SHEET_SNAP_POINTS, []);
    const flatListRef = useRef<BottomSheetFlatListMethods>(null);
    // 직전 index를 기억해뒀다가, '닫힘(-1) → 열림'으로 바뀌는 순간(재오픈)만 감지하기 위함.
    const prevIndexRef = useRef(-1);

    const favoriteRoutes = useMemo(
      () => routes.filter((routeNo) => favorites.includes(routeNo)),
      [routes, favorites]
    );

    // 시트가 닫혀있다가 다시 열릴 때, 이미 선택된 노선이 있으면 그 위치로 스크롤해서 보여준다.
    const handleChange = useCallback(
      (index: number) => {
        const wasClosed = prevIndexRef.current === -1;
        prevIndexRef.current = index;
        onChangeIndex?.(index);

        if (wasClosed && index >= 0 && selectedRoutes.length > 0) {
          const targetIndex = routes.indexOf(selectedRoutes[0]);
          const routesLength = routes.length;

          // 범위를 벗어난 인덱스로 스크롤하면 크래시(Invariant Violation)가 나므로 미리 확인한다.
          if (targetIndex >= 0 && targetIndex < routesLength) {
            // 시트 애니메이션/레이아웃이 안정되길 살짝 기다린 뒤 스크롤한다.
            setTimeout(() => {
              try {
                if (targetIndex < routesLength) {
                  flatListRef.current?.scrollToIndex({
                    index: targetIndex,
                    animated: true,
                    viewPosition: 0.3,
                  });
                }
              } catch {
                // 그 사이 목록이 바뀌었거나 레이아웃이 아직 안 잡혔으면 조용히 무시한다.
              }
            }, 150);
          }
        }
      },
      [onChangeIndex, routes, selectedRoutes]
    );

    const handleScrollToIndexFailed = useCallback(
      (info: { index: number }) => {
        // 아직 측정 안 된 항목으로 스크롤하려 하면 실패할 수 있다 - 범위 안일 때만 재시도한다.
        if (info.index >= routes.length) return;

        setTimeout(() => {
          try {
            if (info.index < routes.length) {
              flatListRef.current?.scrollToIndex({
                index: info.index,
                animated: true,
                viewPosition: 0.3,
              });
            }
          } catch {
            // 재시도도 실패하면 스크롤은 포기하고 시트는 정상적으로 계속 쓸 수 있게 둔다.
          }
        }, 300);
      },
      [routes]
    );

    return (
      <BottomSheet
        ref={ref}
        index={-1}
        snapPoints={snapPoints}
        enablePanDownToClose
        enableDynamicSizing={false}
        onChange={handleChange}
      >
        <BottomSheetFlatList
          ref={flatListRef}
          data={routes}
          keyExtractor={(item) => item}
          numColumns={3}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          onScrollToIndexFailed={handleScrollToIndexFailed}
          ListHeaderComponent={
            favoriteRoutes.length > 0 ? (
              <>
                <Text style={styles.sectionTitle}>즐겨찾기</Text>
                <View style={styles.favoriteGrid}>
                  {favoriteRoutes.map((routeNo) => (
                    <RouteButton
                      key={`fav-${routeNo}`}
                      routeNo={routeNo}
                      isSelected={selectedRoutes.includes(routeNo)}
                      isFavorite
                      onPress={() => onToggleRoute(routeNo)}
                      onToggleFavorite={() => onToggleFavorite(routeNo)}
                      fixedWidth
                    />
                  ))}
                </View>
                <Text style={styles.sectionTitle}>전체 노선</Text>
              </>
            ) : null
          }
          renderItem={({ item }) => (
            <RouteButton
              routeNo={item}
              isSelected={selectedRoutes.includes(item)}
              isFavorite={favorites.includes(item)}
              onPress={() => onToggleRoute(item)}
              onToggleFavorite={() => onToggleFavorite(item)}
            />
          )}
        />
      </BottomSheet>
    );
  }
);

RouteSelectSheet.displayName = 'RouteSelectSheet';

export default RouteSelectSheet;

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 24,
  },
  row: {
    gap: 10,
    marginBottom: 10,
  },
  sectionTitle: {
    fontFamily: FONT_EXTRA_BOLD,
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 10,
    marginTop: 4,
  },
  favoriteGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  routeButtonWrapper: {
    flex: 1,
    position: 'relative',
  },
  routeButtonWrapperFixed: {
    flex: 0,
    width: '31%',
  },
  routeButton: {
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#d1d5db',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  routeButtonSelected: {
    backgroundColor: '#9ca3af',
    borderColor: '#9ca3af',
  },
  routeButtonText: {
    fontFamily: FONT_EXTRA_BOLD,
    fontSize: 15,
    color: '#111827',
  },
  routeButtonTextSelected: {
    color: '#ffffff',
  },
  favoriteBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
