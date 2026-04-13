"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getUserData, updateUserData, getUserInitials } from '../../../lib/auth';

type PwStep = 'idle' | 'verify_otp' | 'new_password' | 'done';

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });

  // --- OTP password change state ---
  const [pwStep, setPwStep] = useState<PwStep>('idle');
  const [pwOtp, setPwOtp] = useState('');
  const [pwNew, setPwNew] = useState('');
  const [pwConfirm, setPwConfirm] = useState('');
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');

  useEffect(() => {
    document.title = "My Profile | Golden ERA";
  }, []);

  useEffect(() => {
    const userData = getUserData();
    if (userData) {
      // Set initial data from local storage for instant feedback
      setFormData({
        name: userData.name || '',
        email: userData.email || '',
        phone: userData.phone || '',
        address: (userData as any).address || ''
      });

      // Fetch fresh data from database to ensure it's "real"
      const fetchFreshData = async () => {
        try {
          const res = await fetch(`/api/update-user?userId=${userData.id}`);
          if (res.ok) {
            const data = await res.json();
            if (data.user) {
              setFormData({
                name: data.user.name || '',
                email: data.user.email || '',
                phone: data.user.phone || '',
                address: data.user.address || ''
              });
              // Sync local storage too
              updateUserData(data.user);
            }
          }
        } catch (err) {
          console.error('Failed to fetch fresh user data:', err);
        } finally {
          setLoading(false);
        }
      };
      fetchFreshData();
    } else {
      setLoading(false);
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess(false);
    try {
      const userData = getUserData();
      if (!userData) {
        setError('You must be logged in to update your profile.');
        setSaving(false);
        return;
      }

      const res = await fetch('/api/update-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: userData.id,
          name: formData.name,
          phone: formData.phone,
          address: formData.address
        }),
      });

      const data = await res.json();
      if (res.ok) {
        // Update local storage with fresh data from server
        updateUserData({
          name: data.user.name,
          phone: data.user.phone,
          address: data.user.address
        });
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setError(data.error || 'Failed to update profile. Please try again.');
      }
    } catch {
      setError('An error occurred while updating your profile.');
    } finally {
      setSaving(false);
    }
  };

  // --- OTP password change handlers ---
  const handleChangePasswordClick = async () => {
    setPwError('');
    setPwSuccess('');
    setPwOtp('');
    setPwNew('');
    setPwConfirm('');
    setPwLoading(true);
    try {
      const res = await fetch('/api/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email }),
      });
      const data = await res.json();
      if (res.ok) {
        setPwStep('verify_otp');
      } else {
        setPwError(data.error || 'Failed to send OTP.');
      }
    } catch {
      setPwError('Network error. Please try again.');
    } finally {
      setPwLoading(false);
    }
  };

  const handleVerifyOtp = () => {
    if (!pwOtp || pwOtp.length !== 6) {
      setPwError('Please enter the 6-digit OTP from your email.');
      return;
    }
    setPwError('');
    setPwStep('new_password');
  };

  const handleSetNewPassword = async () => {
    if (!pwNew || pwNew.length < 6) {
      setPwError('Password must be at least 6 characters.');
      return;
    }
    if (pwNew !== pwConfirm) {
      setPwError('Passwords do not match.');
      return;
    }
    setPwLoading(true);
    setPwError('');
    try {
      const res = await fetch('/api/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, otp: pwOtp, newPassword: pwNew }),
      });
      const data = await res.json();
      if (res.ok) {
        setPwSuccess('Password updated successfully!');
        setPwStep('done');
        setTimeout(() => setPwStep('idle'), 2500);
      } else {
        setPwError(data.error || 'Failed to reset password.');
      }
    } catch {
      setPwError('Network error. Please try again.');
    } finally {
      setPwLoading(false);
    }
  };

  const cancelPwChange = () => {
    setPwStep('idle');
    setPwError('');
    setPwSuccess('');
  };

  if (loading) {
    return (
      <div className="bg-amber-50 min-h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-amber-50 min-h-full">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-amber-900">My Profile</h1>
        <p className="text-gray-600 mt-2">Manage your account information and preferences</p>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-800 rounded-lg p-4 mb-6 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="font-medium">Profile updated successfully!</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-4 mb-6 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="font-medium">{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Picture & Quick Info */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <div className="w-32 h-32 rounded-full bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-white text-4xl font-bold mx-auto mb-6 shadow-lg">
              {getUserInitials(formData.name)}
            </div>
            <h2 className="text-2xl font-bold text-amber-900 mb-2">{formData.name || 'User'}</h2>
            <p className="text-gray-600 mb-6">{formData.email}</p>

            <div className="border-t pt-6 text-left space-y-4">
              <div className="flex items-center text-gray-700">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-amber-600 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <span className="text-sm">{formData.email || 'Not provided'}</span>
              </div>
              <div className="flex items-center text-gray-700">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-amber-600 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <span className="text-sm">{formData.phone || 'Not provided'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Form */}
        <div className="lg:col-span-2 space-y-8">
          {/* Personal Information */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h3 className="text-2xl font-bold text-amber-900 mb-6">Personal Information</h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                <input type="text" id="name" name="name" required value={formData.name} onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors text-gray-900"
                  placeholder="Enter your full name" />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                <input type="email" id="email" name="email" value={formData.email} readOnly
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed" />
                <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">Phone Number *</label>
                <input type="tel" id="phone" name="phone" required value={formData.phone} onChange={handleChange} maxLength={10}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors text-gray-900"
                  placeholder="1234567890" />
              </div>

              <div>
                <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">Address *</label>
                <textarea id="address" name="address" required rows={3} value={formData.address} onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors text-gray-900 resize-none"
                  placeholder="Enter your full address" />
              </div>

              <div className="flex gap-4 pt-4">
                <button type="submit" disabled={saving}
                  className="flex-1 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed">
                  {saving ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Saving...
                    </span>
                  ) : 'Save Changes'}
                </button>
                <button type="button" onClick={() => router.push('/dashboard')}
                  className="px-6 py-3 border border-gray-300 rounded-lg bg-red-400 hover:bg-red-500 text-white transition-colors font-medium">
                  Cancel
                </button>
              </div>
            </form>
          </div>

          {/* Password Update — 2-step OTP */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-2xl font-bold text-amber-900">Update Password</h3>
              {pwStep === 'idle' && (
                <button type="button" onClick={handleChangePasswordClick} disabled={pwLoading}
                  className="text-amber-600 hover:text-amber-700 font-medium flex items-center gap-1 disabled:opacity-50">
                  {pwLoading && (
                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                  )}
                  {pwLoading ? 'Sending OTP...' : 'Change Password'}
                </button>
              )}
              {(pwStep === 'verify_otp' || pwStep === 'new_password') && (
                <button type="button" onClick={cancelPwChange} className="text-gray-400 hover:text-gray-600 font-medium text-sm">
                  Cancel
                </button>
              )}
            </div>

            {pwError && <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2 mt-3">{pwError}</p>}
            {pwSuccess && <p className="text-sm text-green-700 bg-green-50 border border-green-100 rounded-lg px-3 py-2 mt-3">{pwSuccess}</p>}

            {pwStep === 'idle' && !pwError && (
              <p className="text-gray-500 text-sm mt-1">
                Click &quot;Change Password&quot; — an OTP will be sent to{' '}
                <span className="font-medium text-amber-700">{formData.email}</span> to verify it&apos;s you.
              </p>
            )}

            {/* Step 1: Enter OTP */}
            {pwStep === 'verify_otp' && (
              <div className="mt-4 space-y-4">
                <p className="text-sm text-gray-500">
                  An OTP was sent to <span className="font-medium text-amber-700">{formData.email}</span>. Enter it below.
                </p>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">6-Digit OTP</label>
                  <input
                    type="text" value={pwOtp} maxLength={6}
                    onChange={e => { setPwOtp(e.target.value.replace(/\D/g, '')); setPwError(''); }}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900 text-center text-2xl font-bold tracking-[0.5em]"
                    placeholder="------"
                  />
                </div>
                <button onClick={handleVerifyOtp}
                  className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3 rounded-lg transition-colors">
                  Verify OTP
                </button>
                <button onClick={handleChangePasswordClick} disabled={pwLoading}
                  className="w-full text-amber-600 hover:text-amber-700 text-sm font-medium transition-colors disabled:opacity-50">
                  {pwLoading ? 'Resending...' : 'Resend OTP'}
                </button>
              </div>
            )}

            {/* Step 2: Set New Password */}
            {pwStep === 'new_password' && (
              <div className="mt-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                  <input type="password" value={pwNew}
                    onChange={e => { setPwNew(e.target.value); setPwError(''); }}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900"
                    placeholder="Minimum 6 characters" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                  <input type="password" value={pwConfirm}
                    onChange={e => { setPwConfirm(e.target.value); setPwError(''); }}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900"
                    placeholder="Re-enter new password" />
                </div>
                <button onClick={handleSetNewPassword} disabled={pwLoading}
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                  {pwLoading && (
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                  )}
                  {pwLoading ? 'Updating...' : '🔐 Set New Password'}
                </button>
              </div>
            )}

            {/* Done */}
            {pwStep === 'done' && (
              <div className="mt-4 text-center py-4">
                <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <svg className="w-7 h-7 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p className="text-gray-700 font-medium">Password updated successfully!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
