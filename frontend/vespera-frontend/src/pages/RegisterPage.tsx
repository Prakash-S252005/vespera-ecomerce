import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { MainLayout } from '../layouts/MainLayout';
import { getApiErrorMessage } from '../services/api';
import type { UserRole } from '../types';

interface LocationState {
  from?: string;
}

export function RegisterPage() {
  const { register, isAuthLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState | null;

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('CUSTOMER');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        phoneNumber: phoneNumber.trim(),
        role,
      });
      navigate(state?.from || '/', { replace: true });
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Could not complete registration.'));
    }
  };

  return (
    <MainLayout>
      <div className="max-w-md mx-auto px-4 py-12 sm:py-16">
        <div className="bg-[#DFD7C8]/55 border border-[#232220]/15 rounded-xl p-8 sm:p-10 space-y-6">
          <div className="space-y-2 text-center">
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#4F5D42]">
              Join Vespera
            </p>
            <h1 className="font-serif text-4xl font-normal text-[#232220]">Create Account</h1>
            <p className="text-xs text-[#5F5B55]">
              Register as a collector or atelier administrator.
            </p>
          </div>

          {formError && (
            <div className="p-3 bg-[#232220] text-[#F7F4EE] rounded-lg text-xs leading-relaxed">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="reg-name"
                className="block text-[11px] tracking-[0.14em] uppercase text-[#5F5B55] mb-1.5"
              >
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aarav Mehta"
                className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#232220]/20 rounded-lg focus:border-[#4F5D42] text-sm outline-none transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-[11px] tracking-[0.14em] uppercase text-[#5F5B55] mb-1.5"
              >
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aarav@example.com"
                className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#232220]/20 rounded-lg focus:border-[#4F5D42] text-sm outline-none transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />
            </div>

            <div>
              <label
                htmlFor="reg-phone"
                className="block text-[11px] tracking-[0.14em] uppercase text-[#5F5B55] mb-1.5"
              >
                Phone Number
              </label>
              <input
                id="reg-phone"
                type="tel"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#232220]/20 rounded-lg focus:border-[#4F5D42] text-sm outline-none transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block text-[11px] tracking-[0.14em] uppercase text-[#5F5B55] mb-1.5"
              >
                Password
              </label>
              <input
                id="reg-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#232220]/20 rounded-lg focus:border-[#4F5D42] text-sm outline-none transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />
            </div>

            <div>
              <label
                htmlFor="reg-role"
                className="block text-[11px] tracking-[0.14em] uppercase text-[#5F5B55] mb-1.5"
              >
                Account Role
              </label>
              <select
                id="reg-role"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#232220]/20 rounded-lg focus:border-[#4F5D42] text-sm outline-none cursor-pointer transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              >
                <option value="CUSTOMER">CUSTOMER — Standard Shopper</option>
                <option value="ADMIN">ADMIN — Atelier Manager</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={isAuthLoading}
              className="w-full py-3.5 bg-[#232220] text-[#F7F4EE] rounded-lg text-xs tracking-[0.18em] uppercase hover:bg-[#4F5D42] active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{isAuthLoading ? 'Creating Account...' : 'Register'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          <div className="pt-4 border-t border-[#232220]/12 text-center text-xs text-[#5F5B55]">
            <span>Already have an account? </span>
            <Link to="/login" className="text-[#232220] font-medium underline hover:text-[#4F5D42]">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
