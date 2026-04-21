import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CampfireIcon, TentIcon, CompassIcon, BackpackIcon, PlusStakeIcon } from '../ui/icons';
import { TentAvatar } from '../ui/TentAvatar';
import { VOCAB } from '../../theme/vocabulary';
import useAuthStore from '../../stores/authStore';
import useUiStore from '../../stores/uiStore';
import { Button } from '../ui/button';

const NAV_ITEMS = [
  { to: '/home',     icon: CampfireIcon, label: VOCAB.activityFeed },
  { to: '/tents',    icon: TentIcon,     label: VOCAB.groups },
  { to: '/balances', icon: CompassIcon,  label: 'Balances' },
  { to: '/settings', icon: BackpackIcon, label: 'Camp' },
];

export default function Sidebar() {
  const { user } = useAuthStore();
  const { openAddExpense } = useUiStore();

  return (
    <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-60 z-30
      flex-col bg-card border-r border-border">

      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-border">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
          <TentIcon size={16} color="white" />
        </div>
        <span className="font-heading text-lg font-semibold text-foreground">Tent</span>
      </div>

      {/* Nav items */}
      <nav className="flex-1 py-4 space-y-0.5 px-3" aria-label="Sidebar navigation">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm
               transition-colors duration-150 no-select
               ${isActive
                 ? 'bg-primary/10 text-primary font-medium'
                 : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="sidebar-indicator"
                    className="absolute left-0 top-1 bottom-1 w-0.5 rounded-full bg-primary"
                  />
                )}
                <Icon size={18} />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Tent it CTA */}
      <div className="px-4 pb-4">
        <Button
          onClick={() => openAddExpense()}
          className="w-full gap-2 font-semibold"
        >
          <PlusStakeIcon size={16} />
          {VOCAB.addExpense}
        </Button>
      </div>

      {/* User profile */}
      {user && (
        <div className="flex items-center gap-3 px-4 py-4 border-t border-border">
          <TentAvatar name={user.name} userId={user.id} size="sm" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user.name}</p>
            <p className="text-xs text-muted-foreground truncate">{user.email}</p>
          </div>
        </div>
      )}
    </aside>
  );
}
