import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CampfireIcon, TentIcon, CompassIcon, BackpackIcon } from '../ui/icons';
import { VOCAB } from '../../theme/vocabulary';

const NAV_ITEMS = [
  { to: '/home',     icon: CampfireIcon, label: VOCAB.activityFeed },
  { to: '/tents',    icon: TentIcon,     label: VOCAB.groups },
  { to: '/balances', icon: CompassIcon,  label: 'Balances' },
  { to: '/settings', icon: BackpackIcon, label: 'Camp' },
];

export default function BottomNav() {
  return (
    <nav
      role="navigation"
      aria-label="Main navigation"
      className="fixed bottom-0 left-0 right-0 z-40 lg:hidden
        bg-card/95 backdrop-blur-md border-t border-border pb-safe"
    >
      <div className="flex items-stretch h-16">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center justify-center gap-0.5 text-xs no-select
               transition-colors duration-150
               ${isActive
                 ? 'text-primary'
                 : 'text-muted-foreground hover:text-foreground'}`
            }
          >
            {({ isActive }) => (
              <>
                <span className="relative">
                  {isActive && (
                    <motion.span
                      layoutId="bottom-tab-indicator"
                      className="absolute inset-0 -inset-1.5 rounded-full bg-primary/10"
                    />
                  )}
                  <Icon size={20} className="relative z-10" />
                </span>
                <span className="text-xs font-medium leading-none">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
