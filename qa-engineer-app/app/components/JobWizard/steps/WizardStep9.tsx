"use client";

import { useState, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import {
  StepData,
  completeWizard,
  resetWizard,
} from "../../../../lib/features/wizardSlice";
import WizardLayout from "../WizardLayout";
import EmailVerification from "../components/EmailVerification";
import NextButton from "../components/NextButton";
import InfoMessage from "../components/InfoMessage";
import UniversalLoader from "../components/UniversalLoader";
import CountryDropdown, { Country } from "../../CountryDropdown";
import { fetchApi } from "@/lib/fetchApi";
import Cookies from "js-cookie";

interface WizardStep8Props {
  formData: StepData;
  updateFormData: (data: StepData) => void;
  onPrev: () => void;
  role?: string;
}

interface CountryInfo {
  code: string;
  flag: string;
  phoneDigits: number;
  regex: RegExp;
  countryId: string;
}

// Mapping functions to convert form values to API format
const mapSpecializationToAPI = (
  specialization: string,
  customSpecialization?: string
): string => {
  if (specialization === "other" && customSpecialization) {
    // Map custom specializations to appropriate API values
    const customSpecializationMap: Record<string, string> = {
      "Performance Test Engineer": "PERFORMANCE_TEST_ENGINEER",
      "Security Test Engineer": "SECURITY_TEST_ENGINEER",
      "Mobile QA Engineer": "MOBILE_QA_ENGINEER",
      "DevOps QA Engineer": "DEVOPS_QA_ENGINEER",
      "API Test Engineer": "API_TEST_ENGINEER",
    };
    // Return mapped value or convert custom name to uppercase format
    return (
      customSpecializationMap[customSpecialization] ||
      customSpecialization.toUpperCase().replace(/\s+/g, "_")
    );
  }
  
  const specializationMap: Record<string, string> = {
    "manual-qa": "MANUAL_QA_ENGINEER",
    "test-analyst": "TEST_ANALYST",
    "test-automation": "TEST_AUTOMATION_ENGINEER",
    sdet: "SOFTWARE_DEVELOPMENT_ENGINEER_IN_TEST",
    "test-architect": "TEST_ARCHITECT",
    "test-manager": "TEST_MANAGER",
    other: "TEST_AUTOMATION_ENGINEER", // Default for other
  };

  return specializationMap[specialization] || "TEST_AUTOMATION_ENGINEER";
};

const mapSeniorityToAPI = (seniority: string): string => {
  const seniorityMap: Record<string, string> = {
    Junior: "JUNIOR",
    "Junior-to-middle": "JUNIOR_TO_MIDDLE",
    Middle: "MIDDLE",
    "Middle-to-senior": "MIDDLE_TO_SENIOR",
    Senior: "SENIOR",
  };

  return seniorityMap[seniority] || "MIDDLE";
};

// Function to map English level to backend format
const mapEnglishLevelToAPI = (englishLevel: string): string => {
  const englishMap: Record<string, string> = {
    "written-only": "WRITTEN_ONLY",
    fluent: "FLUENT",
  };
  
  return englishMap[englishLevel] || "FLUENT";
};

// Function to transform techExperiences to backend format
const transformTechExperiences = (techExperiences: any[]): any[] => {
  if (!techExperiences || !Array.isArray(techExperiences)) {
    return [];
  }
  
  return techExperiences.map((tech) => {
    // Convert years string to number
    let yearsOfExperience = 1; // default
    if (tech.years) {
      const yearsStr = tech.years.toLowerCase();
      if (yearsStr.includes("0.5")) yearsOfExperience = 0.5;
      else if (yearsStr.includes("1 year") && !yearsStr.includes("1.5"))
        yearsOfExperience = 1;
      else if (yearsStr.includes("1.5")) yearsOfExperience = 1.5;
      else if (yearsStr.includes("2 years") && !yearsStr.includes("2.5"))
        yearsOfExperience = 2;
      else if (yearsStr.includes("2.5")) yearsOfExperience = 2.5;
      else if (yearsStr.includes("3 years") && !yearsStr.includes("3.5"))
        yearsOfExperience = 3;
      else if (yearsStr.includes("3.5")) yearsOfExperience = 3.5;
      else if (yearsStr.includes("4 years") && !yearsStr.includes("4.5"))
        yearsOfExperience = 4;
      else if (yearsStr.includes("4.5")) yearsOfExperience = 4.5;
      else if (yearsStr.includes("5+")) yearsOfExperience = 5;
      else if (yearsStr.includes("7+")) yearsOfExperience = 7;
      else if (yearsStr.includes("10+")) yearsOfExperience = 10;
    }
    
    // Map technology IDs to backend format
    const technologyMap: Record<string, string> = {
      "test-case-writing": "TEST_CASE_WRITING",
      "functional-testing": "FUNCTIONAL_TESTING",
      "cross-browser-testing": "CROSS_BROWSER_TESTING",
      "accessibility-testing": "ACCESSIBILITY_TESTING",
      selenium: "SELENIUM",
      playwright: "PLAYWRIGHT",
      java: "JAVA",
      pytest: "PYTEST",
      appium: "APPIUM",
      cypress: "CYPRESS",
      postman: "POSTMAN",
      jmeter: "JMETER",
      jest: "JEST",
      other: tech.customName ? tech.customName.toUpperCase() : "OTHER",
    };
    
    return {
      technology: technologyMap[tech.id] || tech.id.toUpperCase(),
      yearsOfExperience: yearsOfExperience,
    };
  });
};

export default function WizardStep8({
  formData,
  updateFormData,
  onPrev,
  role = "FREELANCER",
}: WizardStep8Props) {
  const dispatch = useDispatch();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [otpRef, setOtpRef] = useState<string | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<any>(null);
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [registrationData, setRegistrationData] = useState({
    firstName: formData.firstName || "",
    lastName: formData.lastName || "",
    email: formData.email || "",
    countryId: "",
    phoneCode: "",
    phone: formData.phone || "",
    agreedToTerms: false,
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [emailForVerification, setEmailForVerification] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [countrySearch, setCountrySearch] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  
  // Load verification state from cookies on component mount
  // useEffect(() => {
  //   const isVerifyingFromCookie = Cookies.get("isVerifying");
  //   const verificationEmailFromCookie = Cookies.get("verificationEmail");
  //   const otpRefFromCookie = Cookies.get("otpRef");
    
  //   if (isVerifyingFromCookie === "true" && verificationEmailFromCookie && otpRefFromCookie) {
  //     setIsVerifying(true);
  //     setEmailForVerification(verificationEmailFromCookie);
  //   }
  // }, []);
  
  // Focus search input when dropdown opens
  useEffect(() => {
    if (showCountryDropdown && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [showCountryDropdown]);

  // Filtered countries for dropdown
  // const filteredCountries = []; No longer fetching countries, so this is empty
  
  // Handle country dropdown selection
  const handleCountrySelect = (country: any) => {
    setSelectedCountry(country);
    setRegistrationData((prev) => ({
      ...prev,
      countryId: country.id,
      phoneCode: country.phonecode ? `+${country.phonecode}` : "",
    }));
    setShowCountryDropdown(false);
    if (errors.countryId) setErrors((prev) => ({ ...prev, countryId: "" }));
  };
  
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target as HTMLInputElement;
    if (name === "phone") {
      const digitsOnly = value.replace(/\D/g, "");
      setRegistrationData({ ...registrationData, [name]: digitsOnly });
    } else {
      setRegistrationData({
        ...registrationData,
        [name]:
          type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
      });
    }
    if (errors[name]) setErrors({ ...errors, [name]: "" });
  };
  
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    // First Name
    if (!registrationData.firstName.trim()) {
      newErrors.firstName = "First name is required";
    } else if (!/^[A-Za-z]{2,30}$/.test(registrationData.firstName.trim())) {
      newErrors.firstName = "First name can only contain letters";
    }
    // Last Name
    if (!registrationData.lastName.trim()) {
      newErrors.lastName = "Last name is required";
    } else if (!/^[A-Za-z]{2,30}$/.test(registrationData.lastName.trim())) {
      newErrors.lastName = "Last name can only contain letters";
    }
    // Email
    if (!registrationData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(registrationData.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    // Country
    if (!registrationData.countryId) {
      newErrors.countryId = "Country is required";
    }
    // Phone validation
    if (!registrationData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else {
      const phoneDigits = registrationData.phone.replace(/\D/g, "");
      if (selectedCountry && selectedCountry.phoneDigits) {
        if (phoneDigits.length !== selectedCountry.phoneDigits) {
          newErrors.phone = `Phone number must be ${selectedCountry.phoneDigits} digits for ${selectedCountry.name}`;
        }
      } else {
        if (phoneDigits.length < 7 || phoneDigits.length > 15) {
          newErrors.phone = "Phone number must be between 7-15 digits";
        }
      }
    }
    // Terms
    if (!registrationData.agreedToTerms) {
      newErrors.agreedToTerms = "You must agree to the terms to continue";
    }
    // Password validation
    if (!registrationData.password.trim()) {
      newErrors.password = "Password is required";
    } else if (
      registrationData.password.length < 8 ||
      !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};\'\"\\|,.<>\/?]).{8,}$/.test(
        registrationData.password
      )
    ) {
      newErrors.password =
        "Password must be atleast 8 characters with uppercase, lowercase, number, and special character.";
    }
    if (!registrationData.confirmPassword.trim()) {
      newErrors.confirmPassword = "Confirm password is required";
    } else if (registrationData.password !== registrationData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmitApplication = async () => {
    if (isSubmitting) return;
    
    setIsSubmitting(true);
    setIsLoading(true);

    try {
      // Format phone number with country code
      const formattedPhoneCode = selectedCountry
        ? selectedCountry.phoneCode
        : "+";
      
      // Ensure phone number is just digits
      const formattedPhoneNumber = registrationData.phone.replace(/\D/g, "");

      // Format the data according to the API requirements (payload)
      const apiData = {
        firstName: registrationData.firstName.trim(),
        lastName: registrationData.lastName.trim(),
        email: registrationData.email,
        phoneCode:
          registrationData.phoneCode ||
          (selectedCountry && selectedCountry.phonecode
            ? `${selectedCountry.phonecode}`
            : ""),
        phoneNumber: formattedPhoneNumber,
        countryId: registrationData.countryId,
        type: (() => {
          const projectType = formData.projectType?.toLowerCase();
          if (projectType === "fulltime") return "FULL_TIME";
          if (projectType === "parttime") return "PART_TIME";
          if (projectType === "none") return "NONE";
          return ""; // Default fallback
        })(),
        rateMin: Number(formData.minRate),
        rateMax: Number(formData.desiredRate),
        specializations: (formData.specializations || []).map(
          (spec: string) => ({
          specialization: spec, // If needed, map to display name here
            level:
              formData.seniorityMap && formData.seniorityMap[spec]
            ? mapSeniorityToAPI(formData.seniorityMap[spec])
                : "MIDDLE",
          })
        ),
        level: formData.seniorityMap
          ? mapSeniorityToAPI(String(Object.values(formData.seniorityMap)[0]))
          : "",
        experienceSince: formData.experienceYear
          ? Number(formData.experienceYear)
          : "", // Use formData.experienceYear
        experienceInYears:
          formData.experienceYears !== null &&
          formData.experienceYears !== undefined
            ? Number(formData.experienceYears)
            : "", // Use formData.experienceYears
        linkedinUrl: formData.linkedinUrl || "",
        cvUrl: formData.cvUrl || "",
        cvFile: formData.uploadedCvUrl || "", // Include the uploaded CV URL in the cvFile field
        technologies: transformTechExperiences(formData.techExperiences),
        password: registrationData.password,
        englishProficiency: mapEnglishLevelToAPI(formData.englishLevel),
        userRole: role || "FREELANCER",
        freelancerStatus: "UNDER_REVIEW",
        domains: (formData.domains || []).map((d: any) => ({
          domain: d.name,
          experience: d.experience,
        })),
      };

      // Make the API call
      const data = await fetchApi("/user-auth/register", {
        method: "POST",
        body: JSON.stringify(apiData),
      });

      if (!data) {
        throw new Error("No response from registration API");
      }

      if (data.error || data.message) {
        throw new Error(data.message || data.error || "Registration failed");
      }

      // Store the email and OTP reference for verification
      setEmailForVerification(registrationData.email);
      
      if (data.otpRef) {
        setOtpRef(data.otpRef);
        // Store verification state and email
        // Cookies.set("isVerifying", "true");
        // Cookies.set("verificationEmail", registrationData.email);
        // Cookies.set("otpRef", data.otpRef);
      } else {
        console.warn("No OTP Reference in registration response");
      }

      // Make sure we update the form data with the latest values
      const finalFormData = {
        ...formData,
        firstName: registrationData.firstName,
        lastName: registrationData.lastName, 
        email: registrationData.email,
        phone: registrationData.phone,
        country: selectedCountry ? selectedCountry.name : "Other",
        step8_additional: {
          fullName: `${registrationData.firstName} ${registrationData.lastName}`,
          email: registrationData.email,
          phone: formattedPhoneCode + formattedPhoneNumber,
          location: selectedCountry ? selectedCountry.name : "Other",
          bio: "",
          strengths: "",
          motivation: "",
        },
      };

      // Update the Redux store
      updateFormData(finalFormData);

      // Make sure data is saved to Cookies immediately
      Cookies.set("wizardFormData", JSON.stringify(finalFormData));
      
      // Reset the wizardDataProcessed flag
      Cookies.remove("wizardDataProcessed");
      
      // Reset form fields
      setRegistrationData({
        firstName: "",
        lastName: "",
        email: "",
        countryId: "",
        phoneCode: "",
        phone: "",
        agreedToTerms: false,
        password: "",
        confirmPassword: "",
      });
      
      // Reset country code
      setSelectedCountry(null);
      
      // Show email verification page
      setIsVerifying(true);
      
      // Clear any existing error
      setErrors({});
    } catch (error: any) {
      console.error("Registration error:", error);
      setErrors({
        submit:
          error.message || "Failed to submit application. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
      setIsLoading(false);
    }
  };
  
  const handleSubmit = () => {
    if (validateForm()) {
      handleSubmitApplication();
    }
  };
  
  const handleResendVerification = async () => {
    setIsResending(true);
  };
  
  const handleVerificationBack = () => {
    // Go back to registration form
    setIsVerifying(false);
    // Clear verification state from Cookies
    Cookies.remove("isVerifying");
    Cookies.remove("verificationEmail");
    Cookies.remove("otpRef");
  };
  
  const handleCompleteRegistration = () => {
    // This would be called after successful verification
    dispatch(completeWizard());
    
    // Reset form data
    dispatch(resetWizard());

    // Save user email to Cookies for dashboard display
    // Cookies.set("userEmail", emailForVerification);

    // Clear all Cookies items related to wizard and verification
    Cookies.remove("wizardCurrentStep");
    Cookies.remove("wizardFormData");
    Cookies.remove("isVerifying");
    Cookies.remove("verificationEmail");
    Cookies.remove("otpRef");
    
    // Redirect to dashboard page instead of showing success message
    window.location.href = "/dashboard";
  };
  
  if (isSuccess) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center py-10 max-w-md mx-auto">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-purple-900">
            <svg
              className="h-8 w-8 text-yellow-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h2 className="mt-6 text-3xl font-bold text-white">
            Application Submitted!
          </h2>
          <p className="mt-4 text-gray-400">
            Thank you for your interest. Our team will review your application
            and contact you soon.
          </p>
          <div className="mt-8">
            <button
              className="px-8 py-3 rounded-full font-bold text-lg bg-yellow-400 text-black hover:bg-yellow-300 transition-colors"
              onClick={() => {
                // Clear Cookies before navigating home
                Cookies.remove("wizardCurrentStep");
                Cookies.remove("wizardFormData");
                window.location.href = "/";
              }}
            >
              Return to Home
            </button>
          </div>
        </div>
      </div>
    );
  }
  
  if (isLoading) {
    return (
      <WizardLayout
        currentStep={9}
        totalSteps={9}
        title="Submitting Application"
        titleClassName="font-bold leading-tight text-xl"
        hideLeftSidebar={true}
      >
        <div className="flex flex-col items-center justify-center h-full w-full">
          <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-yellow-400 mb-8"></div>
          <h2 className="text-2xl font-bold text-white mb-4">
            Submitting your application...
          </h2>
          <p className="text-gray-400 text-center max-w-md">
            Please wait while we process your application. This may take a few
            moments.
          </p>
        </div>
      </WizardLayout>
    );
  }
  
  if (isVerifying) {
    return (
      <WizardLayout
        currentStep={9}
        totalSteps={9}
        title="Email Verification"
        titleClassName="font-bold leading-tight text-xl"
        onPrev={handleVerificationBack}
        showBackButton={true}
        hideLeftSidebar={true}
      >
        <div className="flex flex-col items-center justify-center h-full w-full">
          <EmailVerification 
            email={emailForVerification}
            otpRef={otpRef}
            onVerificationComplete={handleCompleteRegistration}
          />
        </div>
      </WizardLayout>
    );
  }
  
  return (
    <WizardLayout
      currentStep={9}
      totalSteps={9}
      title="Submit your application to QAENGINEER.IO"
      titleClassName="font-bold leading-tight px-10 text-3xl md:text-4xl lg:text-5xl"
      onPrev={onPrev}
      showBackButton={true}
    >
      <div className="">
        <div className="mb-8">
          <InfoMessage>
            Great job! Now we need the final details to create an account for
            you and guide you on the next steps.
          </InfoMessage>
        </div>

        <div className="space-y-4">
          {/* First name input field */}
          <div>
            <input
              type="text"
              id="firstName"
              name="firstName"
              className={`w-full p-4 border bg-black ${
                errors.firstName ? "border-red-500" : "border-gray-600"
              } rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white`}
              placeholder="First name"
              value={registrationData.firstName}
              onChange={handleChange}
            />
            {errors.firstName && (
              <p className="mt-1 text-sm text-red-500">{errors.firstName}</p>
            )}
          </div>
          
          {/* Last name input field */}
          <div>
            <input
              type="text"
              id="lastName"
              name="lastName"
              className={`w-full p-4 border bg-black ${
                errors.lastName ? "border-red-500" : "border-gray-600"
              } rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white`}
              placeholder="Last name"
              value={registrationData.lastName}
              onChange={handleChange}
            />
            {errors.lastName && (
              <p className="mt-1 text-sm text-red-500">{errors.lastName}</p>
            )}
          </div>
          
          {/* Email input field */}
          <div>
            <input
              type="email"
              id="email"
              name="email"
              className={`w-full p-4 border bg-black ${
                errors.email ? "border-red-500" : "border-gray-600"
              } rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white`}
              placeholder="Email"
              value={registrationData.email}
              onChange={handleChange}
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-500">{errors.email}</p>
            )}
          </div>
          
          {/* Country and Phone Code Dropdown */}
          <div className="flex space-x-2">
            <div className="w-1/3">
              <CountryDropdown
                value={selectedCountry}
                onChange={(country: Country) => {
                  setSelectedCountry(country);
                  setRegistrationData((prev) => ({
                    ...prev,
                    countryId: country.id,
                    phoneCode: country.phonecode ? `${country.phonecode}` : "",
                  }));
                }}
                placeholder="Select Country"
                className="!h-[57px] p-3 bg-transparent focusPurple:focus:outline-none focusPurple:focus:ring-2 focusPurple:focus:ring-purple-500 focusPurple:focus:border-purple-500 data-[state=open]:border-purple-500 data-[state=open]:ring-2 data-[state=open]:ring-purple-500"
              />
              {errors.countryId && (
                <p className="mt-1 text-sm text-red-500">{errors.countryId}</p>
              )}
            </div>
            <div className="w-2/3">
              <input
                type="text"
                id="phone"
                name="phone"
                className={`w-full p-4 border bg-black ${
                  errors.phone ? "border-red-500" : "border-gray-600"
                } rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white`}
                placeholder="Phone number"
                value={registrationData.phone}
                onChange={handleChange}
              />
              {errors.phone && (
                <p className="mt-1 text-sm text-red-500">{errors.phone}</p>
              )}
            </div>
          </div>

        {/* Password Fields */}
          <div>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              name="password"
                className={`w-full p-4 border bg-black ${
                  errors.password ? "border-red-500" : "border-gray-600"
                } rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white pr-10`}
              placeholder="Set Password"
              value={registrationData.password}
              onChange={handleChange}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm leading-5 text-gray-400"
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
          </div>

          <div>
          <div className="relative">
            <input
              type={showConfirmPassword ? "text" : "password"}
              id="confirmPassword"
              name="confirmPassword"
                className={`w-full p-4 border bg-black ${
                  errors.confirmPassword ? "border-red-500" : "border-gray-600"
                } rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white pr-10`}
              placeholder="Confirm Password"
              value={registrationData.confirmPassword}
              onChange={handleChange}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm leading-5 text-gray-400"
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
        </div>

        {/* checkbox for agree to terms */}
        <div className="mt-2 mb-6">
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              name="agreedToTerms"
              className="w-4 h-4 bg-black border-2 border-purple-500 rounded checked:bg-purple-500 focus:ring-purple-500"
              checked={registrationData.agreedToTerms}
              onChange={handleChange}
            />
            <span className="ml-2 text-white text-sm">
              I agree to the{" "}
              <span className="text-purple-500">Terms of Service</span> and{" "}
              <span className="text-purple-500">Privacy Policy</span>
            </span>
          </label>
          {errors.agreedToTerms && (
            <p className="mt-1 text-sm text-red-500">{errors.agreedToTerms}</p>
          )}
        </div>

        {/* Submit Application button */}
        <div className="flex justify-end mt-6">
          <NextButton
            onClick={handleSubmit}
            disabled={isSubmitting}
            buttonText="Submit Application →"
          />
        </div>
      </div>
      {isResending && <UniversalLoader text="Resending..." />}
    </WizardLayout>
  );
} 
