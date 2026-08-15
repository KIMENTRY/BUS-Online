import React, { forwardRef, useMemo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import BottomSheet, { BottomSheetFlatList } from '@gorhom/bottom-sheet';

import { FONT_EXTRA_BOLD } from '../constants/fonts';

export type RouteSelectSheetHandle = BottomSheet;

type RouteSelectSheetProps = {
  routes: string[];
  /** 현재 선택된 노선 번호 목록. 지금은 단일 선택만 쓰지만, 배열로 두어 다중 선택으로 쉽게 확장할 수 있다. */
  selectedRoutes: string[];
  onToggleRoute: (routeNo: string) => void;
  onChangeIndex?: (index: number) => void;
};

/**
 * 노선 번호를 그리드로 보여주는 바텀시트.
 * '실시간 위치 조회' / '노선 경로 조회' 탭이 이 컴포넌트를 공유해서 쓰고,
 * routes와 선택 콜백만 다르게 넘긴다. 타이틀은 TopBar가 담당하므로 여기서는 그리지 않는다.
 */
const RouteSelectSheet = forwardRef<RouteSelectSheetHandle, RouteSelectSheetProps>(
  ({ routes, selectedRoutes, onToggleRoute, onChangeIndex }, ref) => {
    // 스냅 지점을 촘촘하게 둬서 자유롭게 조절하는 느낌을 준다.
    // 가장 작은 지점을 화면의 20%(1/5)로 잡아서, 그보다 더 아래로 끌면
    // enablePanDownToClose에 의해 시트가 자동으로 닫히도록 한다.
    const snapPoints = useMemo(
      () => ['20%', '25%', '45%', '35%', '40%', '30%', '50%', '55%', '60%', '65%', '70%', '75%', '80%', '85%', '88.15%'],
      []
    );

    return (
      <BottomSheet
        ref={ref}
        index={-1}
        snapPoints={snapPoints}
        enablePanDownToClose
        enableDynamicSizing={false}
        onChange={onChangeIndex}
      >
        <BottomSheetFlatList
          data={routes}
          keyExtractor={(item) => item}
          numColumns={3}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const isSelected = selectedRoutes.includes(item);
            return (
              <Pressable
                style={[styles.routeButton, isSelected && styles.routeButtonSelected]}
                onPress={() => onToggleRoute(item)}
              >
                <Text
                  style={[styles.routeButtonText, isSelected && styles.routeButtonTextSelected]}
                  numberOfLines={1}
                >
                  {item}
                </Text>
              </Pressable>
            );
          }}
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
  routeButton: {
    flex: 1,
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
});
