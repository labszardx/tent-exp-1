import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { theme, colors, radii, spacing } from '../../theme/tokens';

interface Props {
  title?: string;
  message: string;
  onRetry?: () => void;
  testID?: string;
}

export function ErrorState({ title = "Couldn't reach the campsite", message, onRetry, testID }: Props) {
  return (
    <View style={styles.wrap} testID={testID}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.msg}>{message}</Text>
      {onRetry ? (
        <Pressable onPress={onRetry} style={styles.cta} testID={testID ? `${testID}-retry` : undefined}>
          <Text style={styles.ctaText}>Try again</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', padding: spacing[6] },
  title: { color: theme.text, fontSize: 16, fontWeight: '600' },
  msg: { color: theme.textMuted, fontSize: 14, marginTop: 6, textAlign: 'center' },
  cta: { marginTop: spacing[4], paddingHorizontal: 18, paddingVertical: 10, borderRadius: radii.full, borderWidth: 1, borderColor: colors.gray700 },
  ctaText: { color: theme.text, fontWeight: '600' },
});
