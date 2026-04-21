import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { ChevronLeft } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { TentIcon } from '../../components/ui/icons';
import { authApi } from '../../api/auth';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      await authApi.validateUser(email);
      await authApi.requestTempPassword(email);
      setSent(true);
    } catch (err) {
      toast.error(err.message || 'Could not find that email. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center mb-4 shadow-glow-primary">
            <TentIcon size={26} color="white" />
          </div>
          <h1 className="font-heading text-xl font-bold text-foreground">Reset password</h1>
          <p className="text-sm text-muted-foreground mt-1">We'll send you a temporary password</p>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 shadow-elevated">
          {sent ? (
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-positive/10 flex items-center justify-center mx-auto">
                <span className="text-2xl">📧</span>
              </div>
              <p className="text-sm text-foreground font-medium">
                Check your inbox. We've sent a temporary password.
              </p>
              <Link to="/login">
                <Button variant="outline" className="w-full mt-2">Back to login</Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1.5">Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-input border border-border rounded-xl px-3.5 py-2.5
                    text-sm text-foreground placeholder:text-muted-foreground
                    focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <Button type="submit" disabled={loading || !email} className="w-full h-11 font-semibold">
                {loading ? 'Sending...' : 'Send temporary password'}
              </Button>
              <Link to="/login"
                className="flex items-center justify-center gap-1 text-sm text-muted-foreground
                  hover:text-foreground transition-colors duration-150">
                <ChevronLeft size={14} />
                Back to login
              </Link>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
}
