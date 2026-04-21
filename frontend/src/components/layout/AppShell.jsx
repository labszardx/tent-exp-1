import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import BottomNav from './BottomNav';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { OfflineBanner } from '../ui/OfflineBanner';
import { AddExpenseDrawer } from '../expense/AddExpenseDrawer';

export default function AppShell() {
  const location = useLocation();

  return (
    <div className="flex h-full min-h-screen bg-background">
      <OfflineBanner />

      {/* Desktop sidebar — ≥1024px */}
      <Sidebar />

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-h-screen lg:ml-60">
        {/* Mobile top bar */}
        <TopBar />

        {/* Page content */}
        <main className="flex-1 overflow-y-auto pb-20 lg:pb-6">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0, 0, 0.2, 1] }}
            className="h-full"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      {/* Mobile bottom nav — <1024px */}
      <BottomNav />

      {/* Global Add Expense Drawer */}
      <AddExpenseDrawer />
    </div>
  );
}
