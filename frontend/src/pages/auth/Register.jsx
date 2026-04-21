import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { TentIcon } from '../../components/ui/icons';
import { authApi } from '../../api/auth';
import { COPY } from '../../theme/vocabulary';

const schema = z.object({
  name:     z.string().min(2, 'Name must be at least 2 characters'),
  email:    z.string().email('Please enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

const getStrength = (pw) => {
  let score = 0;
  if (pw.length >= 8)  score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score; // 0-4
};

const STRENGTH_COLORS = ['bg-negative', 'bg-warning', 'bg-campfire', 'bg-positive', 'bg-positive'];
const STRENGTH_LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong'];

export default function Register() {
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  });

  const password = watch('password', '');
  const strength = getStrength(password);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await authApi.register(data);
      navigate(`/verify-otp?email=${encodeURIComponent(data.email)}`);
    } catch (err) {
      toast.error(err.message || 'Could not create your account. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-sm"
      >
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center mb-4
            shadow-glow-primary">
            <TentIcon size={26} color="white" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Tent</h1>
          <p className="text-sm text-muted-foreground mt-1">Gather your people. Share the cost.</p>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 shadow-elevated space-y-4">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Name */}
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1.5">Full name</label>
              <input {...register('name')} placeholder="Alex Kumar"
                className="w-full bg-input border border-border rounded-xl px-3.5 py-2.5
                  text-sm text-foreground placeholder:text-muted-foreground
                  focus:outline-none focus:ring-2 focus:ring-ring" />
              {errors.name && <p className="text-xs text-negative mt-1">{errors.name.message}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1.5">Email</label>
              <input {...register('email')} type="email" placeholder="you@example.com"
                className="w-full bg-input border border-border rounded-xl px-3.5 py-2.5
                  text-sm text-foreground placeholder:text-muted-foreground
                  focus:outline-none focus:ring-2 focus:ring-ring" />
              {errors.email && <p className="text-xs text-negative mt-1">{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1.5">Password</label>
              <div className="relative">
                <input {...register('password')} type={showPass ? 'text' : 'password'}
                  placeholder="Minimum 8 characters"
                  className="w-full bg-input border border-border rounded-xl px-3.5 py-2.5 pr-10
                    text-sm text-foreground placeholder:text-muted-foreground
                    focus:outline-none focus:ring-2 focus:ring-ring" />
                <button type="button" onClick={() => setShowPass(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground
                    hover:text-foreground transition-colors duration-150">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {/* Strength meter */}
              {password.length > 0 && (
                <div className="mt-2 space-y-1">
                  <div className="flex gap-1">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300
                        ${i < strength ? STRENGTH_COLORS[strength] : 'bg-border'}`} />
                    ))}
                  </div>
                  {strength > 0 && (
                    <p className="text-xs text-muted-foreground">{STRENGTH_LABELS[strength]} password</p>
                  )}
                </div>
              )}
              {errors.password && <p className="text-xs text-negative mt-1">{errors.password.message}</p>}
            </div>

            <Button type="submit" disabled={loading} className="w-full h-11 font-semibold text-base">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-primary-foreground/30
                    border-t-primary-foreground rounded-full animate-spin" />
                  Setting up...
                </span>
              ) : COPY.registerCta}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Already in a tent?{' '}
            <Link to="/login"
              className="text-primary font-medium hover:underline transition-colors duration-150">
              {COPY.loginCta}
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
