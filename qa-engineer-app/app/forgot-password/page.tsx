'use client';

import { useState } from 'react';
import Link from 'next/link';
import { fetchApi } from "@/lib/fetchApi";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setIsLoading(true);

    try {
      const data = await fetchApi("/user-auth/forgot-password", {
        method: 'POST',
        body: JSON.stringify({ email })
      });

      if (!data) {
        throw new Error('Failed to send reset link. Please try again.');
      }
        // Check for specific backend messages, e.g., if user doesn't exist
      if (data?.message?.includes('User with this email not found')) {
          throw new Error('No account found with that email address.');
      }
      setMessage('Link has been sent to your email.');
      setEmail(''); // Clear email field on success
    } catch (err: any) {
      console.error('Error sending reset link:', err);
      setError(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center">
      <div className="w-full max-w-md p-8 space-y-8 rounded-xl">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold mb-2">Forgot Password?</h1>
          <p className="text-gray-400">Enter your email to receive a password reset link.</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="w-full p-4 border bg-black border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {message && <div className="text-green-500 text-sm">{message}</div>}
          {error && <div className="text-red-500 text-sm">{error}</div>}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center py-4 px-4 border border-transparent rounded-lg shadow-sm text-lg font-medium text-black bg-yellow-400 hover:bg-yellow-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 cursor-pointer"
          >
            {isLoading ? 'Sending...' : 'Send Link'}
          </button>
          
          <div className="text-center mt-4">
            <Link href="/login" className="text-purple-400 hover:text-purple-300 text-sm">
              Back to Login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
} 