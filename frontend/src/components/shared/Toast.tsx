import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useUIStore } from '../../stores/uiStore';
import { theme, colors, radii, spacing } from '../../theme/tokens';

export function Toast() {
  const toast = useUIStore((s) => s.toast);
  const clear = useUIStore((s) => s.clearToast);
  if (!toast) return null;
  const bg =
    toast.kind === 'success' ? colors.primary700 :
    toast.kind === 'error' ? colors.negative : colors.surfaceDark3;
  return (
    <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(180)} pointerEvents="box-none" style={styles.wrap}>
      <Pressable onPress={clear} style={[styles.toast, { backgroundColor: bg }]} testID="toast">
        <Text style={styles.text}>{toast.text}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', top: 60, left: 0, right: 0, alignItems: 'center', zIndex: 999 },
  toast: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: radii.full, shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 6, maxWidth: '92%' },
  text: { color: '#fff', fontSize: 14, fontWeight: '600' },
});
