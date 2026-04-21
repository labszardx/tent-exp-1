import { VOCAB, CATEGORY_LIST } from '../../theme/vocabulary';
import { getCategoryIcon } from '../../utils/categoryMatcher';

const CATEGORY_COLORS = {
  FOOD:          'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-400/30',
  TRAVEL:        'bg-sky-500/10   text-sky-600   dark:text-sky-400   border-sky-400/30',
  ACCOMMODATION: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-400/30',
  UTILITY:       'bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-400/30',
  HOUSEHOLD:     'bg-green-500/10 text-green-600 dark:text-green-400 border-green-400/30',
  PETROL:        'bg-rose-500/10  text-rose-600  dark:text-rose-400  border-rose-400/30',
  SETTLEMENT:    'bg-primary/10   text-primary   border-primary/30',
  OTHER:         'bg-muted text-muted-foreground border-border',
};

export const CategoryPicker = ({ value, onChange }) => (
  <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide no-select" role="group"
    aria-label="Expense category">
    {CATEGORY_LIST.map((cat) => {
      const active = value === cat;
      return (
        <button
          key={cat}
          type="button"
          onClick={() => onChange(cat)}
          aria-pressed={active}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium
            border flex-shrink-0 transition-all duration-150
            ${active
              ? CATEGORY_COLORS[cat] + ' shadow-sm'
              : 'bg-muted/50 text-muted-foreground border-border hover:bg-muted'}`}
        >
          <span>{getCategoryIcon(cat)}</span>
          <span>{VOCAB.categories[cat]}</span>
        </button>
      );
    })}
  </div>
);
