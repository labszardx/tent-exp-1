import React from 'react';
import { Pressable, StyleSheet, View, AccessibilityInfo } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { PlusStakeIcon } from './icons';
import { colors, radii } from '../../theme/tokens';

interface Props {
  onPress: () => void;
  testID?: string;
  label?: string;
  bottom?: number;
}

export function FAB({ onPress, testID = 'fab-add', label = 'Tent it', bottom = 88 }: Props) {
  const scale = useSharedValue(0);
  React.useEffect(() => {
    scale.value = withSpring(1, { damping: 14, stiffness: 180 });
  }, [scale]);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handle = () => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onPress();
  };

  return (
    <Animated.View style={[styles.wrap, { bottom }, animStyle]} pointerEvents="box-none">
      <Pressable
        onPress={handle}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint="Add a new expense"
        testID={testID}
        style={({ pressed }) => [styles.btn, pressed && { transform: [{ scale: 0.94 }] }]}
      >
        <PlusStakeIcon size={26} color="#fff" strokeWidth={2.5} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', right: 20, zIndex: 20 },
  btn: {
    width: 58, height: 58, borderRadius: radii.full,
    backgroundColor: colors.primary600,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: colors.primary700, shadowOpacity: 0.5, shadowRadius: 14, shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
});
