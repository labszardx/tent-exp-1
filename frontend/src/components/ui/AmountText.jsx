import { ariaAmount, formatRupees } from '../../utils/currency';

const sizeMap = {
  xs:   'text-xs  font-tabular',
  sm:   'text-sm  font-tabular',
  base: 'text-base font-tabular',
  lg:   'text-lg  font-tabular font-medium',
  xl:   'text-xl  font-tabular font-semibold',
  '2xl':'text-2xl font-tabular font-semibold font-heading',
  '3xl':'text-3xl font-tabular font-bold   font-heading',
};

/**
 * AmountText — always font-tabular, colored by sign.
 * amount: raw rupee value (number)
 */
export const AmountText = ({
  amount,
  currency = '₹',
  size = 'base',
  showSign = false,
  className = '',
  'aria-label': ariaLabel,
}) => {
  const num = Number(amount);
  const color =
    num > 0 ? 'text-positive' :
    num < 0 ? 'text-negative' :
    'text-muted-foreground';

  const display = formatRupees(num, currency);
  const sign = showSign && num > 0 ? '+' : '';

  return (
    <span
      className={`${sizeMap[size] ?? sizeMap.base} ${color} ${className}`}
      aria-label={ariaLabel ?? `${sign}${display}`}
      role="text"
    >
      {sign}{display}
    </span>
  );
};
