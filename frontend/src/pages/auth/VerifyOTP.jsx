import { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';
import { TentIcon } from '../../components/ui/icons';
import { authApi } from '../../api/auth';
import useAuthStore from '../../stores/authStore';

export default function VerifyOTP() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const email = params.get('email') ?? '';
  const { login } = useAuthStore();
  const [otp, setOtp] = useState(Array(6).fill(''));
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(60);
  const inputRefs = useRef([]);

  // Countdown
  useEffect(() => {
    if (resendTimer <= 0) return;
    const id = setTimeout(() => setResendTimer(t => t - 1), 1000);
    return () => clearTimeout(id);
  }, [resendTimer]);

  const handleChange = (i, val) => {
    if (!/^[0-9]?$/.test(val)) return;
    const next = [...otp];
    next[i] = val;
    setOtp(next);
    if (val && i < 5) inputRefs.current[i + 1]?.focus();
    // Auto-submit
    if (next.every(d => d) && val) handleSubmit(next.join(''));
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) {
      inputRefs.current[i - 1]?.focus();
    }
  };

  const handleSubmit = async (code) => {
    const otpCode = code ?? otp.join('');
    if (otpCode.length < 6) { toast.error('Please enter all 6 digits'); return; }
    setLoading(true);
    try {
      const res = await authApi.verifyOtp({ email, otp: otpCode });
      // If login returns user directly after OTP
      if (res?.id) { login(res); navigate('/home', { replace: true }); }
      else navigate('/login', { replace: true });
    } catch (err) {
      toast.error(err.message || 'Invalid code. Please try again.');
      setOtp(Array(6).fill(''));
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      await authApi.resendOtp(email);
      toast.success('Code resent. Check your inbox.');
      setResendTimer(60);
    } catch (err) {
      toast.error(err.message);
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
          <h1 className="font-heading text-xl font-bold text-foreground">Check your inbox</h1>
          <p className="text-sm text-muted-foreground mt-1 text-center">
            We sent a 6-digit code to<br />
            <span className="text-foreground font-medium">{email}</span>
          </p>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 shadow-elevated space-y-6">
          <div className="flex gap-2 justify-center">
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={el => (inputRefs.current[i] = el)}
                value={digit}
                onChange={e => handleChange(i, e.target.value)}
                onKeyDown={e => handleKeyDown(i, e)}
                maxLength={1}
                inputMode="numeric"
                aria-label={`OTP digit ${i + 1}`}
                className="w-10 h-12 text-center text-lg font-heading font-bold
                  bg-input border border-border rounded-xl
                  text-foreground focus:outline-none focus:ring-2 focus:ring-ring
                  transition-all duration-150"
              />
            ))}
          </div>

          <Button
            onClick={() => handleSubmit()}
            disabled={loading || otp.join('').length < 6}
            className="w-full h-11 font-semibold"
          >
            {loading ? 'Verifying...' : 'Verify code'}
          </Button>

          <div className="text-center">
            {resendTimer > 0 ? (
              <p className="text-sm text-muted-foreground">Resend in {resendTimer}s</p>
            ) : (
              <button onClick={handleResend}
                className="text-sm text-primary font-medium hover:underline">
                Resend code
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
