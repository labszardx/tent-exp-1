import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeInDown, FadeOutUp } from 'react-native-reanimated';
import { useUIStore } from '../../stores/uiStore';
import { colors } from '../../theme/tokens';

export function OfflineBanner() {
  const offline = useUIStore((s) => s.isOffline);
  if (!offline) return null;
  return (
    <Animated.View entering={FadeInDown} exiting={FadeOutUp} style={styles.wrap}>
      <View style={styles.pill}>
        <Text style={styles.text}>Off the grid · changes will sync when you're back</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', top: 8, left: 0, right: 0, alignItems: 'center', zIndex: 50 },
  pill: { backgroundColor: colors.negative, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999 },
  text: { color: '#fff', fontSize: 12, fontWeight: '600' },
});
