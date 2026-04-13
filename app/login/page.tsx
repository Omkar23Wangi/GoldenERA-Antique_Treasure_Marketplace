"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

type ForgotStep = 'idle' | 'send_otp' | 'verify_otp' | 'new_password' | 'done';

export default function LoginPage() {
  const router = useRouter();

  useEffect(() => {
    document.title = "Login | Golden ERA";
  }, []);

  // --- Login form state ---
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- Forgot password state ---
  const [forgotStep, setForgotStep] = useState<ForgotStep>('idle');
  const [fpEmail, setFpEmail] = useState('');
  const [fpOtp, setFpOtp] = useState('');
  const [fpNewPassword, setFpNewPassword] = useState('');
  const [fpConfirmPassword, setFpConfirmPassword] = useState('');
  const [fpLoading, setFpLoading] = useState(false);
  const [fpError, setFpError] = useState('');
  const [fpSuccess, setFpSuccess] = useState('');

  const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => { const n = { ...prev }; delete n[name]; return n; });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Invalid email format';
    if (!formData.password) newErrors.password = 'Password is required';
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, password: formData.password }),
      });
      const data = await response.json();
      if (response.ok) {
        if (data.user) localStorage.setItem('userData', JSON.stringify(data.user));
        if (data.user?.email === 'admin@goldenera.org') router.push('/admin/dashboard');
        else router.push('/dashboard/all-items');
      } else {
        setErrors({ general: data.error || 'Login failed' });
      }
    } catch {
      setErrors({ general: 'Login failed. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- Forgot password handlers ---
  const openForgotPassword = () => {
    setFpEmail(formData.email);
    setFpOtp('');
    setFpNewPassword('');
    setFpConfirmPassword('');
    setFpError('');
    setFpSuccess('');
    setForgotStep('send_otp');
  };

  const closeForgotPassword = () => setForgotStep('idle');

  const handleSendOtp = async () => {
    if (!fpEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fpEmail)) {
      setFpError('Please enter a valid email address.');
      return;
    }
    setFpLoading(true);
    setFpError('');
    try {
      const res = await fetch('/api/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: fpEmail }),
      });
      const data = await res.json();
      if (res.ok) {
        setFpSuccess('OTP sent! Check your email inbox.');
        setForgotStep('verify_otp');
      } else {
        setFpError(data.error || 'Failed to send OTP.');
      }
    } catch {
      setFpError('Network error. Please try again.');
    } finally {
      setFpLoading(false);
    }
  };

  const handleVerifyOtp = () => {
    if (!fpOtp || fpOtp.length !== 6) {
      setFpError('Please enter the 6-digit OTP.');
      return;
    }
    setFpError('');
    setForgotStep('new_password');
  };

  const handleResetPassword = async () => {
    if (!fpNewPassword || fpNewPassword.length < 6) {
      setFpError('Password must be at least 6 characters.');
      return;
    }
    if (fpNewPassword !== fpConfirmPassword) {
      setFpError('Passwords do not match.');
      return;
    }
    setFpLoading(true);
    setFpError('');
    try {
      const res = await fetch('/api/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: fpEmail, otp: fpOtp, newPassword: fpNewPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        setFpSuccess('Password updated! Redirecting to login...');
        setForgotStep('done');
        setTimeout(() => {
          setForgotStep('idle');
          setFormData(prev => ({ ...prev, email: fpEmail, password: '' }));
        }, 2000);
      } else {
        setFpError(data.error || 'Failed to reset password.');
      }
    } catch {
      setFpError('Network error. Please try again.');
    } finally {
      setFpLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen py-8 md:py-12 px-4 sm:px-6 lg:px-8"
      style={{
        backgroundImage: 'url("/bg6.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundBlendMode: "multiply"
      }}
    >
      <div className="max-w-md w-full mx-auto bg-white/80 rounded-xl shadow-md overflow-hidden p-6 md:p-8">
        <div className="text-center mb-6 md:mb-8">
          <div className="flex justify-center mb-4">
            <img src="/logo.png" alt="Golden Era Logo" className="h-16 md:h-20 w-auto object-contain" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-amber-900">Welcome Back</h2>
          <p className="mt-2 text-sm md:text-base text-gray-600">Sign in to your GoldenEra account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
          {errors.general && <p className="text-sm text-red-600 bg-red-50 p-3 rounded">{errors.general}</p>}

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <input
              id="email" name="email" type="email"
              value={formData.email} onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900 ${errors.email ? 'border-red-500' : 'border-gray-300'}`}
              placeholder="your.email@example.com"
            />
            {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              id="password" name="password" type="password"
              value={formData.password} onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900 ${errors.password ? 'border-red-500' : 'border-gray-300'}`}
              placeholder="Enter your password"
            />
            {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
          </div>

          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={openForgotPassword}
              disabled={!emailIsValid}
              className={`text-sm font-medium transition-colors ${emailIsValid ? 'text-amber-600 hover:text-amber-500 cursor-pointer' : 'text-gray-400 cursor-not-allowed'}`}
            >
              Forgot your password?
            </button>
          </div>

          <div>
            <button
              type="submit" disabled={isSubmitting}
              className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition duration-300 disabled:opacity-50 flex items-center justify-center"
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Signing In...
                </>
              ) : 'Sign In'}
            </button>
          </div>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Don&apos;t have an account?{' '}
            <button onClick={() => router.push('/register')} className="font-medium text-amber-600 hover:text-amber-500">
              Register now
            </button>
          </p>
        </div>
      </div>

      {/* ── Forgot Password Modal ── */}
      {forgotStep !== 'idle' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={closeForgotPassword} />

          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-[fadeIn_0.2s_ease]">
            {/* Header */}
            <div className="bg-gradient-to-r from-amber-800 to-amber-600 px-6 py-5 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">Reset Password</h3>
                <p className="text-amber-200 text-sm mt-0.5">
                  {forgotStep === 'send_otp' && 'We\'ll send an OTP to your email'}
                  {forgotStep === 'verify_otp' && 'Enter the OTP from your email'}
                  {forgotStep === 'new_password' && 'Create your new password'}
                  {forgotStep === 'done' && 'Password updated successfully!'}
                </p>
              </div>
              <button onClick={closeForgotPassword} className="text-amber-200 hover:text-white transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Step Indicator */}
            <div className="flex px-6 pt-5 pb-2 gap-2">
              {['send_otp', 'verify_otp', 'new_password'].map((step, i) => (
                <div key={step} className="flex-1 flex items-center gap-2">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-colors ${forgotStep === step ? 'bg-amber-600 text-white' :
                    (['verify_otp', 'new_password', 'done'].indexOf(forgotStep) > ['send_otp', 'verify_otp', 'new_password'].indexOf(step))
                      ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'
                    }`}>
                    {(['verify_otp', 'new_password', 'done'].indexOf(forgotStep) > ['send_otp', 'verify_otp', 'new_password'].indexOf(step)) ? '✓' : i + 1}
                  </div>
                  {i < 2 && <div className={`flex-1 h-0.5 ${(['verify_otp', 'new_password', 'done'].indexOf(forgotStep) > i) ? 'bg-green-400' : 'bg-gray-200'}`} />}
                </div>
              ))}
            </div>

            <div className="px-6 pb-6 pt-2 space-y-4">
              {fpError && <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{fpError}</p>}
              {fpSuccess && <p className="text-sm text-green-700 bg-green-50 border border-green-100 rounded-lg px-3 py-2">{fpSuccess}</p>}

              {/* Step 1: Send OTP */}
              {forgotStep === 'send_otp' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                    <input
                      type="email" value={fpEmail} readOnly
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed select-none"
                    />
                  </div>
                  <button
                    onClick={handleSendOtp} disabled={fpLoading}
                    className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-2.5 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {fpLoading ? <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg> : null}
                    {fpLoading ? 'Sending...' : 'Send OTP'}
                  </button>
                </>
              )}

              {/* Step 2: Verify OTP */}
              {forgotStep === 'verify_otp' && (
                <>
                  <p className="text-sm text-gray-500">An OTP was sent to <span className="font-medium text-amber-700">{fpEmail}</span></p>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">6-Digit OTP</label>
                    <input
                      type="text" value={fpOtp} maxLength={6}
                      onChange={e => { setFpOtp(e.target.value.replace(/\D/g, '')); setFpError(''); }}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900 text-center text-2xl font-bold tracking-[0.5em]"
                      placeholder="------"
                    />
                  </div>
                  <button
                    onClick={handleVerifyOtp}
                    className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-2.5 rounded-lg transition-colors"
                  >
                    Verify OTP
                  </button>
                  <button
                    onClick={handleSendOtp} disabled={fpLoading}
                    className="w-full text-amber-600 hover:text-amber-700 text-sm font-medium transition-colors disabled:opacity-50"
                  >
                    {fpLoading ? 'Resending...' : 'Resend OTP'}
                  </button>
                </>
              )}

              {/* Step 3: New Password */}
              {forgotStep === 'new_password' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                    <input
                      type="password" value={fpNewPassword}
                      onChange={e => { setFpNewPassword(e.target.value); setFpError(''); }}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900"
                      placeholder="Minimum 6 characters"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                    <input
                      type="password" value={fpConfirmPassword}
                      onChange={e => { setFpConfirmPassword(e.target.value); setFpError(''); }}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900"
                      placeholder="Re-enter new password"
                    />
                  </div>
                  <button
                    onClick={handleResetPassword} disabled={fpLoading}
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2.5 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {fpLoading ? <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg> : null}
                    {fpLoading ? 'Updating...' : '🔐 Set New Password'}
                  </button>
                </>
              )}

              {/* Step Done */}
              {forgotStep === 'done' && (
                <div className="text-center py-4">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <p className="text-gray-700 font-medium">Password updated successfully!</p>
                  <p className="text-gray-500 text-sm mt-1">Redirecting to login...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}