import React, { forwardRef, useImperativeHandle, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Star, X } from 'lucide-react-native';
import type BottomSheet from '@gorhom/bottom-sheet';

import { FONT_EXTRA_BOLD } from '../constants/fonts';

export type RouteSelectSheetHandle = BottomSheet;
export const ROUTE_SHEET_SNAP_POINTS = ['20%', '25%', '45%', '35%', '40%', '30%', '50%', '55%', '60%', '65%', '70%', '75%', '80%', '85%', '88.15%'];

type RouteSelectSheetProps = {
  routes: string[];
  selectedRoutes: string[];
  onToggleRoute: (routeNo: string) => void;
  onChangeIndex?: (index: number) => void;
  favorites: string[];
  onToggleFavorite: (routeNo: string) => void;
};

const RouteSelectSheet = forwardRef<RouteSelectSheetHandle, RouteSelectSheetProps>(
  ({ routes, selectedRoutes, onToggleRoute, onChangeIndex, favorites, onToggleFavorite }, ref) => {
    const [isOpen, setIsOpen] = useState(false);
    const favoriteRoutes = routes.filter((routeNo) => favorites.includes(routeNo));

    useImperativeHandle(ref, () => ({
      snapToIndex: () => {
        setIsOpen(true);
        onChangeIndex?.(2);
      },
      close: () => {
        setIsOpen(false);
        onChangeIndex?.(-1);
      },
    } as unknown as BottomSheet), [onChangeIndex]);

    if (!isOpen) return null;

    const renderRoute = (routeNo: string) => {
      const isSelected = selectedRoutes.includes(routeNo);
      const isFavorite = favorites.includes(routeNo);

      return (
        <View key={routeNo} style={styles.routeWrapper}>
          <Pressable
            style={[styles.routeButton, isSelected && styles.routeButtonSelected]}
            onPress={() => onToggleRoute(routeNo)}
          >
            <Text style={[styles.routeText, isSelected && styles.routeTextSelected]}>{routeNo}</Text>
          </Pressable>
          <Pressable
            style={styles.favoriteButton}
            onPress={() => onToggleFavorite(routeNo)}
            accessibilityLabel={`${routeNo}번 즐겨찾기`}
          >
            <Star size={14} color={isFavorite ? '#f59e0b' : '#cbd5e1'} fill={isFavorite ? '#f59e0b' : 'transparent'} />
          </Pressable>
        </View>
      );
    };

    return (
      <View style={styles.overlay} pointerEvents="box-none">
        <Pressable style={styles.backdrop} onPress={() => (ref as React.MutableRefObject<BottomSheet | null>).current?.close()} />
        <View style={styles.panel}>
          <View style={styles.panelHeader}>
            <View>
              <Text style={styles.eyebrow}>ROUTE DIRECTORY</Text>
              <Text style={styles.title}>노선을 선택하세요</Text>
            </View>
            <Pressable
              style={styles.closeButton}
              onPress={() => (ref as React.MutableRefObject<BottomSheet | null>).current?.close()}
              accessibilityLabel="노선 선택 닫기"
            >
              <X size={20} color="#111827" />
            </Pressable>
          </View>
          <View style={styles.divider} />
          <ScrollView
            testID="route-scroll"
            style={styles.routeScroll}
            contentContainerStyle={styles.routeScrollContent}
            showsVerticalScrollIndicator
          >
            {favoriteRoutes.length > 0 && (
              <>
                <Text style={styles.sectionTitle}>즐겨찾기</Text>
                <View style={styles.grid}>{favoriteRoutes.map(renderRoute)}</View>
                <Text style={styles.sectionTitle}>전체 노선</Text>
              </>
            )}
            <View style={styles.grid}>{routes.map(renderRoute)}</View>
          </ScrollView>
        </View>
      </View>
    );
  }
);

RouteSelectSheet.displayName = 'RouteSelectSheet';

export default RouteSelectSheet;

const styles = StyleSheet.create({
  overlay: { position: 'absolute', inset: 0, zIndex: 20, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15, 23, 42, 0.18)' },
  panel: {
    height: '78%',
    maxHeight: '78%',
    overflow: 'hidden',
    backgroundColor: '#fffdf8',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 92,
    shadowColor: '#0f172a',
    shadowOpacity: 0.18,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: -6 },
  },
  panelHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrow: { fontFamily: FONT_EXTRA_BOLD, fontSize: 10, letterSpacing: 1.4, color: '#e11d48', marginBottom: 4 },
  title: { fontFamily: FONT_EXTRA_BOLD, fontSize: 22, color: '#111827' },
  closeButton: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#f1f5f9', alignItems: 'center', justifyContent: 'center' },
  divider: { height: 1, backgroundColor: '#e2e8f0', marginVertical: 16 },
  routeScroll: { flex: 1, minHeight: 0 },
  routeScrollContent: { paddingBottom: 92 },
  sectionTitle: { fontFamily: FONT_EXTRA_BOLD, color: '#64748b', fontSize: 13, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingBottom: 14 },
  routeWrapper: { width: 'calc(20% - 8px)', minWidth: 74, position: 'relative' },
  routeButton: { height: 48, borderRadius: 14, borderWidth: 1.5, borderColor: '#cbd5e1', alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffffff' },
  routeButtonSelected: { backgroundColor: '#111827', borderColor: '#111827' },
  routeText: { fontFamily: FONT_EXTRA_BOLD, fontSize: 15, color: '#1e293b' },
  routeTextSelected: { color: '#ffffff' },
  favoriteButton: { position: 'absolute', right: -5, top: -7, width: 22, height: 22, borderRadius: 11, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e2e8f0', alignItems: 'center', justifyContent: 'center' },
});
