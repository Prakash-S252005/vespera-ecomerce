import { ArrowRight, Lock } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { MainLayout } from '../layouts/MainLayout';
import { getApiErrorMessage } from '../services/api';

interface LocationState {
  from?: string;
  message?: string;
}

export function LoginPage() {
  const { login, isAuthLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState | null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    try {
      await login({ email: email.trim(), password });
      navigate(state?.from || '/', { replace: true });
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Invalid email or password.'));
    }
  };

  return (
    <MainLayout>
      <div className="max-w-md mx-auto px-4 py-14 sm:py-20">
        <div className="bg-[#DFD7C8]/55 border border-[#232220]/15 rounded-xl p-8 sm:p-10 space-y-6">
          <div className="space-y-2 text-center">
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#4F5D42]">
              Vespera Account
            </p>
            <h1 className="font-serif text-4xl font-normal text-[#232220]">Sign In</h1>
            <p className="text-xs text-[#5F5B55]">
              Access your shopping bag, wishlist, saved addresses, and orders.
            </p>
          </div>

          {state?.message && !formError && (
            <div className="p-3 bg-[#F7F4EE] border border-[#4F5D42]/40 rounded-lg text-xs text-[#232220] flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-[#4F5D42] shrink-0" />
              <span>{state.message}</span>
            </div>
          )}

          {formError && (
            <div className="p-3 bg-[#232220] text-[#F7F4EE] rounded-lg text-xs leading-relaxed">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-[11px] tracking-[0.14em] uppercase text-[#5F5B55] mb-1.5"
              >
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="collector@vespera.studio"
                className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#232220]/20 rounded-lg focus:border-[#4F5D42] text-sm outline-none transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-[11px] tracking-[0.14em] uppercase text-[#5F5B55] mb-1.5"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#232220]/20 rounded-lg focus:border-[#4F5D42] text-sm outline-none transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />
            </div>

            <button
              type="submit"
              disabled={isAuthLoading}
              className="w-full py-3.5 bg-[#232220] text-[#F7F4EE] rounded-lg text-xs tracking-[0.18em] uppercase hover:bg-[#4F5D42] active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{isAuthLoading ? 'Signing In...' : 'Sign In'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          <div className="pt-4 border-t border-[#232220]/12 text-center text-xs text-[#5F5B55]">
            <span>New to Vespera? </span>
            <Link
              to="/register"
              state={state}
              className="text-[#232220] font-medium underline hover:text-[#4F5D42]"
            >
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
