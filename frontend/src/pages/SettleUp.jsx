import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { Share2, Copy, CheckCircle } from 'lucide-react';
import { AmountText } from '../components/ui/AmountText';
import { TentAvatar } from '../components/ui/TentAvatar';
import { Button } from '../components/ui/button';
import { useGroup, useGroupSettlement } from '../hooks/useGroups';
import { useCreateTransaction } from '../hooks/useTransactions';
import useAuthStore from '../stores/authStore';
import { VOCAB, COPY } from '../theme/vocabulary';
import { formatRupees, toPaise } from '../utils/currency';
import { MOCK_GROUPS, MOCK_BALANCES } from '../utils/mockData';

export default function SettleUp() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const { data: groupData }  = useGroup(id);
  const group   = groupData ?? MOCK_GROUPS.find(g => g.id === id) ?? MOCK_GROUPS[0];
  const members = group?.members ?? [];

  const { data: settlement } = useGroupSettlement(id, user?.id);
  const balance  = MOCK_BALANCES[id]?.net ?? 0;
  const breakdown = MOCK_BALANCES[id]?.details ?? [];

  const { mutate: createTxn } = useCreateTransaction(id);
  const [settled, setSettled] = useState([]);
  const [copied, setCopied]   = useState(false);

  const handleRecord = (memberId, amount) => {
    createTxn({
      groupId: id,
      description: 'Settlement',
      amount: toPaise(Math.abs(amount)),
      category: 'SETTLEMENT',
      paidBy: balance < 0 ? user.id : memberId,
      type: 'SETTLEMENT',
      splits: [{ userId: user.id, amount: toPaise(Math.abs(amount)) }],
    }, {
      onSuccess: () => {
        setSettled(p => [...p, memberId]);
        toast.success(COPY.settleDone);
      }
    });
  };

  const shareUrl = `${window.location.origin}/settle?g=${id}&from=${user?.id}&amt=${Math.abs(balance)}`;

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({ title: 'Settle up on Tent', url: shareUrl });
    } else {
      navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success('Link copied!');
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-6">
      {/* Net balance */}
      <div className={`rounded-2xl p-5 mb-6 text-center
        ${balance > 0 ? 'bg-positive/5 border border-positive/20'
        : balance < 0 ? 'bg-negative/5 border border-negative/20'
        : 'bg-muted border border-border'}`}>
        <p className="text-sm text-muted-foreground mb-1">
          {balance > 0 ? VOCAB.balancePositive : balance < 0 ? VOCAB.balanceNegative : VOCAB.balanced}
        </p>
        <AmountText amount={balance} size="3xl" showSign />
        {balance === 0 && (
          <p className="text-sm text-muted-foreground mt-2">{COPY.balanceZero}</p>
        )}
      </div>

      {/* Payment rows */}
      {breakdown.length > 0 && (
        <div className="bg-card border border-border rounded-2xl overflow-hidden mb-6">
          <div className="px-4 py-3 border-b border-border">
            <h2 className="font-heading text-base font-semibold text-foreground">
              {balance < 0 ? 'You should pay' : "You'll receive"}
            </h2>
          </div>

          <div className="divide-y divide-border">
            <AnimatePresence>
              {breakdown
                .filter(item => !settled.includes(item.userId ?? item.name))
                .map((item, i) => (
                  <motion.div
                    key={item.name}
                    initial={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-3 px-4 py-3.5 overflow-hidden"
                  >
                    <TentAvatar name={item.name} size="md" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">{item.name}</p>
                      <AmountText amount={item.amount} size="sm" showSign />
                    </div>
                    <Button
                      size="sm" variant="outline"
                      onClick={() => handleRecord(item.userId ?? item.name, item.amount)}
                      className="text-xs"
                    >
                      Record
                    </Button>
                  </motion.div>
                ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Share button */}
      <Button onClick={handleShare} variant="outline" className="w-full gap-2">
        {copied ? <CheckCircle size={16} className="text-positive" /> : <Share2 size={16} />}
        {copied ? 'Link copied!' : 'Share payment link'}
      </Button>

      <p className="text-xs text-muted-foreground text-center mt-3">
        Share a pre-filled settle link with your tentmates
      </p>
    </div>
  );
}
