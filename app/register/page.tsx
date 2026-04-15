"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<'form' | 'otp'>('form'); // Track registration step

  useEffect(() => {
    document.title = "Register | Golden ERA";
  }, []);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    confirmPassword: ''
  });
  const [otp, setOtp] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0); // Timer for OTP resend

  // Clear any existing registration email when component mounts
  useEffect(() => {
    localStorage.removeItem('registrationEmail');
    localStorage.removeItem('userData');
  }, []);

  // Timer effect for OTP resend
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (otpTimer > 0) {
      timer = setTimeout(() => setOtpTimer(otpTimer - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [otpTimer]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setOtp(e.target.value);
    if (errors.otp) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.otp;
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\d{10}$/.test(formData.phone)) {
      newErrors.phone = 'Phone number must be 10 digits';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    return newErrors;
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors = validateForm();

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      // Send OTP
      const response = await fetch('/api/send-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Move to OTP verification step
        setStep('otp');
        setOtpTimer(30); // Set 30 second timer for resend
      } else {
        // Handle OTP sending errors
        setErrors({ general: data.error || 'Failed to send OTP' });
      }
    } catch (error) {
      console.error('Failed to send OTP:', error);
      setErrors({ general: 'Failed to send OTP. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!otp.trim()) {
      setErrors({ otp: 'OTP is required' });
      return;
    }

    setIsSubmitting(true);

    try {
      // Verify OTP
      const response = await fetch('/api/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          otp: otp,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // OTP verified, proceed with registration
        await handleRegister();
      } else {
        // Handle OTP verification errors
        setErrors({ otp: data.error || 'Invalid OTP' });
      }
    } catch (error) {
      console.error('Failed to verify OTP:', error);
      setErrors({ otp: 'Failed to verify OTP. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async () => {
    try {
      // Call the actual registration API
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Store user data in localStorage, including the address
        const userData = {
          id: data.userId,
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: formData.address // Include the address
        };
        localStorage.setItem('userData', JSON.stringify(userData));

        // On successful registration, redirect directly to all items
        router.push('/dashboard/all-items');
      } else {
        // Handle registration errors
        setErrors({ general: data.error || 'Registration failed' });
      }
    } catch (error) {
      console.error('Registration failed:', error);
      setErrors({ general: 'Registration failed. Please try again.' });
    }
  };

  const handleResendOtp = async () => {
    if (otpTimer > 0) return; // Prevent resending if timer is active

    setIsSubmitting(true);

    try {
      // Send OTP
      const response = await fetch('/api/send-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setOtpTimer(30); // Reset timer
      } else {
        setErrors({ general: data.error || 'Failed to resend OTP' });
      }
    } catch (error) {
      console.error('Failed to resend OTP:', error);
      setErrors({ general: 'Failed to resend OTP. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Render form step
  if (step === 'form') {
    return (
      <div className="min-h-screen  py-12 px-4 sm:px-6 lg:px-8"
        style={{
          backgroundImage: 'url("/bg6.jpg")',
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          backgroundBlendMode: "multiply"
        }}
      >
        <div className="max-w-md w-full mx-auto bg-white/80 rounded-xl shadow-md overflow-hidden p-8">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <img src="/logo.png" alt="Golden Era Logo" className="h-16 md:h-20 w-auto object-contain" />
            </div>
            <h2 className="text-3xl font-bold text-amber-900">Create Account</h2>
            <p className="mt-2 text-gray-600">Join GoldenEra to start collecting antique treasures</p>
          </div>

          <form onSubmit={handleSendOtp} className="space-y-6">
            {errors.general && <p className="text-sm text-red-600 bg-red-50 p-3 rounded">{errors.general}</p>}

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                Full Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900 ${errors.name ? 'border-red-500' : 'border-gray-300'
                  }`}
                placeholder="Enter your full name"
              />
              {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900 ${errors.email ? 'border-red-500' : 'border-gray-300'
                  }`}
                placeholder="your.email@example.com"
              />
              {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                maxLength={10}
                value={formData.phone}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900 ${errors.phone ? 'border-red-500' : 'border-gray-300'
                  }`}
                placeholder="1234567890"
              />
              {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone}</p>}
            </div>

            <div>
              <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
                Address
              </label>
              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                rows={3}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900 ${errors.address ? 'border-red-500' : 'border-gray-300'
                  }`}
                placeholder="Enter your full address"
              />
              {errors.address && <p className="mt-1 text-sm text-red-600">{errors.address}</p>}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900 ${errors.password ? 'border-red-500' : 'border-gray-300'
                  }`}
                placeholder="Create a password"
              />
              <p className="mt-1 text-xs text-gray-500 italic">
                Password must be at least 6 characters.
              </p>
              {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900 ${errors.confirmPassword ? 'border-red-500' : 'border-gray-300'
                  }`}
                placeholder="Confirm your password"
              />
              {errors.confirmPassword && <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>}
            </div>

            <div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition duration-300 disabled:opacity-50 flex items-center justify-center"
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {step === 'form' ? 'Sending OTP...' : 'Verifying...'}
                  </>
                ) : (
                  step === 'form' ? 'Send OTP' : 'Verify OTP'
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Already have an account?{' '}
              <button
                onClick={() => router.push('/login')}
                className="font-medium text-amber-600 hover:text-amber-500"
              >
                Sign in
              </button>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Render OTP verification step
  return (
    <div className="min-h-screen  py-12 px-4 sm:px-6 lg:px-8"
      style={{
        backgroundImage: 'url("/bg6.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundBlendMode: "multiply"
      }}
    >
      <div className="max-w-md w-full mx-auto bg-white/80 rounded-xl shadow-md overflow-hidden p-8">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <img src="/logo.png" alt="Golden Era" className="h-16 md:h-20 w-auto object-contain" />
          </div>
          <h2 className="text-3xl font-bold text-amber-900">Verify Your Email</h2>
          <p className="mt-2 text-gray-600">Enter the OTP sent to {formData.email}</p>
        </div>

        <form onSubmit={handleVerifyOtp} className="space-y-6">
          {errors.general && <p className="text-sm text-red-600 bg-red-50 p-3 rounded">{errors.general}</p>}

          <div>
            <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-1">
              OTP
            </label>
            <input
              id="otp"
              name="otp"
              type="text"
              value={otp}
              onChange={handleOtpChange}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900 ${errors.otp ? 'border-red-500' : 'border-gray-300'
                }`}
              placeholder="Enter 6-digit OTP"
              maxLength={6}
            />
            {errors.otp && <p className="mt-1 text-sm text-red-600">{errors.otp}</p>}
          </div>

          <div className="flex justify-between items-center">
            <button
              type="button"
              onClick={() => setStep('form')}
              className="text-amber-600 hover:text-amber-800 font-medium"
            >
              ← Back to Form
            </button>

            <button
              type="button"
              onClick={handleResendOtp}
              disabled={isSubmitting || otpTimer > 0}
              className={`font-medium ${otpTimer > 0 ? 'text-gray-400' : 'text-amber-600 hover:text-amber-800'}`}
            >
              {otpTimer > 0 ? `Resend OTP in ${otpTimer}s` : 'Resend OTP'}
            </button>
          </div>

          <div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition duration-300 disabled:opacity-50 flex items-center justify-center"
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Verifying...
                </>
              ) : (
                'Verify OTP'
              )}
            </button>
          </div>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Already have an account?{' '}
            <button
              onClick={() => router.push('/login')}
              className="font-medium text-amber-600 hover:text-amber-500"
            >
              Sign in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}