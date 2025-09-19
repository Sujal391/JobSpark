"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { authApi } from "@/lib/api";
import { STORAGE_KEYS } from "@/lib/config";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [otpReference, setOtpReference] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // Check for stored email when the component mounts
  useEffect(() => {
    const storedEmail = Cookies.get(STORAGE_KEYS.USER_EMAIL);
    if (storedEmail) {
      setEmail(storedEmail);
    }
    const storedRememberMe = Cookies.get("rememberMe");
    if (storedRememberMe === "true") {
      setRememberMe(true);
    }
  }, []);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !email.includes("@")) {
      setError("Please enter a valid email address");
      return;
    }

    if (!password) {
      setError("Password is required");
      return;
    }

    setIsLoading(true);

    try {
      // Step 1: Call Login API to match password and potentially send OTP
      const loginResponse: any = await authApi.login({ email, password });

      // Check if the login response contains an otpRef, indicating OTP was sent
      if (loginResponse?.otpRef) {
        if (loginResponse?.isRememberMe || loginResponse?.user?.isRememberMe) {
          // If remember me is true, skip OTP and redirect directly
          // Store userId, token, userEmail, and userRole if present
          const user = loginResponse.user || {};
          const userRole = loginResponse.userRole || user.userRole;
          if (loginResponse.id || user.id) {
            // Cookies.set("userId", loginResponse.id || user.id);
          }
          if (loginResponse.token || user.token) {
            Cookies.set("token", loginResponse.token || user.token);
            Cookies.set("token", loginResponse.token || user.token);
          }
          if (loginResponse.email || user.email) {
            // Cookies.set(
            //   "userEmail",
            //   loginResponse.email || user.email
            // );
          }
          if (userRole) {
            Cookies.set("userRole", userRole);
          }
          // Redirect to dashboard after successful login based on userRole
          if (userRole === "CLIENT") {
            router.push("/client/dashboard");
          } else if (userRole === "FREELANCER") {
            router.push("/dashboard");
          } else {
            router.push("/dashboard");
          }
          return;
        }
        // If remember me is false, show OTP page
        setOtpReference(loginResponse.otpRef);
        setIsCodeSent(true); // Move to OTP verification div
      } else {
        // If no otpRef, assume direct login (or handle as per your application's flow)
        const user = loginResponse.user || {};
        const userRole = loginResponse.userRole || user.userRole;
        if (loginResponse.id || user.id) {
          // Cookies.set("userId", loginResponse.id || user.id);
        }
        if (loginResponse.token || user.token) {
          Cookies.set("token", loginResponse.token || user.token);
          Cookies.set("token", loginResponse.token || user.token);
        }
        if (loginResponse.email || user.email) {
          // Cookies.set("userEmail", loginResponse.email || user.email);
        }
        if (userRole) {
          Cookies.set("userRole", userRole);
        }
        if (rememberMe) {
          // Cookies.set(STORAGE_KEYS.USER_EMAIL, email);
          Cookies.set("rememberMe", "true");
        } else {
          // Cookies.remove(STORAGE_KEYS.USER_EMAIL);
          Cookies.remove("rememberMe");
        }
        // Redirect to dashboard after successful login based on userRole
        if (userRole === "CLIENT") {
          router.push("/client/dashboard");
        } else {
          router.push("/dashboard");
        }
      }
    } catch (err: any) {
      console.error("Login error:", err);
      setError(
        err.message || "An unexpected error occurred. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!verificationCode || verificationCode.length !== 6) {
      setError("Please enter a 6-digit verification code");
      return;
    }

    if (!otpReference) {
      setError("OTP reference not found. Please try logging in again.");
      return;
    }

    setIsLoading(true);

    try {
      // Call API to verify login OTP
      const verifyResponse = await authApi.verifyLoginOtp({
        email,
        otp: verificationCode,
        otpRef: otpReference,
      });

      // Store userId, token, userEmail, and userRole if present
      const verifyData = verifyResponse as any;
      if (verifyData.id) {
        // Cookies.set("userId", verifyData.id);
      }
      if (verifyData.token) {
        Cookies.set("token", verifyData.token);
        Cookies.set("token", verifyData.token);
      }
      if (verifyData.email) {
        // Cookies.set("userEmail", verifyData.email);
      }
      // Store userRole from nested user object if present
      const userRole =
        verifyData.userRole || (verifyData.user && verifyData.user.userRole);
      if (userRole) {
        Cookies.set("userRole", userRole);
      }

      setOtpReference("");
      // Save email to local storage
      // Cookies.set(STORAGE_KEYS.USER_EMAIL, email);
      // Redirect to dashboard after successful login based on userRole
      if (userRole === "CLIENT") {
        router.push("/client/dashboard");
      } else {
        router.push("/dashboard");
      }
    } catch (error: any) {
      console.error("Error verifying code:", error);
      setError(error.message || "Failed to verify code. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900">
      <div className="relative bg-gray-800 rounded-xl p-8 shadow-lg max-w-xl w-full">
        <div className="relative left-1 top-3">
          <Link
            href="/"
            className="flex items-center text-purple-400 hover:text-purple-300 text-sm"
          >
            <span className="mr-1">&#8592;</span> {/* Unicode left arrow */}
            Return to Home
          </Link>
        </div>
        <div className="text-center">
          <h1 className="text-3xl font-bold text-yellow-400 mt-8">
            Login to <br /> QAENGINEER.IO
          </h1>
          <p className="text-gray-200 mb-6">Continue your journey with us</p>
        </div>

        {!isCodeSent ? (
          <form onSubmit={handleSendCode} className="space-y-4">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-300 mb-1"
              >
                Enter your email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="w-full p-4 border bg-gray-900 border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {error && error.toLowerCase().includes("email") && (
                <p className="mt-1 text-sm text-red-500">{error}</p>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-300 mb-1"
              >
                Enter your password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  className="w-full p-4 border bg-gray-900 border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 pr-10"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm leading-5 text-gray-400"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <img
                      src="/eye_open_icon.svg"
                      alt="Hide password"
                      className="h-5 w-5 cursor-pointer"
                    />
                  ) : (
                    <img
                      src="/eye_closed_icon.svg"
                      alt="Show password"
                      className="h-5 w-5 cursor-pointer"
                    />
                  )}
                </button>
              </div>
              {error && error.toLowerCase().includes("password") && (
                <p className="mt-1 text-sm text-red-500">{error}</p>
              )}
            </div>

            <div className="flex items-center justify-between mt-2 mb-2">
              <label
                htmlFor="rememberMe"
                className="flex items-center cursor-pointer"
              >
                <input
                  id="rememberMe"
                  name="rememberMe"
                  type="checkbox"
                  className="w-4 h-4 bg-gray-900 border-2 border-purple-500 rounded checked:bg-purple-500 focus:ring-purple-500"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span className="ml-2 text-white text-sm">Remember me</span>
              </label>
              <Link
                href="/forgot-password"
                className="text-purple-400 hover:text-purple-300 text-sm"
              >
                Forgot your password?
              </Link>
            </div>

            {error &&
              !(
                error.toLowerCase().includes("email") ||
                error.toLowerCase().includes("password")
              ) && (
                <div className="text-red-500 text-sm text-center">{error}</div>
              )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isLoading}
                className="bg-yellow-400 text-black hover:bg-yellow-300 font-medium px-8 py-3 rounded-lg shadow transition-colors w-full cursor-pointer"
              >
                {isLoading ? "Logging in..." : "Login"}
              </button>
            </div>
            <div className="text-center mt-2 flex flex-col justify-center items-center gap-1 text-sm">
              <div>
                <span className="text-gray-300">Don't have a freelancer account?</span>
                <Link
                  href="/job-wizard"
                  className="text-yellow-400 hover:text-yellow-300 font-medium underline ml-1"
                >
                  Register here
                </Link>
              </div>
              <div>
                <span className="text-gray-300">Don't have a client account?</span>
                <Link
                  href="/client/client-register"
                  className="text-yellow-400 hover:text-yellow-300 font-medium underline ml-1"
                >
                  Register here
                </Link>
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleVerifyCode} className="space-y-6">
            <div className="mb-6 text-center">
              <div className="text-sm text-green-400 mb-1">
                Verification code sent to
              </div>
              <div className="font-medium text-white">{email}</div>
            </div>
            <div>
              <label
                htmlFor="code"
                className="block text-sm font-medium text-gray-300 mb-1"
              >
                Enter verification code
              </label>
              <input
                id="code"
                name="code"
                type="text"
                required
                autoFocus
                className="w-full p-4 letter-spacing-wide font-mono border bg-gray-900 border-gray-600 rounded-lg text-white text-center text-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="000000"
                maxLength={6}
                value={verificationCode}
                onChange={(e) =>
                  setVerificationCode(e.target.value.replace(/[^0-9]/g, ""))
                }
              />
            </div>
            {error && (
              <div className="text-red-500 text-sm text-center">{error}</div>
            )}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isLoading}
                className="bg-yellow-400 text-black hover:bg-yellow-300 font-medium px-8 py-3 rounded-lg shadow transition-colors w-full cursor-pointer"
              >
                {isLoading ? "Verifying..." : "Verify"}
              </button>
            </div>
            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  setIsCodeSent(false);
                  setEmail("");
                  setPassword("");
                  setError("");
                }}
                className="text-purple-400 hover:text-purple-300 text-sm cursor-pointer"
              >
                Use a different email
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
