import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing } from 'react-native-reanimated';
import { colors, radii } from '../../theme/tokens';

interface Props {
  height?: number;
  width?: number | `${number}%`;
  radius?: number;
  style?: any;
}

export function SkeletonRow({ height = 16, width = '100%', radius = radii.sm, style }: Props) {
  const opacity = useSharedValue(0.4);
  useEffect(() => {
    opacity.value = withRepeat(withTiming(0.9, { duration: 900, easing: Easing.inOut(Easing.ease) }), -1, true);
  }, [opacity]);
  const animStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return (
    <Animated.View
      style={[
        styles.bar,
        { height, width, borderRadius: radius, backgroundColor: colors.gray800 },
        animStyle,
        style,
      ]}
    />
  );
}

export function SkeletonCard({ lines = 3 }: { lines?: number }) {
  return (
    <View style={styles.card}>
      <SkeletonRow height={18} width="60%" />
      <View style={{ height: 10 }} />
      {Array.from({ length: lines - 1 }).map((_, i) => (
        <View key={i}>
          <SkeletonRow height={12} width={i % 2 === 0 ? '85%' : '70%'} />
          <View style={{ height: 8 }} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {},
  card: {
    padding: 16,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceDark2,
    marginVertical: 6,
  },
});
