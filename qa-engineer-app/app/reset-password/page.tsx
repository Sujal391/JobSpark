'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import UniversalLoader from '../components/JobWizard/components/UniversalLoader';
import { fetchApi } from "@/lib/fetchApi";

function ResetPasswordForm() {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const email = searchParams.get('email');

  useEffect(() => {
    if (!token || !email) {
      setError('Invalid or missing reset password link. Please request a new one.');
    }
  }, [token, email]);

  const validatePassword = (password: string) => {
    if (password.length < 8) {
      return 'Password must be at least 8 characters long.';
    }
    if (!/[A-Z]/.test(password)) {
      return 'Password must contain at least one uppercase letter.';
    }
    if (!/[a-z]/.test(password)) {
      return 'Password must contain at least one lowercase letter.';
    }
    if (!/[0-9]/.test(password)) {
      return 'Password must contain at least one number.';
    }
    if (!/[!@#$%^&*()_+\-=\[\]{};':",.<>/?]/.test(password)) {
      return 'Password must contain at least one special character.';
    }
    return ''; // No error
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!token || !email) {
      setError('Invalid or missing reset password link. Please request a new one.');
      return;
    }

    const passwordError = validatePassword(newPassword);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setMessage('Your password has been successfully reset. Redirecting to dashboard...');
    setIsLoading(true);

    try {
      const data = await fetchApi("/user-auth/reset-password", {
        method: 'POST',
        body: JSON.stringify({
          email,
          token,
          password: newPassword,
          confirmPassword: confirmPassword
        })
      });

      if (!data) {
        throw new Error('Failed to reset password. Please try again.');
      }
      if (data?.message?.includes('Invalid or expired token')) {
          throw new Error('The reset link is invalid or has expired. Please request a new one.');
      } else if (data?.message?.includes('Password does not meet requirements')) {
          throw new Error('New password does not meet the complexity requirements.');
      } else if (data?.message && data?.message !== 'Password reset successful') {
        throw new Error(data?.message || 'Failed to reset password. Please try again.');
      }
        router.push('/dashboard');

    } catch (err: any) {
      console.error('Error resetting password:', err);
      setError(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center">
      <div className="w-full max-w-md p-8 space-y-8 rounded-xl">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold mb-2">Reset Your Password</h1>
          <p className="text-gray-400">Enter your new password below.</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div>
            <label htmlFor="newPassword" className="block text-sm font-medium text-gray-300 mb-1">
              New Password
            </label>
            <div className="relative">
              <input
                id="newPassword"
                name="newPassword"
                type={showNewPassword ? "text" : "password"}
                required
                className="w-full p-4 border bg-black border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white pr-10"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm leading-5 text-gray-400"
              >
                {showNewPassword ? (
                  <img src="/eye_open_icon.svg" alt="Hide password" className="h-5 w-5 cursor-pointer" />
                ) : (
                  <img src="/eye_closed_icon.svg" alt="Show password" className="h-5 w-5 cursor-pointer" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300 mb-1">
              Confirm New Password
            </label>
            <div className="relative">
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmNewPassword ? "text" : "password"}
                required
                className="w-full p-4 border bg-black border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white pr-10"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowConfirmNewPassword(!showConfirmNewPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm leading-5 text-gray-400"
              >
                {showConfirmNewPassword ? (
                  <img src="/eye_open_icon.svg" alt="Hide password" className="h-5 w-5 cursor-pointer" />
                ) : (
                  <img src="/eye_closed_icon.svg" alt="Show password" className="h-5 w-5 cursor-pointer" />
                )}
              </button>
            </div>
          </div>

          {message && <div className="text-green-500 text-sm">{message}</div>}
          {error && <div className="text-red-500 text-sm">{error}</div>}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center py-4 px-4 border border-transparent rounded-lg shadow-sm text-lg font-medium text-black bg-yellow-400 hover:bg-yellow-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 cursor-pointer"
          >
            {isLoading ? 'Resetting...' : 'Reset Password'}
          </button>
          
          <div className="text-center mt-4">
            <Link href="/login" className="text-purple-400 hover:text-purple-300 text-sm">
              Back to Login
            </Link>
          </div>
        </form>

        {isLoading && <UniversalLoader text="Redirecting..." />}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black text-white flex items-center justify-center">Loading...</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
} 