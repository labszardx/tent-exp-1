import { AmountText } from '../ui/AmountText';
import { TentAvatar } from '../ui/TentAvatar';
import { VOCAB } from '../../theme/vocabulary';
import { formatRupees } from '../../utils/currency';

export const BalanceSummary = ({ netBalance, breakdown = [], className = '' }) => {
  return (
    <div className={`bg-card border border-border rounded-2xl overflow-hidden ${className}`}>
      {/* Net */}
      <div className={`px-4 py-4 ${
        netBalance > 0 ? 'bg-positive/5' :
        netBalance < 0 ? 'bg-negative/5' : 'bg-muted/20'}`}>
        <p className="text-xs font-medium text-muted-foreground mb-1">
          {netBalance > 0 ? VOCAB.balancePositive :
           netBalance < 0 ? VOCAB.balanceNegative :
           VOCAB.balanced}
        </p>
        <AmountText
          amount={netBalance}
          size="2xl"
          showSign
          aria-label={`Net balance: ${netBalance > 0 ? '+' : ''}${formatRupees(netBalance)}`}
        />
      </div>

      {/* Breakdown */}
      {breakdown.length > 0 && (
        <div className="divide-y divide-border">
          {breakdown.map((item, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-2.5">
              <TentAvatar name={item.name} size="sm" />
              <span className="flex-1 text-sm text-foreground">{item.name}</span>
              <div className="text-right">
                <AmountText amount={item.amount} size="sm" showSign />
                <p className="text-xs text-muted-foreground">
                  {item.amount > 0 ? 'owes you' : 'you owe'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
