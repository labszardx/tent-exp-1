import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { LeafIcon } from './icons';
import { theme, colors, radii, spacing } from '../../theme/tokens';

interface Props {
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
  ctaLabel?: string;
  onCta?: () => void;
  testID?: string;
}

export function EmptyState({ icon, title, subtitle, ctaLabel, onCta, testID }: Props) {
  return (
    <View style={styles.wrap} testID={testID}>
      <View style={styles.iconWrap}>{icon ?? <LeafIcon size={48} color={colors.gray500} />}</View>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {ctaLabel && onCta ? (
        <Pressable onPress={onCta} style={styles.cta} accessibilityRole="button" accessibilityLabel={ctaLabel} testID={testID ? `${testID}-cta` : undefined}>
          <Text style={styles.ctaText}>{ctaLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', padding: spacing[8] },
  iconWrap: { marginBottom: spacing[4], opacity: 0.7 },
  title: { color: theme.text, fontSize: 17, fontWeight: '600', textAlign: 'center' },
  subtitle: { color: theme.textMuted, fontSize: 14, marginTop: 6, textAlign: 'center', maxWidth: 280, lineHeight: 20 },
  cta: { marginTop: spacing[5], backgroundColor: colors.primary600, paddingHorizontal: 20, paddingVertical: 12, borderRadius: radii.full },
  ctaText: { color: '#fff', fontWeight: '600', fontSize: 14 },
});
