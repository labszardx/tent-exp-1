import React from 'react';
import { Text, StyleSheet, TextProps } from 'react-native';
import { theme } from '../../theme/tokens';
import { formatAmount, amountA11y } from '../../utils/currency';

interface Props extends Omit<TextProps, 'children'> {
  amount: number;
  currency?: string;
  semantic?: boolean; // color based on sign
  size?: 'sm' | 'base' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
  bold?: boolean;
  muted?: boolean;
}

const SIZE_MAP = { sm: 13, base: 15, md: 17, lg: 20, xl: 24, '2xl': 30, '3xl': 38 };

export function AmountText({ amount, currency = '₹', semantic = false, size = 'base', bold = false, muted = false, style, ...rest }: Props) {
  let color = theme.text;
  if (muted) color = theme.textMuted;
  if (semantic) {
    if (amount > 0.005) color = theme.positive;
    else if (amount < -0.005) color = theme.negative;
    else color = theme.textMuted;
  }
  return (
    <Text
      accessibilityLabel={amountA11y(amount)}
      style={[
        styles.base,
        { fontSize: SIZE_MAP[size], color, fontWeight: bold ? '700' : '500' },
        style,
      ]}
      {...rest}
    >
      {formatAmount(amount, currency)}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    fontVariant: ['tabular-nums'],
  },
});
