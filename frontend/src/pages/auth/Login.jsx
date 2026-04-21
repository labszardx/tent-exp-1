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
import useAuthStore from '../../stores/authStore';
import { COPY } from '../../theme/vocabulary';
import { MOCK_USER } from '../../utils/mockData';

const schema = z.object({
  email:    z.string().email('Please enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const user = await authApi.login(data);
      login(user);
      navigate('/home', { replace: true });
    } catch (err) {
      toast.error(err.message || 'Wrong email or password. Try again.');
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
          <p className="text-sm text-muted-foreground mt-1">Split costs. Keep friendships.</p>
        </div>

        {/* Card */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-elevated space-y-4">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Email */}
            <div>
              <label htmlFor="email" className="text-xs font-medium text-muted-foreground block mb-1.5">
                Email
              </label>
              <input
                id="email" type="email" autoComplete="email"
                {...register('email')}
                placeholder="you@example.com"
                className="w-full bg-input border border-border rounded-xl px-3.5 py-2.5
                  text-sm text-foreground placeholder:text-muted-foreground
                  focus:outline-none focus:ring-2 focus:ring-ring transition-shadow duration-150"
              />
              {errors.email && (
                <p className="text-xs text-negative mt-1">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="text-xs font-medium text-muted-foreground block mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="password" type={showPass ? 'text' : 'password'}
                  autoComplete="current-password"
                  {...register('password')}
                  placeholder="Minimum 8 characters"
                  className="w-full bg-input border border-border rounded-xl px-3.5 py-2.5 pr-10
                    text-sm text-foreground placeholder:text-muted-foreground
                    focus:outline-none focus:ring-2 focus:ring-ring transition-shadow duration-150"
                />
                <button type="button" onClick={() => setShowPass(p => !p)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground
                    hover:text-foreground transition-colors duration-150">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-negative mt-1">{errors.password.message}</p>
              )}
            </div>

            {/* Forgot password */}
            <div className="text-right">
              <Link to="/forgot-password"
                className="text-xs text-muted-foreground hover:text-primary transition-colors duration-150">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" disabled={loading} className="w-full h-11 font-semibold text-base">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-primary-foreground/30
                    border-t-primary-foreground rounded-full animate-spin" />
                  Entering...
                </span>
              ) : COPY.loginCta}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            New here?{' '}
            <Link to="/register"
              className="text-primary font-medium hover:underline transition-colors duration-150">
              {COPY.registerCta}
            </Link>
          </p>

          {/* Demo mode */}
          <div className="pt-2 border-t border-border">
            <button
              type="button"
              onClick={() => { login(MOCK_USER); navigate('/home', { replace: true }); }}
              className="w-full text-xs text-muted-foreground hover:text-foreground
                transition-colors duration-150 py-2"
            >
              Try demo without signing up →
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
