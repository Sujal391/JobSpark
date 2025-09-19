"use client";

import { useState, useEffect } from "react";
import { Button } from "../../../components/ui/button";
import CountryDropdown, { Country } from "../../components/CountryDropdown";
import EmailVerification from "../../components/JobWizard/components/EmailVerification";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { SessionProvider } from "next-auth/react";
import { authApi } from "../../../lib/api";

export default function ClientRegisterPage() {
  return (
    <SessionProvider>
      <ClientRegisterPageInner />
    </SessionProvider>
  );
}

function ClientRegisterPageInner() {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    country: null as Country | null,
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showEmailVerification, setShowEmailVerification] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [otpRef, setOtpRef] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") {
      router.push("/client/dashboard");
    }
  }, [status, router]);

  useEffect(() => {
    if (session?.user) {
      // Pre-fill form fields with session.user.email, session.user.name, etc.
    }
  }, [session]);

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!form.firstName.trim()) newErrors.firstName = "First name is required";
    else if (!/^[A-Za-z]{2,30}$/.test(form.firstName.trim()))
      newErrors.firstName = "First name can only contain letters";
    if (!form.lastName.trim()) newErrors.lastName = "Last name is required";
    else if (!/^[A-Za-z]{2,30}$/.test(form.lastName.trim()))
      newErrors.lastName = "Last name can only contain letters";
    if (!form.email.trim()) newErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      newErrors.email = "Please enter a valid email address";
    if (!form.country) newErrors.country = "Country is required";
    if (!form.phone.trim()) newErrors.phone = "Phone number is required";
    else if (!/^\d{7,15}$/.test(form.phone))
      newErrors.phone = "Phone number must be 7-15 digits";
    if (!form.password) newErrors.password = "Password is required";
    else if (
      form.password.length < 8 ||
      !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/.test(
        form.password
      )
    )
      newErrors.password =
        "Password must be at least 8 characters with uppercase, lowercase, number, and special character.";
    if (!form.confirmPassword)
      newErrors.confirmPassword = "Confirm password is required";
    else if (form.password !== form.confirmPassword)
      newErrors.confirmPassword = "Passwords do not match";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === "phone") {
      // Only allow digits and trim spaces
      const digits = value.replace(/\D/g, "").trim();
      setForm({ ...form, phone: digits });
      if (errors.phone) setErrors({ ...errors, phone: "" });
      return;
    }
    if (name === "firstName" || name === "lastName") {
      // Only allow letters and trim spaces
      const letters = value.replace(/[^A-Za-z]/g, "").trim();
      setForm({ ...form, [name]: letters });
      if (errors[name]) setErrors({ ...errors, [name]: "" });
      return;
    }
    if (name === "email") {
      setForm({ ...form, email: value.trim() });
      if (errors.email) setErrors({ ...errors, email: "" });
      return;
    }
    setForm({ ...form, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: "" });
  };

  const handleCountryChange = (country: Country) => {
    setForm({ ...form, country });
    if (errors.country) setErrors({ ...errors, country: "" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setErrors({});
    try {
      if (!form.country || !form.country.id) {
        setErrors({ country: "Country is required" });
        setSubmitting(false);
        return;
      }
      const payload = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        countryId: form.country?.id || "",
        phoneCode: form.country?.phonecode ? `+${form.country.phonecode}` : "",
        phoneNumber: form.phone.trim(),
        password: form.password,
        userRole: "CLIENT",
      };
      const data = await authApi.register(payload);
      if (data && data.error) {
        setErrors({
          submit: data.message || "Registration failed. Please try again.",
        });
        setSubmitting(false);
        return;
      }
      // Save otpRef to Cookies if present
      if (data.otpRef) {
        setOtpRef(data.otpRef);
      }
      setRegisteredEmail(form.email.trim());
      setShowEmailVerification(true);
    } catch (err: any) {
      setErrors({
        submit: err.message || "Registration failed. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const params = new URLSearchParams({
    client_id: String(process.env.GOOGLE_CLIENT_ID ?? ""),
    redirect_uri: String(process.env.GOOGLE_REDIRECT_URI ?? ""),
    response_type: "code",
    scope: "email profile",
  });

  if (showEmailVerification && registeredEmail) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <EmailVerification
          email={registeredEmail}
          otpRef={otpRef}
          onVerificationComplete={() => {
            router.push("/client/dashboard");
          }}
        />
      </div>
    );
  }

  // Step 1: Show two option buttons if form is hidden
  if (!showForm) {
    return (
      <div className="h-screen overflow-auto flex items-center justify-center bg-gray-900">
        <div className="bg-gray-800 rounded-xl p-8 shadow-lg max-w-md w-full flex flex-col items-center gap-6">
          <h2 className="text-3xl font-bold text-yellow-400 mb-2 text-center">
            Start Hiring
          </h2>
          <button
            type="button"
            onClick={() =>
              router.push(
                `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
              )
            }
            className="flex items-center justify-center gap-2 bg-white text-gray-700 font-medium px-8 py-3 rounded-lg shadow border border-gray-300 w-full hover:bg-gray-100 transition-colors  cursor-pointer"
          >
            <img src="/google.png" alt="Google logo" className="h-5 w-5" />
            Continue with Google
          </button>
          <div className="flex items-center w-full">
            <div className="flex-grow border-t border-gray-600"></div>
            <span className="mx-4 text-gray-400 font-semibold">OR</span>
            <div className="flex-grow border-t border-gray-600"></div>
          </div>
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="flex items-center justify-center gap-2 bg-yellow-400 text-black font-medium px-8 py-3 rounded-lg shadow w-full hover:bg-yellow-300 transition-colors cursor-pointer"
          >
            Register with Email
          </button>
        </div>
      </div>
    );
  }

  // Step 2: Show registration form
  return (
    <div className="h-full overflow-auto flex items-center justify-center bg-gray-900">
      <div className="my-16">
        <form
          onSubmit={handleSubmit}
          className="relative bg-gray-800 rounded-xl p-8 shadow-lg max-w-2xl w-full"
        >
          {/* Top left Back button inside the form */}
          <div className="relative left-1 top-3 mb-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="flex items-center text-purple-400 hover:text-purple-300 text-lg cursor-pointer"
            >
              <span className="mr-2 mb-1 text-xl ">&#8592;</span>{" "}
              {/* Unicode left arrow */}
              Back
            </button>
          </div>
          <div className="text-center">
            <h2 className="text-3xl font-bold text-yellow-400 mt-8 mb-2">
              Client Registration Form
            </h2>
            <p className="text-gray-200 mb-6">Register to get started</p>
          </div>
          {/* First Name & Last Name in one row */}
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="flex-1">
              <label
                htmlFor="firstName"
                className="block text-sm font-medium text-gray-300 mb-1"
              >
                First Name
              </label>
              <input
                type="text"
                name="firstName"
                id="firstName"
                placeholder="First Name"
                className={`w-full p-4 border ${
                  errors.firstName ? "border-red-500" : "border-gray-600"
                } rounded-lg bg-gray-900 text-white focus:outline-none focus:ring-2 focus:ring-purple-500`}
                value={form.firstName}
                onChange={handleChange}
                autoComplete="given-name"
              />
              {errors.firstName && (
                <p className="mt-1 text-sm text-red-500">{errors.firstName}</p>
              )}
            </div>
            <div className="flex-1">
              <label
                htmlFor="lastName"
                className="block text-sm font-medium text-gray-300 mb-1"
              >
                Last Name
              </label>
              <input
                type="text"
                name="lastName"
                id="lastName"
                placeholder="Last Name"
                className={`w-full p-4 border ${
                  errors.lastName ? "border-red-500" : "border-gray-600"
                } rounded-lg bg-gray-900 text-white focus:outline-none focus:ring-2 focus:ring-purple-500`}
                value={form.lastName}
                onChange={handleChange}
                autoComplete="family-name"
              />
              {errors.lastName && (
                <p className="mt-1 text-sm text-red-500">{errors.lastName}</p>
              )}
            </div>
          </div>
          {/* email field */}
          <div className="mb-4">
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-300 mb-1"
            >
              Email
            </label>
            <input
              type="email"
              name="email"
              id="email"
              placeholder="Email"
              className={`w-full p-4 border ${
                errors.email ? "border-red-500" : "border-gray-600"
              } rounded-lg bg-gray-900 text-white focus:outline-none focus:ring-2 focus:ring-purple-500`}
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-500">{errors.email}</p>
            )}
          </div>
          {/* Country & Phone in one row */}
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="basis-1/3 min-w-0">
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Country
              </label>
              <CountryDropdown
                value={form.country as Country}
                onChange={handleCountryChange}
                className="!h-[57px] p-3"
                placeholder="Select Country"
              />
              {errors.country && (
                <p className="mt-1 text-sm text-red-500">{errors.country}</p>
              )}
            </div>
            <div className="basis-2/3 min-w-0">
              <label
                htmlFor="phone"
                className="block text-sm font-medium text-gray-300 mb-1"
              >
                Phone Number
              </label>
              <input
                type="text"
                name="phone"
                id="phone"
                placeholder="Phone Number"
                className={`w-full p-4 border ${
                  errors.phone ? "border-red-500" : "border-gray-600"
                } rounded-lg bg-gray-900 text-white focus:outline-none focus:ring-2 focus:ring-purple-500`}
                value={form.phone}
                onChange={handleChange}
                autoComplete="tel"
              />
              {errors.phone && (
                <p className="mt-1 text-sm text-red-500">{errors.phone}</p>
              )}
            </div>
          </div>
          {/* Password Fields */}
          <div className="mb-4">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-300 mb-1"
            >
              Password
            </label>
            <div className="relative mb-4">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                id="password"
                placeholder="Password"
                className={`w-full p-4 border bg-gray-900 ${
                  errors.password ? "border-red-500" : "border-gray-600"
                } rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white pr-12`}
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center h-full pr-3 text-sm leading-5 text-gray-400"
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
              {errors.password && (
                <p className="mt-1 text-sm text-red-500">{errors.password}</p>
              )}
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-gray-300 mb-1"
            >
              Confirm New Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                id="confirmPassword"
                placeholder="Confirm New Password"
                className={`w-full p-4 border bg-gray-900 ${
                  errors.confirmPassword ? "border-red-500" : "border-gray-600"
                } rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white pr-12`}
                value={form.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((v) => !v)}
                className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center h-full pr-3 text-sm leading-5 text-gray-400"
                tabIndex={-1}
              >
                {showConfirmPassword ? (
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
              {errors.confirmPassword && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.confirmPassword}
                </p>
              )}
          </div>
          {/* Register Button */}
          <div className="flex justify-end">
            <Button
              type="submit"
              className="bg-yellow-400 text-black hover:bg-yellow-300 text-mediumn px-8 py-3 rounded-lg shadow transition-colors cursor-pointer h-10"
              disabled={submitting}
            >
              {submitting ? "Registering..." : "Register"}
            </Button>
          </div>
          {errors.submit && (
            <p className="mt-4 text-center text-red-500">{errors.submit}</p>
          )}
        </form>
      </div>
    </div>
  );
}
