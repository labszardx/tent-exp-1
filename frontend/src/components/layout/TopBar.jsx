import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { VOCAB, COPY } from '../../theme/vocabulary';
import useUiStore from '../../stores/uiStore';
import { PlusStakeIcon, TentIcon } from '../ui/icons';

const PAGE_TITLES = {
  '/home':     VOCAB.activityFeed,
  '/tents':    VOCAB.groups,
  '/balances': 'Balances',
  '/settings': 'Camp',
};

export default function TopBar() {
  const location  = useLocation();
  const navigate  = useNavigate();
  const { openAddExpense } = useUiStore();

  const isRoot = Object.keys(PAGE_TITLES).includes(location.pathname);
  const title  = PAGE_TITLES[location.pathname] ??
    (location.pathname.includes('trail-map') ? VOCAB.insights :
     location.pathname.includes('settle')    ? VOCAB.settleUp :
     location.pathname.includes('members')   ? VOCAB.members :
     location.pathname.includes('/new')       ? VOCAB.createGroup :
     VOCAB.group);

  return (
    <header className="sticky top-0 z-30 lg:hidden flex items-center justify-between
      px-4 h-14 bg-card/95 backdrop-blur-md border-b border-border">

      {/* Left: back or logo */}
      {isRoot ? (
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
            <TentIcon size={13} color="white" />
          </div>
          <span className="font-heading font-semibold text-base text-foreground">Tent</span>
        </div>
      ) : (
        <button
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="flex items-center gap-1 text-sm text-muted-foreground
            hover:text-foreground transition-colors duration-150 -ml-1"
        >
          <ChevronLeft size={18} />
          <span>Back</span>
        </button>
      )}

      {/* Center title (non-root) */}
      {!isRoot && (
        <h1 className="absolute left-1/2 -translate-x-1/2 font-heading font-semibold
          text-base text-foreground truncate max-w-[180px]">{title}</h1>
      )}

      {/* Right: add button */}
      {isRoot && (
        <button
          onClick={() => openAddExpense()}
          aria-label={VOCAB.addExpense}
          className="w-8 h-8 rounded-full bg-primary flex items-center justify-center
            text-primary-foreground hover:bg-primary/90 transition-colors duration-150"
        >
          <PlusStakeIcon size={14} />
        </button>
      )}
    </header>
  );
}
