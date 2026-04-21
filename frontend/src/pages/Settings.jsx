import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Moon, Sun, Monitor, LogOut, Trash2, Upload, Eye, EyeOff } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Switch } from '../components/ui/switch';
import { TentAvatar } from '../components/ui/TentAvatar';
import { Separator } from '../components/ui/separator';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from '../components/ui/alert-dialog';
import { useTheme } from 'next-themes';
import useAuthStore from '../stores/authStore';
import { authApi } from '../api/auth';
import { useQueryClient } from '@tanstack/react-query';
import { VOCAB, COPY } from '../theme/vocabulary';

const THEME_OPTIONS = [
  { id: 'light',  label: 'Light',  icon: Sun },
  { id: 'dark',   label: 'Dark',   icon: Moon },
  { id: 'system', label: 'System', icon: Monitor },
];

export default function Settings() {
  const { user, logout, updateUser } = useAuthStore();
  const { theme, setTheme }          = useTheme();
  const qc = useQueryClient();

  const [editing,       setEditing]       = useState(false);
  const [name,          setName]          = useState(user?.name ?? '');
  const [notifications, setNotifications] = useState(false);
  const [pwForm, setPwForm]               = useState({ current: '', newPw: '', confirm: '' });
  const [showPws, setShowPws]             = useState({});
  const [savingPw, setSavingPw]           = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [importPreview, setImportPreview] = useState(null);
  const fileRef = useRef();

  const handleSaveProfile = async () => {
    if (!name.trim() || name === user?.name) { setEditing(false); return; }
    setSavingProfile(true);
    try {
      const updated = await authApi.updateUser(user.id, { name: name.trim() });
      updateUser({ name: updated.name ?? name.trim() });
      toast.success('Profile updated');
      setEditing(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePw = async () => {
    if (pwForm.newPw !== pwForm.confirm) { toast.error("Passwords don't match"); return; }
    if (pwForm.newPw.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    setSavingPw(true);
    try {
      await authApi.updatePassword(user.id, { email: user.email, password: pwForm.newPw });
      toast.success('Password updated');
      setPwForm({ current: '', newPw: '', confirm: '' });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingPw(false);
    }
  };

  const handleLogout = () => {
    logout();
    qc.clear();
  };

  const togglePw = (field) => setShowPws(p => ({ ...p, [field]: !p[field] }));

  return (
    <div className="max-w-lg mx-auto px-4 py-4 lg:px-6 pb-16 space-y-6">

      {/* Profile */}
      <section className="bg-card border border-border rounded-2xl p-4">
        <h2 className="font-heading text-base font-semibold text-foreground mb-4">Profile</h2>
        <div className="flex items-center gap-4 mb-4">
          <TentAvatar name={name || user?.name} size="xl" />
          <div className="flex-1 min-w-0">
            {editing ? (
              <input value={name} onChange={e => setName(e.target.value)}
                autoFocus
                className="w-full bg-input border border-border rounded-xl px-3 py-2
                  text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring mb-1"
              />
            ) : (
              <p className="text-base font-semibold text-foreground">{user?.name}</p>
            )}
            <p className="text-sm text-muted-foreground truncate">{user?.email}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {editing ? (
            <>
              <Button onClick={handleSaveProfile} disabled={savingProfile} size="sm" className="flex-1">
                {savingProfile ? 'Saving...' : 'Save'}
              </Button>
              <Button onClick={() => { setEditing(false); setName(user?.name ?? ''); }}
                variant="outline" size="sm" className="flex-1">
                Cancel
              </Button>
            </>
          ) : (
            <Button onClick={() => setEditing(true)} variant="outline" size="sm">
              Edit profile
            </Button>
          )}
        </div>
      </section>

      {/* Change password */}
      <section className="bg-card border border-border rounded-2xl p-4">
        <h2 className="font-heading text-base font-semibold text-foreground mb-4">Change password</h2>
        <div className="space-y-3">
          {[['newPw', 'New password'], ['confirm', 'Confirm new password']].map(([field, label]) => (
            <div key={field}>
              <label className="text-xs font-medium text-muted-foreground block mb-1.5">{label}</label>
              <div className="relative">
                <input type={showPws[field] ? 'text' : 'password'}
                  value={pwForm[field]}
                  onChange={e => setPwForm(p => ({ ...p, [field]: e.target.value }))}
                  className="w-full bg-input border border-border rounded-xl px-3.5 py-2.5 pr-10
                    text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <button type="button" onClick={() => togglePw(field)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground
                    hover:text-foreground transition-colors duration-150">
                  {showPws[field] ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>
          ))}
          <Button onClick={handleChangePw} disabled={savingPw || !pwForm.newPw}
            variant="outline" size="sm" className="w-full">
            {savingPw ? 'Updating...' : 'Update password'}
          </Button>
        </div>
      </section>

      {/* Theme */}
      <section className="bg-card border border-border rounded-2xl p-4">
        <h2 className="font-heading text-base font-semibold text-foreground mb-3">Appearance</h2>
        <div className="flex gap-2">
          {THEME_OPTIONS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setTheme(id)}
              className={`flex-1 flex flex-col items-center gap-1.5 py-3 rounded-xl border text-xs
                font-medium transition-all duration-150
                ${theme === id
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border text-muted-foreground hover:border-muted-foreground'}`}>
              <Icon size={18} />
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* Notifications */}
      <section className="bg-card border border-border rounded-2xl p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-foreground">Notifications</p>
            <p className="text-xs text-muted-foreground">Get notified when expenses are added</p>
          </div>
          <Switch
            checked={notifications}
            onCheckedChange={(v) => {
              setNotifications(v);
              // TODO: Expo push notification integration
              toast.info(v ? 'Notifications enabled (stub)' : 'Notifications disabled');
            }}
            aria-label="Toggle notifications"
          />
        </div>
      </section>

      {/* Splitwise import */}
      <section className="bg-card border border-border rounded-2xl p-4">
        <h2 className="font-heading text-base font-semibold text-foreground mb-1">
          {VOCAB.exportData}
        </h2>
        <p className="text-xs text-muted-foreground mb-3">
          Import your Splitwise CSV export
        </p>
        <input ref={fileRef} type="file" accept=".csv" className="hidden"
          onChange={e => {
            const file = e.target.files?.[0];
            if (file) toast.info(`Ready to import: ${file.name}`);
          }}
        />
        <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}
          className="gap-2">
          <Upload size={14} />
          Upload CSV
        </Button>
      </section>

      {/* Danger zone */}
      <section className="bg-card border border-negative/30 rounded-2xl p-4 space-y-3">
        <h2 className="font-heading text-base font-semibold text-negative">Danger zone</h2>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" size="sm" className="w-full gap-2">
              <LogOut size={14} /> Logout
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Log out of Tent?</AlertDialogTitle>
              <AlertDialogDescription>You'll need to log back in next time.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Stay</AlertDialogCancel>
              <AlertDialogAction onClick={handleLogout}>Logout</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" size="sm" className="w-full gap-2 text-negative
              border-negative/30 hover:bg-negative/10">
              <Trash2 size={14} />
              {VOCAB.deleteAccount}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{COPY.deleteConfirm}</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete your account and all your data.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep my account</AlertDialogCancel>
              <AlertDialogAction className="bg-destructive text-destructive-foreground"
                onClick={() => toast.info('Account deletion TODO — backend endpoint needed')}
              >
                Delete account
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </section>
    </div>
  );
}
