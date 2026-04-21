import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme, colors } from '../../theme/tokens';
import { TentIcon } from './icons';

interface Props {
  name?: string;
  size?: number;
  bg?: string;
  testID?: string;
}

export function Avatar({ name, size = 40, bg, testID }: Props) {
  const initials = (name || '?')
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() ?? '')
    .join('');
  const background = bg ?? colors.primary900;
  return (
    <View
      testID={testID}
      style={[
        styles.wrap,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: background },
      ]}
    >
      <View style={[StyleSheet.absoluteFill, styles.center, { opacity: 0.25 }]}>
        <TentIcon size={size * 0.7} color={colors.primary200} strokeWidth={1.2} />
      </View>
      <Text style={[styles.initials, { fontSize: size * 0.36 }]}>{initials || '·'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  center: { alignItems: 'center', justifyContent: 'center' },
  initials: { color: theme.text, fontWeight: '700', letterSpacing: 0.5 },
});
