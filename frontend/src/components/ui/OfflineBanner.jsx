import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { COPY } from '../../theme/vocabulary';

export const OfflineBanner = () => {
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const handleOnline  = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online',  handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online',  handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <AnimatePresence>
      {isOffline && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0,   opacity: 1 }}
          exit={  { y: -40, opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed top-0 left-0 right-0 z-50 bg-warning text-background
            text-sm font-medium text-center py-2 px-4"
        >
          {COPY.offline}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
