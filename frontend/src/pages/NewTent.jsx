import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { X, Plus } from 'lucide-react';
import { Button } from '../components/ui/button';
import { TentIcon } from '../components/ui/icons';
import { TentAvatar } from '../components/ui/TentAvatar';
import { useCreateGroup, useAddMembers } from '../hooks/useGroups';
import { authApi } from '../api/auth';
import useAuthStore from '../stores/authStore';
import { VOCAB } from '../theme/vocabulary';

const STEP_LABELS = ['Name your tent', VOCAB.addMember];

export default function NewTent() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [invitees, setInvitees] = useState([]);
  const [searching, setSearching] = useState(false);
  const [createdGroupId, setCreatedGroupId] = useState(null);

  const { mutate: createGroup, isPending: creating } = useCreateGroup();
  const { mutate: addMembers, isPending: adding } = useAddMembers(createdGroupId);

  const handleAddEmail = async () => {
    if (!emailInput.trim()) return;
    if (invitees.find(i => i.email === emailInput.trim())) {
      toast.error('Already added'); return;
    }
    setSearching(true);
    try {
      const foundUser = await authApi.validateUser(emailInput.trim());
      setInvitees(p => [...p, foundUser]);
      setEmailInput('');
    } catch {
      toast.error('User not found. Check the email address.');
    } finally {
      setSearching(false);
    }
  };

  const handleCreate = () => {
    if (!name.trim()) return;
    createGroup(
      { name: name.trim(), description: desc.trim(), members: [{ userId: user.id, isAdmin: true }] },
      {
        onSuccess: (group) => {
          setCreatedGroupId(group.id);
          if (invitees.length > 0) {
            addMembers(
              invitees.map(u => ({ userId: u.id, isAdmin: false })),
              { onSuccess: () => navigate(`/tents/${group.id}`) }
            );
          } else {
            navigate(`/tents/${group.id}`);
          }
        },
      }
    );
  };

  return (
    <div className="max-w-md mx-auto px-4 py-6">
      {/* Progress */}
      <div className="flex gap-2 mb-6">
        {STEP_LABELS.map((label, i) => (
          <div key={i} className={`flex-1 h-1 rounded-full transition-all duration-300
            ${i <= step ? 'bg-primary' : 'bg-border'}`} />
        ))}
      </div>

      <motion.div
        key={step}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x:  0 }}
        exit={{    opacity: 0, x: -20 }}
        transition={{ duration: 0.2 }}
      >
        {step === 0 ? (
          <div className="space-y-5">
            <div>
              <h1 className="font-heading text-2xl font-bold text-foreground">
                {STEP_LABELS[0]}
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Give your tent a memorable name.
              </p>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1.5">
                Tent name <span className="text-negative">*</span>
              </label>
              <input
                value={name} onChange={e => setName(e.target.value)}
                placeholder="Manali Trip, Flat Expenses..."
                autoFocus
                className="w-full bg-input border border-border rounded-xl px-3.5 py-2.5
                  text-sm text-foreground placeholder:text-muted-foreground
                  focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1.5">
                Description (optional)
              </label>
              <textarea
                value={desc} onChange={e => setDesc(e.target.value)}
                placeholder="What's this tent for?"
                rows={3}
                className="w-full bg-input border border-border rounded-xl px-3.5 py-2.5
                  text-sm text-foreground placeholder:text-muted-foreground
                  focus:outline-none focus:ring-2 focus:ring-ring resize-none"
              />
            </div>

            <Button
              onClick={() => setStep(1)} disabled={!name.trim()}
              className="w-full h-11 font-semibold"
            >
              Next: Invite tentmates
            </Button>
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <h1 className="font-heading text-2xl font-bold text-foreground">{STEP_LABELS[1]}</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Add by email. Skip to pitch the tent solo.
              </p>
            </div>

            {/* Email input */}
            <div className="flex gap-2">
              <input
                value={emailInput} onChange={e => setEmailInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddEmail()}
                type="email" placeholder="friend@example.com"
                className="flex-1 bg-input border border-border rounded-xl px-3.5 py-2.5
                  text-sm text-foreground placeholder:text-muted-foreground
                  focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <Button onClick={handleAddEmail} disabled={searching || !emailInput}
                size="sm" variant="outline" className="px-3">
                {searching ? (
                  <span className="w-4 h-4 border-2 border-border border-t-foreground rounded-full animate-spin" />
                ) : <Plus size={16} />}
              </Button>
            </div>

            {/* Invitees */}
            <AnimatePresence>
              {invitees.map((inv) => (
                <motion.div key={inv.id || inv.email}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="flex items-center gap-3 bg-muted/50 rounded-xl px-3 py-2.5"
                >
                  <TentAvatar name={inv.name} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{inv.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{inv.email}</p>
                  </div>
                  <button onClick={() => setInvitees(p => p.filter(i => i.id !== inv.id))}
                    className="text-muted-foreground hover:text-negative transition-colors duration-150">
                    <X size={14} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(0)} className="flex-1">
                Back
              </Button>
              <Button
                onClick={handleCreate}
                disabled={creating || adding}
                className="flex-1 font-semibold"
              >
                {creating || adding ? 'Pitching...' : 'Pitch the tent'}
              </Button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
