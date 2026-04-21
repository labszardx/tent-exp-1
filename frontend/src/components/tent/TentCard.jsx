import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TentIcon, MembersIcon } from '../ui/icons';
import { AmountText } from '../ui/AmountText';
import { VOCAB } from '../../theme/vocabulary';
import { formatRupees } from '../../utils/currency';
import { formatDistanceToNow } from 'date-fns';

export const TentCard = ({ group, balance = 0, lastActivity, index = 0 }) => {
  const navigate = useNavigate();
  const memberCount = group.members?.length ?? 0;
  const lastTime = lastActivity
    ? formatDistanceToNow(new Date(lastActivity), { addSuffix: true })
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: index * 0.05 }}
      whileHover={{ y: -2, transition: { duration: 0.15 } }}
      onClick={() => navigate(`/tents/${group.id}`)}
      className="bg-card border border-border rounded-2xl p-4 cursor-pointer
        hover:shadow-elevated hover:border-primary/20 transition-all duration-200
        active:scale-[0.99]"
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
            <TentIcon size={18} className="text-primary" />
          </div>
          <div className="min-w-0">
            <h3 className="font-heading text-base font-semibold text-foreground truncate">
              {group.name}
            </h3>
            <div className="flex items-center gap-1 mt-0.5">
              <MembersIcon size={12} className="text-muted-foreground" />
              <span className="text-xs text-muted-foreground">
                {memberCount} {VOCAB.members.toLowerCase()}
              </span>
              {lastTime && (
                <>
                  <span className="text-xs text-muted-foreground">·</span>
                  <span className="text-xs text-muted-foreground">{lastTime}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Balance */}
        <div className="text-right flex-shrink-0">
          <AmountText amount={balance} size="lg" showSign />
          <p className="text-xs text-muted-foreground mt-0.5">
            {balance > 0 ? VOCAB.balancePositive :
             balance < 0 ? VOCAB.balanceNegative :
             VOCAB.balanced}
          </p>
        </div>
      </div>
    </motion.div>
  );
};
