import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { UVMonogram } from '../components/UVMonogram';
import { validateIndianPhone } from '../utils/india';
import { backendStatus } from '../lib/supabaseConfig';

export const AuthPage: React.FC = () => {
  const { loginCustomer, registerCustomer, navigate } = useStore();
  const [mode, setMode] = useState<'login' | 'register'>('login');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'login') {
      const res = loginCustomer(email, password);
      if (!res.success) {
        setError(res.error ?? 'Sign in failed.');
        return;
      }
      navigate('account');
      return;
    }

    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!validateIndianPhone(phone)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    const res = registerCustomer({ fullName, email, phone, password });
    if (!res.success) {
      setError(res.error ?? 'Registration failed.');
      return;
    }
    navigate('account');
  };

  const fillDemoAccount = () => {
    setMode('login');
    setEmail('aarav.mehta@example.in');
    setPassword('Welcome123');
    setError('');
  };

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="bg-white border border-[#DDD6C9] p-6 sm:p-10">
        <div className="flex flex-col items-center text-center">
          <UVMonogram size={42} variant="framed" />
          <h1 className="mt-4 font-editorial text-3xl sm:text-4xl font-medium text-[#171717]">
            {mode === 'login' ? 'Client Sign In' : 'Create Account'}
          </h1>
          <p className="mt-1.5 text-xs text-[#77766F]">
            Manage your saved Indian delivery addresses, COD orders, and bespoke quotations.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="mt-6 grid grid-cols-2 bg-[#E9E2D6]/60 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`py-2.5 text-xs font-semibold transition-colors ${
              mode === 'login' ? 'bg-[#171717] text-[#FAF9F6]' : 'text-[#171717]/75'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`py-2.5 text-xs font-semibold transition-colors ${
              mode === 'register' ? 'bg-[#171717] text-[#FAF9F6]' : 'text-[#171717]/75'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'register' && (
            <>
              <label className="block text-xs">
                <span className="font-medium text-[#171717]">Full Name</span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Vikramaditya Singh"
                  className="mt-1.5 w-full px-3.5 py-2.5 min-h-[44px] bg-[#FAF9F6] border border-[#DDD6C9] text-sm focus:outline-none focus:border-[#171717]"
                />
              </label>

              <label className="block text-xs">
                <span className="font-medium text-[#171717]">Indian Mobile Number</span>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9820411234"
                  className="mt-1.5 w-full px-3.5 py-2.5 min-h-[44px] bg-[#FAF9F6] border border-[#DDD6C9] text-sm focus:outline-none focus:border-[#171717]"
                />
              </label>
            </>
          )}

          <label className="block text-xs">
            <span className="font-medium text-[#171717]">Email Address</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.in"
              className="mt-1.5 w-full px-3.5 py-2.5 min-h-[44px] bg-[#FAF9F6] border border-[#DDD6C9] text-sm focus:outline-none focus:border-[#171717]"
            />
          </label>

          <label className="block text-xs">
            <span className="font-medium text-[#171717]">Password</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full px-3.5 py-2.5 min-h-[44px] bg-[#FAF9F6] border border-[#DDD6C9] text-sm focus:outline-none focus:border-[#171717]"
            />
          </label>

          {error && (
            <p role="alert" className="text-xs text-red-800 bg-red-50 border border-red-200 p-3">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-3.5 px-6 min-h-[48px] bg-[#171717] text-[#FAF9F6] text-xs font-semibold hover:bg-[#2a2a2a] transition-colors"
          >
            {mode === 'login' ? 'Sign In to UV COLLECTION' : 'Create Client Account'}
          </button>
        </form>

        {/* Honest Preview Mode Notice */}
        <div className="mt-6 pt-5 border-t border-[#DDD6C9] space-y-2.5 text-xs text-[#77766F]">
          <p className="font-medium text-[#171717]">{backendStatus.modeLabel}</p>
          <p>
            Customer accounts are stored locally in your browser during this frontend build and
            will switch seamlessly to Supabase Authentication once configured.
          </p>
          <button
            type="button"
            onClick={fillDemoAccount}
            className="text-[#171717] font-semibold underline underline-offset-4 hover:text-[#77766F]"
          >
            Fill Demo Customer Credentials (aarav.mehta@example.in)
          </button>
        </div>
      </div>
    </div>
  );
};
