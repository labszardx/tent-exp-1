import { motion } from 'framer-motion';
import { PlusStakeIcon } from './icons';

export const FAB = ({ onClick, label = 'Tent it', className = '' }) => (
  <motion.button
    initial={{ scale: 0, opacity: 0 }}
    animate={{ scale: 1, opacity: 1 }}
    transition={{ type: 'spring', damping: 18, stiffness: 200 }}
    whileHover={{ scale: 1.07 }}
    whileTap={{  scale: 0.93  }}
    onClick={() => {
      if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(10);
      onClick?.();
    }}
    aria-label={label}
    className={`fixed z-40 bottom-20 right-4 md:hidden
      w-14 h-14 rounded-full bg-primary text-primary-foreground
      flex items-center justify-center shadow-glow-primary
      focus-visible:ring-2 focus-visible:ring-ring no-select ${className}`}
  >
    <PlusStakeIcon size={22} />
  </motion.button>
);
