import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '../ui/drawer';
import { Button } from '../ui/button';
import { CategoryPicker } from './CategoryPicker';
import { SplitSelector } from './SplitSelector';
import { VOCAB, COPY } from '../../theme/vocabulary';
import { matchCategory } from '../../utils/categoryMatcher';
import { toPaise, formatRupees } from '../../utils/currency';
import { useGroups } from '../../hooks/useGroups';
import { useCreateTransaction } from '../../hooks/useTransactions';
import useAuthStore from '../../stores/authStore';
import useUiStore from '../../stores/uiStore';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { ChevronDown } from 'lucide-react';
import { MOCK_GROUPS } from '../../utils/mockData';

const NUMPAD = [
  '1','2','3','4','5','6','7','8','9','.','0','⌫',
];

export const AddExpenseDrawer = () => {
  const { addExpenseDrawerOpen, addExpenseDefaultGroupId, closeAddExpense } = useUiStore();
  const { user } = useAuthStore();
  const { data: groupsData } = useGroups();
  const groups = groupsData ?? MOCK_GROUPS;

  // Form state
  const [amountStr, setAmountStr] = useState('');
  const [desc, setDesc] = useState('');
  const [category, setCategory] = useState('OTHER');
  const [groupId, setGroupId] = useState(addExpenseDefaultGroupId ?? '');
  const [paidBy, setPaidBy] = useState(user?.id ?? '');
  const [selectedIds, setSelectedIds] = useState([]);
  const [splits, setSplits] = useState([]);

  const currentGroup = groups.find(g => g.id === groupId);
  const members = currentGroup?.members ?? [];
  const totalPaise = toPaise(parseFloat(amountStr) || 0);
  // For display and split calculations, work in rupees internally
  const totalAmount = parseFloat(amountStr) || 0;

  const { mutate: createTxn, isPending } = useCreateTransaction(groupId);

  // Sync groupId from store
  useEffect(() => {
    if (addExpenseDefaultGroupId) setGroupId(addExpenseDefaultGroupId);
    else if (groups.length > 0 && !groupId) setGroupId(groups[0].id);
  }, [addExpenseDefaultGroupId, groups]);

  // Default: select all members
  useEffect(() => {
    if (members.length > 0) {
      setSelectedIds(members.map(m => m.userId));
    }
  }, [members.map(m => m.userId).join(',')]);

  // Auto-detect category
  useEffect(() => {
    if (desc) setCategory(matchCategory(desc));
  }, [desc]);

  // Reset on close
  const handleClose = useCallback(() => {
    closeAddExpense();
    setTimeout(() => {
      setAmountStr(''); setDesc(''); setCategory('OTHER');
      setGroupId(addExpenseDefaultGroupId ?? groups[0]?.id ?? '');
      setPaidBy(user?.id ?? '');
    }, 300);
  }, [closeAddExpense, addExpenseDefaultGroupId, groups, user]);

  const handleNumpad = (key) => {
    if (key === '⌫') {
      setAmountStr(p => p.slice(0, -1));
      return;
    }
    if (key === '.' && amountStr.includes('.')) return;
    // Max 2 decimal places
    if (amountStr.includes('.')) {
      const dec = amountStr.split('.')[1];
      if (dec && dec.length >= 2) return;
    }
    if (amountStr === '' && key === '.') { setAmountStr('0.'); return; }
    setAmountStr(p => p + key);
  };

  const canSubmit =
    totalPaise > 0 &&
    desc.trim() &&
    groupId &&
    splits.length > 0 &&
    !isPending;

  const handleSubmit = () => {
    if (!canSubmit) return;
    const payload = {
      groupId,
      description: desc.trim(),
      amount: totalAmount,
      category,
      paidBy,
      type: 'EXPENSE',
      splits: splits.map(s => ({ userId: s.userId, amount: s.amount / 100 })),
    };
    createTxn(payload, { onSuccess: handleClose });
  };

  return (
    <Drawer open={addExpenseDrawerOpen} onOpenChange={(v) => !v && handleClose()}>
      <DrawerContent className="max-h-[92dvh] flex flex-col">
        {/* Header */}
        <DrawerHeader className="border-b border-border pb-3">
          <DrawerTitle className="font-heading text-lg">{VOCAB.addExpense}</DrawerTitle>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto">
          {/* Amount display */}
          <div className="flex flex-col items-center py-6 px-4">
            <div className="flex items-start gap-1">
              <span className="text-2xl font-heading text-muted-foreground mt-2">₹</span>
              <span className="text-5xl font-heading font-bold text-foreground font-tabular tracking-tight
                min-w-[80px] text-center">
                {amountStr || '0'}
              </span>
            </div>
            {amountStr && (
              <p className="text-xs text-muted-foreground mt-1">
                {formatRupees(parseFloat(amountStr) || 0)} total
              </p>
            )}
          </div>

          {/* Custom numpad */}
          <div className="grid grid-cols-3 gap-1 px-6 mb-4">
            {NUMPAD.map((key) => (
              <motion.button
                key={key} type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => handleNumpad(key)}
                className={`h-12 rounded-xl text-lg font-medium transition-colors duration-100
                  ${key === '⌫'
                    ? 'bg-muted text-muted-foreground hover:bg-destructive/10 hover:text-destructive'
                    : 'bg-surface-elevated text-foreground hover:bg-muted active:bg-muted'}`}
              >
                {key}
              </motion.button>
            ))}
          </div>

          {/* Form fields */}
          <div className="px-4 space-y-4 pb-4">
            {/* Description */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">What was it for?</label>
              <input
                value={desc}
                onChange={e => setDesc(e.target.value)}
                placeholder="Hotel, dinner, fuel..."
                className="w-full bg-input border border-border rounded-xl px-3.5 py-2.5
                  text-sm text-foreground placeholder:text-muted-foreground
                  focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            {/* Category */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Category</label>
              <CategoryPicker value={category} onChange={setCategory} />
            </div>

            {/* Tent picker */}
            {groups.length > 1 && (
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Which tent?</label>
                <Select value={groupId} onValueChange={setGroupId}>
                  <SelectTrigger className="bg-input border-border">
                    <SelectValue placeholder="Select a tent" />
                  </SelectTrigger>
                  <SelectContent>
                    {groups.map(g => (
                      <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Paid by */}
            {members.length > 0 && (
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Paid by</label>
                <Select value={paidBy} onValueChange={setPaidBy}>
                  <SelectTrigger className="bg-input border-border">
                    <SelectValue placeholder="Who paid?" />
                  </SelectTrigger>
                  <SelectContent>
                    {members.map(m => (
                      <SelectItem key={m.userId} value={m.userId}>
                        {m.userId === user?.id ? `${m.name} (you)` : m.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Split between */}
            {members.length > 0 && (
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                  Split between
                </label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {members.map(m => {
                    const sel = selectedIds.includes(m.userId);
                    return (
                      <button key={m.userId} type="button"
                        onClick={() => setSelectedIds(prev =>
                          sel ? prev.filter(id => id !== m.userId) : [...prev, m.userId]
                        )}
                        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs
                          font-medium border transition-all duration-150
                          ${sel
                            ? 'bg-primary/10 text-primary border-primary/40'
                            : 'bg-muted text-muted-foreground border-border'}`}>
                        <span>{m.name.split(' ')[0]}</span>
                        {sel && <span>✓</span>}
                      </button>
                    );
                  })}
                </div>

                {/* Split method */}
                {selectedIds.length > 0 && totalPaise > 0 && (
                  <SplitSelector
                    totalPaise={totalPaise}
                    members={members}
                    selectedIds={selectedIds}
                    onChange={setSplits}
                  />
                )}
              </div>
            )}
          </div>
        </div>

        {/* Submit */}
        <div className="px-4 py-4 border-t border-border">
          <Button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="w-full h-12 text-base font-semibold"
          >
            {isPending ? 'Tenting...' : VOCAB.addExpense}
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  );
};
