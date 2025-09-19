"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { apiFetch } from "../lib/fetch";
import { useDispatch } from "react-redux";
import { setUser } from "@/redux/userSlice";

export default function Home() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Added OTP related states
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [resendingOtp, setResendingOtp] = useState(false);
  const [otpRef, setOtpRef] = useState("");
  const [rememberMeOtp, setRememberMeOtp] = useState(false);

  // Add forgot password related states
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState("");
  const [forgotPasswordStatus, setForgotPasswordStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [forgotPasswordError, setForgotPasswordError] = useState("");
  const authToken = Cookies.get("authToken");
  const dispatch = useDispatch();

  // Check for stored verification reference when OTP modal opens
  useEffect(() => {
    if (showOtpModal) {
      const storedRef = localStorage.getItem("otpRef");
      if (storedRef && !otpRef) {
        setOtpRef(storedRef);
      } else if (!storedRef && !otpRef) {
        console.warn(
          "No otpRef found in state or localStorage when OTP modal opened"
        );
      }
    }
  }, [showOtpModal, otpRef]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // Check if user is already remembered - look for a special token in localStorage
      const rememberedUser = localStorage.getItem("rememberedUser");
      const rememberedToken = localStorage.getItem("rememberedToken");
      const rememberedExpiry = localStorage.getItem("rememberedExpiry");

      // If we have a remembered token, check if it's still valid (not expired)
      let isRemembered = false;
      if (rememberedUser && rememberedToken && rememberedExpiry) {
        const expiry = parseInt(rememberedExpiry, 10);
        const now = Date.now();

        // Check if the token is still valid based on expiry time
        if (now < expiry && rememberedUser === email) {
          isRemembered = true;

          try {
            // Validate the token with the who-am-i API before using it
            const validationResponse = await fetch(
              `${process.env.NEXT_PUBLIC_API_URL}/admin/auth/who-am-i`,
              {
                method: "GET",
                headers: {
                  Authorization: `Bearer ${rememberedToken}`,
                  "Content-Type": "application/json",
                },
              }
            );

            if (validationResponse.ok) {
              // Token is valid - we can bypass 2FA
              Cookies.set("authToken", rememberedToken);

              // Store user data from the validation response
              const userData = await validationResponse.json();
              if (userData && userData.user) {
                localStorage.setItem("userData", JSON.stringify(userData.user));
                localStorage.setItem(
                  "userDataTimestamp",
                  Date.now().toString()
                );
              }

              // Redirect to admin dashboard
              router.push("/admin");
              return;
            } else {
              // Token validation failed - clear remembered state
              console.warn(
                "Remembered token is invalid, clearing remembered state"
              );
              localStorage.removeItem("rememberedUser");
              localStorage.removeItem("rememberedToken");
              localStorage.removeItem("rememberedExpiry");
              isRemembered = false;
            }
          } catch (validationError) {
            console.error(
              "Error validating remembered token:",
              validationError
            );
            localStorage.removeItem("rememberedUser");
            localStorage.removeItem("rememberedToken");
            localStorage.removeItem("rememberedExpiry");
            isRemembered = false;
          }
        } else {
          // Token expired or email doesn't match, clear remembered data
          localStorage.removeItem("rememberedUser");
          localStorage.removeItem("rememberedToken");
          localStorage.removeItem("rememberedExpiry");
        }
      }

      // Prepare the login payload
      const loginPayload = {
        email,
        password,
      };

      // Make the API call to the authentication endpoint
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(loginPayload),
        }
      );

      // Parse the response
      const data = await response.json();

      // Check if response is successful
      if (
        response.status === 200 ||
        response.status === 201 ||
        (response.ok && data.success === true)
      ) {
        // IMPORTANT: Check if direct token is provided (no OTP needed)
        // This could happen if the API recognizes the device or user has remember me set
        // Look for token in common locations
        const tokenFields = [
          "token",
          "accessToken",
          "access_token",
          "authToken",
          "auth_token",
          "jwt",
          "idToken",
        ];
        let authToken: string | null = null;

        // Check response root
        for (const field of tokenFields) {
          if (data[field]) {
            authToken = data[field] as string;
            break;
          }
        }

        // Check data property if exists
        if (!authToken && data.data) {
          for (const field of tokenFields) {
            if (data.data[field]) {
              authToken = data.data[field] as string;
              break;
            }
          }
        }

        // Check session property if exists
        if (!authToken && data.session && data.session.accessToken) {
          authToken = data.session.accessToken;
        }

        // If we got a token directly, we can skip OTP verification
        if (authToken) {
          Cookies.set("authToken", authToken);
          Cookies.set("role", data?.role);

          // Store user data
          if (data.user) {
            localStorage.setItem("userData", JSON.stringify(data.user));
            localStorage.setItem("userDataTimestamp", Date.now().toString());
          } else if (data.userData) {
            localStorage.setItem("userData", JSON.stringify(data.userData));
            localStorage.setItem("userDataTimestamp", Date.now().toString());
          } else if (data.data && data.data.user) {
            localStorage.setItem("userData", JSON.stringify(data.data.user));
            localStorage.setItem("userDataTimestamp", Date.now().toString());
          }

          if (data?.role === "SUPER_ADMIN") {
            // Redirect to admin dashboard
            router.push("/admin");
          } else {
            router.push("/interviewer");
          }
          return;
        }

        // Extract and store session information for OTP verification
        let sessionToken = "";

        // Check multiple places for session token
        if (data.sessionToken) {
          sessionToken = data.sessionToken;
        } else if (data.session && data.session.id) {
          sessionToken = data.session.id;
        } else if (data.session && data.session.sessionToken) {
          sessionToken = data.session.sessionToken;
        }

        if (sessionToken) {
          Cookies.set("sessionToken", sessionToken);

          // Try to extract OTP reference from session data
          let otpRef = "";

          if (data.otpRef) {
            otpRef = data.otpRef;
          } else if (data.session && data.session.otpRef) {
            otpRef = data.session.otpRef;
          } else {
            // Use session ID as fallback OTP reference
            otpRef = sessionToken;
          }

          if (otpRef) {
            localStorage.setItem("otpRef", otpRef);
            setOtpRef(otpRef);
          } else {
            console.error("No OTP reference found in response");
          }
        }
        if (data.otpRef) {
          localStorage.setItem("otpRef", data.otpRef);
          setOtpRef(data.otpRef);
        } else {
          console.error("No OTP reference found in response");
        }

        // Show OTP verification modal
        setShowOtpModal(true);
      } else {
        // Handle login failure
        const errorMessage =
          data.message || data.error || "Authentication failed";
        throw new Error(errorMessage);
      }
    } catch (error) {
      console.error("Login error:", error);
      setError(
        error instanceof Error
          ? error.message
          : "Login failed. Please check your credentials."
      );
    }
    setIsLoading(false);
  };

  const handleVerifyOtp = async () => {
    if (!otp || otp.length < 4) {
      setOtpError("Please enter a valid OTP code");
      return;
    }

    setVerifyingOtp(true);
    setOtpError("");

    try {
      // Get session information
      const sessionToken = Cookies.get("sessionToken");
      const otpReference = localStorage.getItem("otpRef") || otpRef;

      // Check if we have the required data
      if (!otpReference) {
        setOtpError(
          "Missing verification reference. Please try logging in again."
        );
        setShowOtpModal(false);
        return;
      }

      // Build a minimal payload with essential fields - simplify to match API expectations
      const payload = {
        otp: otp, // API will convert string to number if needed
        otpRef: otpReference,
        isRememberMe: rememberMeOtp,
      };

      // Send verification request
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/auth/otp-verify`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (response.ok) {
        // Clean up temporary data
        Cookies.remove("sessionToken");
        localStorage.removeItem("otpRef");

        // Extract authentication token
        let authToken = null;

        // Check common locations for token
        if (data.accessToken) authToken = data.accessToken;
        else if (data.token) authToken = data.token;
        else if (data.authToken) authToken = data.authToken;
        else if (data.session && data.session.accessToken)
          authToken = data.session.accessToken;

        if (authToken) {
          // Store the token
          Cookies.set("authToken", authToken);
          Cookies.set("role", data?.role);

          // Handle remember me if selected
          if (rememberMeOtp) {
            const thirtyDaysFromNow = Date.now() + 30 * 24 * 60 * 60 * 1000;
            localStorage.setItem("rememberedUser", email);
            Cookies.set("rememberedToken", authToken);
            localStorage.setItem(
              "rememberedExpiry",
              thirtyDaysFromNow.toString()
            );
          }

          // Store user data if available
          if (data.user) {
            localStorage.setItem("userData", JSON.stringify(data.user));
            localStorage.setItem("userDataTimestamp", Date.now().toString());
          }

          if (data?.role === "SUPER_ADMIN") {
            // Redirect to dashboard
            router.push("/admin");
          } else {
            router.push("/interviewer");
          }
        } else {
          console.warn("No auth token found in successful response");
          setOtpError(
            "Verification successful, but authentication token missing."
          );
        }
      } else {
        // Handle verification failure
        const errorMessage =
          data.message || data.error || "Verification failed";
        console.error("OTP verification failed:", errorMessage);

        // If specifically related to OTP reference
        if (
          errorMessage.toLowerCase().includes("otp reference") ||
          errorMessage.toLowerCase().includes("reference") ||
          response.status === 400
        ) {
          setOtpError("Invalid verification session. Please log in again.");

          // Clear any stored references that might be invalid
          localStorage.removeItem("otpRef");
          Cookies.remove("sessionToken");

          // Close modal without delay
          setShowOtpModal(false);
        } else {
          // For other errors
          setOtpError(errorMessage);
        }
      }
    } catch (error) {
      console.error("Error during OTP verification:", error);
      setOtpError("Verification failed. Please try again.");
    } finally {
      setVerifyingOtp(false);
    }
  };

  // Add handler for resending OTP
  const handleResendOtp = async () => {
    try {
      setResendingOtp(true);
      setOtpError("");

      // Get stored OTP reference
      const storedOtpRef = localStorage.getItem("otpRef") || otpRef;

      if (!storedOtpRef) {
        console.error(
          "Missing verification reference for OTP resend. Please try logging in again."
        );
        setOtpError(
          "Missing verification reference. Please try logging in again."
        );

        // Close OTP modal without delay
        setShowOtpModal(false);
        // Clear stale data
        Cookies.remove("sessionToken");
        localStorage.removeItem("otpRef");

        setResendingOtp(false);
        return;
      }

      // Get the session token if it exists
      const sessionToken = Cookies.get("sessionToken");

      // Prepare the payload
      const resendPayload: {
        otpRef: string;
        accessToken?: string;
      } = {
        otpRef: storedOtpRef,
      };

      // Add access token if available
      if (sessionToken) {
        resendPayload.accessToken = sessionToken;
      }

      // Make the API call to resend OTP
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/auth/otp-resend`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(resendPayload),
        }
      );

      const data = await response.json();

      if (response.ok) {
        // Show success message
        setOtpError(
          "Verification code resent successfully. Please check your email or phone."
        );

        // Check if a new OTP reference was provided and update if needed
        if (data.otpRef || data.otp_ref || data.reference) {
          const newOtpRef = data.otpRef || data.otp_ref || data.reference;
          setOtpRef(newOtpRef);
          localStorage.setItem("otpRef", newOtpRef);
        }
      } else {
        // Handle error
        const errorMessage =
          data.message || data.error || "Failed to resend verification code";
        setOtpError(errorMessage);
      }
    } catch (error) {
      console.error("Error resending OTP:", error);
      setOtpError(
        error instanceof Error
          ? error.message
          : "Failed to resend verification code"
      );
    } finally {
      setResendingOtp(false);
    }
  };

  // Handle forgot password request
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate email
    if (!forgotPasswordEmail || !forgotPasswordEmail.includes("@")) {
      setForgotPasswordError("Please enter a valid email address");
      return;
    }

    setForgotPasswordStatus("loading");
    setForgotPasswordError("");

    try {
      // Make API call to request password reset
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/auth/forgot-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email: forgotPasswordEmail }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setForgotPasswordStatus("success");
        // Display success message
        setForgotPasswordError("");
      } else {
        // Handle error from API
        const errorMessage =
          data.message ||
          data.error ||
          "Failed to process password reset request";
        throw new Error(errorMessage);
      }
    } catch (error) {
      console.error("Forgot password error:", error);
      setForgotPasswordStatus("error");
      setForgotPasswordError(
        error instanceof Error
          ? error.message
          : "Failed to process your request"
      );
    }
  };

  // Handle OTP modal close
  const handleOtpModalClose = () => {
    // Only clear references if we're abandoning the verification process
    if (verifyingOtp || resendingOtp) {
      // If verification is in progress, don't clear anything yet
      return;
    }

    // Clear OTP input and error
    setOtp("");
    setOtpError("");

    // Close the modal
    setShowOtpModal(false);
  };

  useEffect(() => {
    const getUser = async () => {
      const user = await apiFetch("/admin/auth/who-am-i");
      if (user) {
        dispatch(setUser(user));
      }
    };
    if (authToken) {
      getUser();
    }
  }, [dispatch, authToken]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4 py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-6 sm:mb-10">
          <div className="mx-auto mb-4 sm:mb-6">
            <h1 className="text-3xl sm:text-4xl font-bold text-white">
              QAENGINEER.IO
            </h1>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            Portal Login
          </h1>
          <p className="text-gray-400 mt-2 text-sm sm:text-base">
            Sign in to access the platform
          </p>
        </div>

        <div className="bg-gray-800 rounded-lg shadow-lg p-4 sm:p-6">
          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4 sm:space-y-6">
            {error && (
              <div className="bg-red-900/30 border border-red-500 text-red-400 px-3 py-2 sm:px-4 sm:py-3 rounded text-xs sm:text-sm">
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="block text-xs sm:text-sm font-medium text-gray-300 mb-1 sm:mb-2"
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 sm:px-4 sm:py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="admin@example.com"
                required
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs sm:text-sm font-medium text-gray-300 mb-1 sm:mb-2"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 sm:px-4 sm:py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"
                      />
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.523 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <div className="text-xs sm:text-sm">
                <a
                  href="#"
                  className="text-purple-400 hover:text-purple-300"
                  onClick={(e) => {
                    e.preventDefault();
                    setShowForgotPasswordModal(true);
                    setForgotPasswordEmail(email);
                  }}
                >
                  Forgot password?
                </a>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-2 sm:py-3 px-4 border border-transparent rounded-md shadow-sm text-xs sm:text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:ring-purple-500 focus:outline-none focus:ring-2 focus:ring-offset-2 cursor-pointer"
            >
              {isLoading ? (
                <svg
                  className="animate-spin h-4 w-4 sm:h-5 sm:w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
              ) : (
                "Sign in"
              )}
            </button>
          </form>
        </div>

        <div className="mt-6 sm:mt-8 text-center text-xs text-gray-500">
          <p>© 2024 QAENGINEER.IO. All rights reserved.</p>
          <div className="mt-2 flex justify-center space-x-3 sm:space-x-4">
            <a href="#" className="text-gray-400 hover:text-gray-300 text-xs">
              Privacy Policy
            </a>
            <a href="#" className="text-gray-400 hover:text-gray-300 text-xs">
              Terms of Service
            </a>
            <a href="#" className="text-gray-400 hover:text-gray-300 text-xs">
              Contact
            </a>
          </div>
        </div>
      </div>

      {/* OTP Modal */}
      {showOtpModal && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg shadow-xl p-4 sm:p-6 w-full max-w-md">
            <h2 className="text-lg sm:text-xl font-semibold text-white mb-2 sm:mb-4">
              Two-Factor Authentication
            </h2>
            <p className="text-xs sm:text-sm text-gray-300 mb-4 sm:mb-6">
              Enter the verification code sent to your email or mobile device.
            </p>

            {otpError && (
              <div className="bg-red-900/30 border border-red-500 text-red-400 px-3 py-2 sm:px-4 sm:py-3 rounded text-xs sm:text-sm mb-4">
                {otpError}
              </div>
            )}

            <div className="mb-4 sm:mb-6">
              <label
                htmlFor="otp"
                className="block text-xs sm:text-sm font-medium text-gray-300 mb-1 sm:mb-2"
              >
                Verification Code
              </label>
              <input
                id="otp"
                type="text"
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, "").substring(0, 6))
                }
                className="w-full px-3 py-2 sm:px-4 sm:py-3 bg-gray-700 border border-gray-600 rounded-lg text-white text-center text-xl sm:text-2xl tracking-widest focus:outline-none focus:ring-2 focus:ring-purple-500 font-mono"
                placeholder="••••••"
                required
                maxLength={6}
                inputMode="numeric"
              />
              <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-gray-400">
                Enter the 6-digit code sent to you
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Reference:{" "}
                {otpRef || localStorage.getItem("otpRef") || "Not available"}
              </p>
            </div>

            <div className="mb-4 sm:mb-6 flex items-center">
              <input
                id="remember-me-otp"
                type="checkbox"
                checked={rememberMeOtp}
                onChange={(e) => setRememberMeOtp(e.target.checked)}
                className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-600 rounded bg-gray-700"
              />
              <label
                htmlFor="remember-me-otp"
                className="ml-2 block text-xs sm:text-sm text-gray-400"
              >
                Remember me for 30 days
              </label>
            </div>

            <div className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-3">
              <button
                type="button"
                onClick={handleVerifyOtp}
                disabled={verifyingOtp}
                className="flex-1 flex justify-center items-center py-2 sm:py-3 px-4 border border-transparent rounded-md shadow-sm text-xs sm:text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:ring-purple-500 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-70"
              >
                {verifyingOtp ? (
                  <svg
                    className="animate-spin h-4 w-4 sm:h-5 sm:w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                ) : (
                  "Verify & Continue"
                )}
              </button>
              <button
                type="button"
                onClick={handleOtpModalClose}
                className="flex-1 py-2 sm:py-3 px-4 border border-gray-600 rounded-md text-xs sm:text-sm font-medium text-gray-300 hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
              >
                Cancel
              </button>
            </div>

            <div className="mt-4 flex justify-between items-center">
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={resendingOtp}
                className="text-xs sm:text-sm text-purple-400 hover:text-purple-300 flex items-center"
              >
                {resendingOtp ? (
                  <>
                    <svg
                      className="animate-spin h-3 w-3 sm:h-4 sm:w-4 text-purple-400 mr-1 sm:mr-2"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Resending...
                  </>
                ) : (
                  "Didn't receive a code? Resend"
                )}
              </button>

              {/* Add debug button in development only */}
              {process.env.NODE_ENV === "development" && (
                <button
                  type="button"
                  onClick={() => {
                    const debugOtpRef =
                      otpRef || localStorage.getItem("otpRef") || "wwww";
                    const debugPayload = {
                      otp: "987654",
                      otpRef: debugOtpRef,
                      isRememberMe: true,
                    };

                    fetch(
                      `${process.env.NEXT_PUBLIC_API_URL}/admin/auth/otp-verify`,
                      {
                        method: "POST",
                        headers: {
                          "Content-Type": "application/json",
                        },
                        body: JSON.stringify(debugPayload),
                      }
                    )
                      .then((response) => {
                        return response.json();
                      })
                      .then((data) => {
                        if (data.success) {
                          setOtpError("Debug verification successful!");
                        } else {
                          setOtpError(
                            `Debug error: ${data.message || "Unknown error"}`
                          );
                        }
                      })
                      .catch((error) => {
                        setOtpError("Debug API call failed");
                      });
                  }}
                  className="text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 px-2 py-1 rounded"
                >
                  Debug
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Forgot Password Modal */}
      {showForgotPasswordModal && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg shadow-xl p-4 sm:p-6 w-full max-w-md">
            <h2 className="text-lg sm:text-xl font-semibold text-white mb-2 sm:mb-4">
              Reset Password
            </h2>
            <p className="text-xs sm:text-sm text-gray-300 mb-4 sm:mb-6">
              Enter your email address and we'll send you instructions to reset
              your password.
            </p>

            {forgotPasswordError && (
              <div className="bg-red-900/30 border border-red-500 text-red-400 px-3 py-2 sm:px-4 sm:py-3 rounded text-xs sm:text-sm mb-4">
                {forgotPasswordError}
              </div>
            )}

            {forgotPasswordStatus === "success" ? (
              <div className="bg-green-900/30 border border-green-500 text-green-400 px-3 py-2 sm:px-4 sm:py-3 rounded text-xs sm:text-sm mb-4">
                Password reset instructions have been sent to your email
                address. Please check your inbox.
              </div>
            ) : (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div>
                  <label
                    htmlFor="reset-email"
                    className="block text-xs sm:text-sm font-medium text-gray-300 mb-1 sm:mb-2"
                  >
                    Email Address
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    value={forgotPasswordEmail}
                    onChange={(e) => setForgotPasswordEmail(e.target.value)}
                    className="w-full px-3 py-2 sm:px-4 sm:py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="your-email@example.com"
                    required
                  />
                </div>

                <div className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-3 mt-4 sm:mt-6">
                  <button
                    type="submit"
                    disabled={forgotPasswordStatus === "loading"}
                    className="flex-1 flex justify-center items-center py-2 sm:py-3 px-4 border border-transparent rounded-md shadow-sm text-xs sm:text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:ring-purple-500 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-70"
                  >
                    {forgotPasswordStatus === "loading" ? (
                      <svg
                        className="animate-spin h-4 w-4 sm:h-5 sm:w-5 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                    ) : (
                      "Send Reset Instructions"
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForgotPasswordModal(false);
                      setForgotPasswordStatus("idle");
                      setForgotPasswordError("");
                    }}
                    className="flex-1 py-2 sm:py-3 px-4 border border-gray-600 rounded-md text-xs sm:text-sm font-medium text-gray-300 hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {forgotPasswordStatus === "success" && (
              <div className="mt-4 sm:mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowForgotPasswordModal(false);
                    setForgotPasswordStatus("idle");
                  }}
                  className="w-full py-2 sm:py-3 px-4 border border-transparent rounded-md shadow-sm text-xs sm:text-sm font-medium text-white bg-gray-600 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
