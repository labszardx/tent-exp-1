import { VOCAB } from '../../theme/vocabulary';
import { formatRupees } from '../../utils/currency';
import { getCategoryIcon } from '../../utils/categoryMatcher';
import { TentAvatar } from '../ui/TentAvatar';
import { AmountText } from '../ui/AmountText';

const CATEGORY_BADGE = {
  FOOD:          'bg-amber-500/10  text-amber-500',
  TRAVEL:        'bg-sky-500/10    text-sky-500',
  ACCOMMODATION: 'bg-emerald-500/10 text-emerald-500',
  UTILITY:       'bg-violet-500/10 text-violet-500',
  HOUSEHOLD:     'bg-green-500/10  text-green-500',
  PETROL:        'bg-rose-500/10   text-rose-500',
  SETTLEMENT:    'bg-primary/10    text-primary',
  OTHER:         'bg-muted         text-muted-foreground',
};

export const ExpenseCard = ({ transaction, members = [], currentUserId }) => {
  const payer   = members.find(m => m.userId === transaction.paidBy);
  const myShare = transaction.splits?.find(s => s.userId === currentUserId)?.amount ?? 0;
  const isPayer = transaction.paidBy === currentUserId;
  const isSettlement = transaction.type === 'SETTLEMENT';

  const date = new Date(transaction.createdAt);
  const dateStr = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

  return (
    <div className="flex items-start gap-3 px-4 py-3.5 hover:bg-muted/30
      transition-colors duration-150 cursor-default">
      {/* Category icon */}
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0
        text-base ${CATEGORY_BADGE[transaction.category] ?? CATEGORY_BADGE.OTHER}`}>
        {getCategoryIcon(transaction.category)}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">{transaction.description}</p>
        <div className="flex items-center gap-1.5 mt-0.5">
          <TentAvatar name={payer?.name ?? 'Unknown'} size="xs" />
          <span className="text-xs text-muted-foreground">
            {isPayer ? 'You paid' : `${payer?.name ?? 'Someone'} paid`}
          </span>
          <span className="text-xs text-muted-foreground">· {dateStr}</span>
        </div>
        {!isSettlement && myShare > 0 && (
          <p className="text-xs text-muted-foreground mt-0.5 font-tabular">
            your share: {formatRupees(myShare)}
          </p>
        )}
      </div>

      {/* Amount */}
      <div className="text-right flex-shrink-0">
        <p className="text-sm font-medium font-tabular text-foreground">
          {formatRupees(transaction.amount)}
        </p>
        {!isSettlement && (
          <p className={`text-xs font-tabular mt-0.5 ${
            isPayer ? 'text-positive' : 'text-negative'}`}>
            {isPayer ? `you lent ${formatRupees(transaction.amount - myShare)}`
                     : `you owe ${formatRupees(myShare)}`}
          </p>
        )}
      </div>
    </div>
  );
};
