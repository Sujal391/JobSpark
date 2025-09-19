'use client';

import React, { useState, useEffect } from 'react';
import { fetchApi } from "@/lib/fetchApi";
import Cookies from "js-cookie";

interface EmailVerificationProps {
  email: string;
  onVerificationComplete: () => void;
  otpRef?: string | null;
}

interface Application {
  id: string;
  candidateName: string;
  email: string;
  position: string;
  specialization: string;
  seniority: string;
  experience: string;
  status: 'under_review' | 'approved_for_interview' | 'rejected';
  appliedDate: string;
  skills?: string[];
  resumeUrl?: string;
  notes?: string;
}

export default function EmailVerification({ email, otpRef, onVerificationComplete }: EmailVerificationProps) {
  const [isResending, setIsResending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [otp, setOtp] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [otpReference, setOtpReference] = useState<string>('');
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  
  // Function to store OTP data
  const storeOtpData = (otpRef: string) => {
    setOtpReference(otpRef);
    // Cookies.set('otpRef', otpRef);
  };

  // // Function to clear OTP data
  // const clearOtpData = () => {
  //   // setOtpReference('');
  //   // Cookies.remove('otpRef');
  // };

  // Check for existing OTP reference on mount
  // useEffect(() => {
  //   // const storedOtpRef = Cookies.get('otpRef');
    
  //   if (storedOtpRef) {
  //     setOtpReference(storedOtpRef);
  //     setIsInitialLoad(false);
  //   } else {
  //     sendInitialOtp();
  //   }
  // }, [email]);

  useEffect(() => {
    if (otpRef) {
      setOtpReference(otpRef);
     } 
  }, [otpRef]);

  const sendInitialOtp = async () => {
    if (!isInitialLoad) {
      return;
    }
    
    setIsResending(true);
    setError('');
    try {
      const data = await fetchApi("/user-auth/resend-verification", {
        method: 'POST',
        body: JSON.stringify({ email })
      });
      if (data?.otpRef) {
        storeOtpData(data.otpRef);
      } else {
        console.warn("otpRef not found in initial OTP send response.", data);
      }
    } catch (err: any) {
      console.error('Error sending initial verification email:', err);
      setError(err.message || 'Failed to send verification email');
    } finally {
      setIsResending(false);
      setIsInitialLoad(false);
    }
  };

  const handleResend = async () => {
    setIsResending(true);
    setError('');
    try {
      const data = await fetchApi("/user-auth/resend-verification", {
        method: 'POST',
        body: JSON.stringify({ email })
      });
      if (data?.otpRef) {
        storeOtpData(data.otpRef);
      }
    } catch (error: any) {
      console.error('Error resending verification email:', error);
      setError(error.message || 'Failed to resend verification email');
    } finally {
      setIsResending(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp) {
      setError('Please enter the OTP');
      return;
    }

    if (!otpReference) {
      console.error("No OTP Reference available for verification");
      setError('OTP reference not found. Please request a new OTP.');
      return;
    }

    setIsVerifying(true);
    setError('');

    try {
      const data = await fetchApi("/user-auth/verify-email", {
        method: 'POST',
        body: JSON.stringify({ 
          email,
          otp,
          otpRef: otpReference
        })
      });
      if (data && data?.user) {
        Cookies.set("token", data?.user?.token);
        // Cookies.set('userId', data?.user?.id);
      }
      // Clear OTP data after successful verification
      // clearOtpData();
      
      // Call the onVerificationComplete callback
      onVerificationComplete();
    } catch (error: any) {
      console.error('Error verifying email:', error);
      if (error.message?.includes('expired') || error.message?.includes('invalid')) {
        setError('Invalid or expired OTP. Please check and try again.');
      } else {
        setError(error.message || 'Failed to verify email');
      }
    } finally {
      setIsVerifying(false);
    }
  };
  
  return (
    <div className="">
      <div className="w-full max-w-2xl mx-auto flex flex-col items-center justify-center">
        <div className="text-center w-full">
          <div className="mx-auto flex items-center justify-center h-28 w-28 rounded-full bg-blue-900 mb-8">
            <svg className="h-20 w-20 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
        </div>
        
        <h2 className="text-4xl font-bold text-white mb-8">Verify your email</h2>
        
        <div className="bg-blue-900/30 text-blue-300 font-medium py-4 px-5 rounded-md mb-8 text-xl">
          {email}
        </div>
        
        <p className="text-center text-gray-400 mb-8 text-lg max-w-xl mx-auto leading-relaxed">
          We've sent an OTP to your email address. <br />
          Please check your inbox and enter the OTP to verify your account.
        </p>
        
        <div className="w-full max-w-md mx-auto mb-4">
          <input
            type="text"
            id="otp"
            name="otp"
            className="w-full p-4 border bg-gray-900 border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white text-center text-xl tracking-widest"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            maxLength={6}
          />
          {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
        </div>

        <div className="flex flex-col space-y-4 max-w-md w-full mx-auto">
          <div>
            <button
              onClick={handleVerifyOTP}
              disabled={isVerifying}
              className="w-full p-4 bg-yellow-400 hover:bg-yellow-500 text-black font-medium rounded-lg transition-colors text-base cursor-pointer"
            >
              {isVerifying ? 'Verifying...' : 'Verify Email'}
            </button>
          </div>

          <div>
            <button
              onClick={handleResend}
              disabled={isResending}
              className="w-full p-4 bg-gray-800 hover:bg-gray-700 text-white font-medium rounded-lg transition-colors text-base cursor-pointer"
            >
              {isResending ? 'Sending...' : 'Resend OTP'}
            </button>
          </div>
        </div>
        
        <div className="mt-8 text-base text-gray-500">
          Didn't receive the email? Check your spam folder or try another email address.
        </div>
      </div>
    </div>
  );
} 