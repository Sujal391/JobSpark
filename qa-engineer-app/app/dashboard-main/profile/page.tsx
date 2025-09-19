"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { freelancerApi, uploadApi } from "@/lib/api";
import { fetchApi } from "@/lib/fetchApi";
import UniversalLoader from "../../components/JobWizard/components/UniversalLoader";
import {
  useForm,
  Controller,
  useFieldArray,
  ControllerRenderProps,
  useFormContext,
} from "react-hook-form";
import {
  allTechOptions,
  experienceOptions,
} from "../../components/JobWizard/steps/WizardStep6";
import {
  specializationOptions,
  otherOptions,
  seniorityLevels,
} from "../../components/JobWizard/steps/WizardStep3";
import CountryDropdown, { Country } from "../../components/CountryDropdown";
import ChangePassword from "../../components/ChangePassword";
// Import domain and experience options

// Add types for mapping functions
interface Technology {
  technology?: string;
  name?: string;
  yearsOfExperience?: number | string;
  years?: number | string;
}
interface Profile {
  firstName?: string;
  lastName?: string;
  email?: string;
  countryId?: string;
  country?: string;
  phoneNumber?: string;
  phone?: string;
  type?: string;
  projectType?: string;
  rateMin?: number | string;
  minRate?: number | string;
  rateMax?: number | string;
  desiredRate?: number | string;
  specializations?: any[];
  seniorityMap?: Record<string, string>;
  experienceSince?: number | string;
  experienceYear?: number | string;
  experienceInYears?: number | string;
  experienceYears?: number | string;
  technologies?: Technology[];
  techExperiences?: any[];
  linkedinUrl?: string;
  cvUrl?: string;
  cvFile?: string;
  uploadedCvUrl?: string;
  englishProficiency?: string;
  englishLevel?: string;
  Specialization?: { specialization: string; level: string }[];
  companyName?: string;
  companySize?: string;
  position?: string;
  phoneCode?: string;
  domains?: { name: string; experience: string }[];
  totalProjects?: string;
  totalJobsApplied?: string;
  isActive?: boolean;
}
interface FormTechExperience {
  name: string;
  years: number | string;
}
interface FormData {
  [key: string]: any;
  firstName: string;
  lastName: string;
  email: string;
  country: string;
  phone: string;
  minRate: number | string;
  desiredRate: number | string;
  specializations: { specialization: string; level: string }[];
  seniorityMap: Record<string, string>;
  experienceYear: number | string;
  experienceYears: number | string;
  techExperiences: FormTechExperience[];
  linkedinUrl: string;
  cvUrl: string;
  uploadedCvUrl: string;
  englishLevel: string;
  type: string;
  domains: { name: string; experience: string }[];
  phoneCode: string;
  totalProjects: string;
  totalJobsApplied: string;
  isActive: boolean;
}

function mapProfileToForm(profile: Profile): FormData {
  return {
    firstName: profile.firstName || "",
    lastName: profile.lastName || "",
    email: profile.email || "",
    country: profile.countryId || profile.country || "",
    phone: profile.phoneNumber || profile.phone || "",
    type: profile.type || "NONE",
    minRate: profile.rateMin || profile.minRate || "",
    desiredRate: profile.rateMax || profile.desiredRate || "",
    specializations: (
      profile.Specialization ||
      profile.specializations ||
      []
    ).map(function (s: any) {
      return {
        specialization: s.specialization || s.name,
        level: s.level,
      };
    }),
    seniorityMap: profile.seniorityMap || {},
    experienceYear: profile.experienceYear || profile.experienceSince || "",
    experienceYears: profile.experienceYears || profile.experienceInYears || "",
    techExperiences: (profile.technologies || []).map(
      (t: Technology): FormTechExperience => ({
        name: t.technology || t.name || "",
        years: t.yearsOfExperience || t.years || "",
      })
    ),
    linkedinUrl: profile.linkedinUrl || "",
    cvUrl: profile.cvUrl || "",
    uploadedCvUrl: profile.cvFile || profile.uploadedCvUrl || "",
    englishLevel: (profile.englishProficiency || profile.englishLevel || "")
      .toLowerCase()
      .replace("_", "-"),
    domains: profile.domains || [],
    phoneCode: profile.phoneCode || "",
    totalProjects: profile.totalProjects || "",
    totalJobsApplied: profile.totalJobsApplied || "",
    isActive: profile.isActive || true,
  };
}

// Add a type guard for Country (move above mapFormToProfile)
function isCountry(obj: any): obj is Country {
  return obj && typeof obj === "object" && "id" in obj && "phonecode" in obj;
}

// Update mapFormToProfile to accept both data and profile
function mapFormToProfile(
  data: FormData,
  profile: Profile,
  uploadedCvUrl: string,
  selectedCountryObj?: Country
): Record<string, any> {
  // Find the selected country object
  const selectedCountry = selectedCountryObj || profile.country;
  const mapLevel = (level: string) =>
    level ? level.toUpperCase().replace(/[- ]/g, "_") : "";
  const mapType = (type: string) => {
    if (!type) return "NONE";
    if (type === "FULL_TIME" || type === "PART_TIME" || type === "NONE")
      return type;
    return type.toUpperCase();
  };
  const mapEnglish = (level: string) => {
    if (!level) return "";
    if (level === "written-only" || level === "WRITTEN_ONLY")
      return "WRITTEN_ONLY";
    if (level === "fluent" || level === "FLUENT") return "FLUENT";
    return level.toUpperCase();
  };
  return {
    firstName: data.firstName || profile.firstName || "",
    lastName: data.lastName || profile.lastName || "",
    phoneCode: isCountry(data.country)
      ? `+${data.country.phonecode}`
      : selectedCountry &&
        typeof selectedCountry === "object" &&
        "phonecode" in selectedCountry
      ? `+${(selectedCountry as Country).phonecode}`
      : "",
    phoneNumber: data.phone
      ? data.phone.replace(/[^0-9]/g, "")
      : profile.phoneNumber || "",
    countryId: isCountry(data.country)
      ? data.country.id
      : typeof data.country === "string"
      ? data.country
      : profile.countryId || profile.country || "",
    type: mapType(data.type), // always use the form value, do not fallback to profile.type
    rateMin: data.minRate ? Number(data.minRate) : profile.rateMin || 0,
    rateMax: data.desiredRate ? Number(data.desiredRate) : profile.rateMax || 0,
    specializations:
      data.specializations && data.specializations.length > 0
        ? data.specializations.map((s: any) => ({
            specialization: s.specialization,
            level: mapLevel(s.level),
          }))
        : profile.specializations || [],
    experienceSince: data.experienceYear
      ? Number(data.experienceYear)
      : profile.experienceSince || 0,
    experienceInYears: data.experienceYears
      ? Number(data.experienceYears)
      : profile.experienceInYears || 0,
    linkedinUrl: data.linkedinUrl || profile.linkedinUrl || "",
    cvUrl: data.cvUrl || profile.cvUrl || "",
    cvFile: data.uploadedCvUrl || uploadedCvUrl || profile.cvFile || "",
    technologies:
      Array.isArray(data.techExperiences) && data.techExperiences.length > 0
        ? data.techExperiences.map((t: FormTechExperience) => ({
            technology: t.name,
            yearsOfExperience: Number(t.years) || 0,
          }))
        : profile.technologies || [],
    englishProficiency: mapEnglish(
      data.englishLevel || profile.englishProficiency || ""
    ),
    companyName: profile.companyName || "",
    companySize: profile.companySize || "",
    position: profile.position || "",
    domains:
      data.domains && data.domains.length > 0
        ? data.domains.map((d: any) => ({
            domain: String(d.name),
            experience: String(d.experience),
          }))
        : profile.domains || [],
    totalProjects: data.totalProjects || profile.totalProjects || "",
    totalJobsApplied: data.totalJobsApplied || profile.totalJobsApplied || "",
    isActive: data.isActive !== undefined ? data.isActive : (profile.isActive !== undefined ? profile.isActive : true),
  };
}

// Add mapping helpers after imports
function getSpecializationLabel(value: string) {
  // Try to match by id (backend value)
  const foundById = [...specializationOptions, ...otherOptions].find(
    (opt) => opt.id?.toLowerCase() === value?.toLowerCase()
  );
  if (foundById) return foundById.name;
  // Try to match by name (for custom specializations)
  const foundByName = [...specializationOptions, ...otherOptions].find(
    (opt) => opt.name?.toLowerCase() === value?.toLowerCase()
  );
  return foundByName ? foundByName.name : value;
}
function getTechnologyLabel(value: string) {
  const found = allTechOptions.find(
    (opt) => opt.name?.toLowerCase() === value?.toLowerCase()
  );
  return found ? found.name : value;
}
const englishProficiencyMap: Record<string, string> = {
  fluent: "Sure, no problem at all (Fluent)",
  "written-only": "Ooph, better not (Written only)",
  FLUENT: "Sure, no problem at all (Fluent)",
  WRITTEN_ONLY: "Ooph, better not (Written only)",
};

// Add mapping for seniority levels to user-friendly labels
const getSeniorityLabel = (level: string) => {
  const map: Record<string, string> = {
    JUNIOR: "Junior",
    JUNIOR_TO_MIDDLE: "Junior to middle",
    MIDDLE: "Middle",
    MIDDLE_TO_SENIOR: "Middle to senior",
    SENIOR: "Senior",
    Junior: "Junior",
    "Junior-to-middle": "Junior to middle",
    Middle: "Middle",
    "Middle-to-senior": "Middle to senior",
    Senior: "Senior",
  };
  return map[level] || level || "-";
};

// Helper to get country name by id from a list
const getCountryNameById = (
  idOrObj: string | { id: string; name: string },
  countries: Country[]
): string => {
  if (typeof idOrObj === "object" && idOrObj?.name) return idOrObj.name;
  const found = countries.find((c) => c.id === idOrObj);
  return found ? found.name : "-";
};

function getExperienceLabel(num: number | string) {
  return (
    experienceOptions.find((exp) => {
      const val = exp.includes("+") ? 5 : parseFloat(exp);
      return String(val) === String(num);
    }) || (num ? `${num} years` : "-")
  );
}

// Domain options for dropdowns
const domainOptions = [
  { value: "Healthcare", label: "QA" },
  { value: "E-commerce", label: "Automation" },
  { value: "Healthcare", label: "Manual" },
  // Add more as needed
];

// Define defaultDomains locally:
type DomainOption = { id: string; domain: string; icon?: string };
const defaultDomains: DomainOption[] = [
  { id: "gaming", domain: "Gaming", icon: "🎮" },
  { id: "ecommerce", domain: "E-commerce", icon: "🛒" },
  { id: "healthcare", domain: "Healthcare", icon: "🏥" },
];

// Standalone async function to set the country object in the form
async function setCountryObject(profile: any, setValue: any) {
  if (profile) {
    let countryObj = null;
    if (typeof profile.country === "object" && profile.country.id) {
      countryObj = profile.country;
    } else if (profile.countryId || profile.country) {
      const id = profile.countryId || profile.country;
      const data = await fetchApi(`/common-data/country?id=${id}`);
      if (data?.list && data.list.length > 0) {
        countryObj = data.list[0];
      }
    }
    if (countryObj) {
      setValue("country", countryObj);
    }
  }
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const router = useRouter();
  const [selectedFileName, setSelectedFileName] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadedCvUrl, setUploadedCvUrl] = useState<string>("");
  const [initialSpecializations, setInitialSpecializations] = useState<any[]>(
    []
  );
  const [initialTechnologies, setInitialTechnologies] = useState<any[]>([]);
  const [countryValue, setCountryValue] = useState<Country | undefined>(
    undefined
  );
  const [selectedCountryObj, setSelectedCountryObj] = useState<
    Country | undefined
  >(undefined);
  const [countryList, setCountryList] = useState<Country[]>([]);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  // Add initialDomains state if not present
  const [initialDomains, setInitialDomains] = useState<
    { name: string; experience: string }[]
  >([]);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        // First, get userId from who-am-i API
        const whoAmIResponse = await fetchApi("/user-auth/who-am-i");
        const whoAmIData = whoAmIResponse?.data ?? whoAmIResponse;
        let whoAmIUser = whoAmIData && (whoAmIData as any).user ? (whoAmIData as any).user : whoAmIData;
        
        if (!whoAmIUser || !whoAmIUser.id) {
          console.error("No userId found in who-am-i response");
          setLoading(false);
          return;
        }
        
        // Now fetch detailed profile using the userId
        const response = await freelancerApi.getProfile(whoAmIUser.id);
        // Safely extract user object from possible response shapes
        const user =
          response &&
          typeof response === "object" &&
          "data" in response &&
          response.data &&
          typeof response.data === "object" &&
          "user" in response.data
            ? (response.data as any).user
            : response && typeof response === "object" && "user" in response
            ? (response as any).user
            : response;
        // Flatten userDetails into user and map specializations
        const profile = {
          ...user,
          ...(user &&
          typeof user === "object" &&
          "userDetails" in user &&
          user.userDetails
            ? user.userDetails
            : {}),
          // Ensure Specialization is always present for mapping
          Specialization:
            user.userDetails && Array.isArray(user.userDetails.specializations)
              ? user.userDetails.specializations.map((s: any) => ({
                  specialization: s.name,
                  level: s.level,
                }))
              : user.Specialization || [],
        };
        setProfile(profile);
      } catch {
        setProfile(null);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  // Use default-profile.png for avatar
  const avatar = "/default-profile.png";

  // Setup react-hook-form
  const { control, handleSubmit, reset, watch, setValue, getValues } = useForm({
    defaultValues: {
      minRate: profile?.minRate || "",
      desiredRate: profile?.desiredRate || "",
      specializations: profile?.Specialization || [],
      seniorityMap: profile?.seniorityMap || {},
      experienceYear: profile?.experienceYear || "",
      experienceYears: profile?.experienceYears || "",
      techExperiences: profile?.techExperiences || [],
      linkedinUrl: profile?.linkedinUrl || "",
      cvUrl: profile?.cvUrl || "",
      uploadedCvUrl: profile?.uploadedCvUrl || "",
      englishLevel: profile?.englishLevel || "",
      firstName: profile?.firstName || "",
      lastName: profile?.lastName || "",
      email: profile?.email || "",
      country: profile?.country || "",
      phone: profile?.phone || "",
      type: profile?.type || "NONE",
      domains: profile?.domains || [],
      phoneCode: profile?.phoneCode || "",
      totalProjects: profile?.totalProjects || "",
      totalJobsApplied: profile?.totalJobsApplied || "",
      isActive: profile?.isActive || true,
    },
  });

  // Field arrays for specializations and technologies
  const {
    fields: specializationFields,
    append: appendSpecialization,
    remove: removeSpecialization,
  } = useFieldArray({
    control,
    name: "specializations",
  });
  const {
    fields: techFields,
    append: appendTech,
    remove: removeTech,
  } = useFieldArray({
    control,
    name: "techExperiences",
  });
  const [newSpecialization, setNewSpecialization] = useState("");
  const [newSpecializationSeniority, setNewSpecializationSeniority] =
    useState("");
  const [newTech, setNewTech] = useState("");
  const [newTechYears, setNewTechYears] = useState("");

  // Add state for custom specialization input for each row
  const [customSpecializationInputs, setCustomSpecializationInputs] = useState<{
    [key: number]: string;
  }>({});
  const [newCustomSpecialization, setNewCustomSpecialization] = useState("");

  // Add state for custom technology input for each row
  const [customTechInputs, setCustomTechInputs] = useState<{
    [key: string]: string;
  }>({});

  // Add state for new domain input
  const [newDomain, setNewDomain] = useState("");
  const [newDomainExperience, setNewDomainExperience] = useState("");

  // Add state for new custom domain input
  const [newCustomDomain, setNewCustomDomain] = useState("");

  // When profile loads, reset form values
  useEffect(() => {
    if (profile) {
      reset(mapProfileToForm(profile));
      setCountryObject(profile, setValue); // Ensure country dropdown is set
    }
  }, [profile, reset]);

  // 2. When entering edit mode, set these states
  const handleEditProfile = () => {
    setInitialSpecializations(
      profile.Specialization
        ? profile.Specialization.map((s: any) => s.specialization)
        : []
    );
    setInitialTechnologies(
      profile.technologies
        ? profile.technologies.map((t: any) => t.technology || t.name || t.tech)
        : []
    );
    setInitialDomains(
      profile.domains
        ? profile.domains.map((d: any) => ({
            name: d.name,
            experience: d.experience,
          }))
        : []
    );
    reset(mapProfileToForm(profile));
    setUploadedCvUrl(profile.cvFile || profile.uploadedCvUrl || "");
    setEditMode(true);
    setCountryObject(profile, setValue); // Ensure country dropdown is set
  };

  // Handle file selection and upload
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setSelectedFileName(file.name);
      // Upload file immediately
      try {
        const uploadData = await uploadApi.uploadFile(file);
        // Use Location field from upload API response
        const url =
          uploadData.data?.Location ||
          uploadData.data?.url ||
          uploadData.data?.path ||
          uploadData.data?.cvFile ||
          "";
        setUploadedCvUrl(url);
        setValue("uploadedCvUrl", url); // update form value
      } catch (err) {
        setUploadedCvUrl("");
      }
    }
  };

  // Save handler
  const onSave = async (data: FormData) => {
    // Validation for required fields
    const errors: { [key: string]: string } = {};
    requiredFields.forEach((field) => {
      if (
        !data[field.name] ||
        (typeof data[field.name] === "object" &&
          !data[field.name]?.id &&
          !data[field.name]?.name)
      ) {
        errors[field.name] = `${field.label} is required`;
      }
    });
    // Professional links: at least one of cvUrl or uploadedCvUrl
    if (!data.cvUrl && !data.uploadedCvUrl) {
      errors["cvUrl"] = "At least one of CV Link or Upload CV is required";
      errors["uploadedCvUrl"] =
        "At least one of CV Link or Upload CV is required";
    }
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) {
      return; // Prevent patching if errors exist
    }

    // If linkedinUrl is cleared, send empty string to backend
    if (!data.linkedinUrl) {
      data.linkedinUrl = "";
    }

    setSaveStatus(null);
    try {
      // Get userId from who-am-i API
      const whoAmIResponse = await fetchApi("/user-auth/who-am-i");
      const whoAmIData = whoAmIResponse?.data ?? whoAmIResponse;
      let whoAmIUser = whoAmIData && (whoAmIData as any).user ? (whoAmIData as any).user : whoAmIData;
      
      if (!whoAmIUser || !whoAmIUser.id) {
        throw new Error("User ID not found");
      }
      
      const userId = whoAmIUser.id;
      const latestData = getValues();
      // Prioritize the form value for uploadedCvUrl
      const fileUrlToSend =
        latestData.uploadedCvUrl || uploadedCvUrl || profile.cvFile || "";
      const payload: Record<string, any> = mapFormToProfile(
        latestData,
        profile,
        uploadedCvUrl,
        selectedCountryObj
      );
      const res = await fetchApi(`/user-profile/${userId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      if (!res) throw new Error("Failed to update profile");
      const updated = res;
      setEditMode(false);
      setSaveStatus("Profile updated successfully!");
      // Fetch latest profile data after update
      try {
        const response = await freelancerApi.getProfile(userId);
        const user =
          response &&
          typeof response === "object" &&
          "data" in response &&
          response.data &&
          typeof response.data === "object" &&
          "user" in response.data
            ? (response.data as any).user
            : response && typeof response === "object" && "user" in response
            ? (response as any).user
            : response;
        const updatedProfile = {
          ...user,
          ...(user &&
          typeof user === "object" &&
          "userDetails" in user &&
          user.userDetails
            ? user.userDetails
            : {}),
          Specialization:
            user.userDetails &&
            Array.isArray(user.userDetails.specializations)
              ? user.userDetails.specializations.map((s: any) => ({
                  specialization: s.name,
                  level: s.level,
                }))
              : user.Specialization || [],
        };
        setProfile(updatedProfile);
      } catch {
        setProfile(null);
      }
    } catch (err: any) {
      setSaveStatus(err.message || "Failed to update profile");
    }
  };

  // When switching edit mode, clear saveStatus
  useEffect(() => {
    setSaveStatus(null);
  }, [editMode]);

  // Mapping helpers
  const typeMap = {
    FULL_TIME: "Full-time",
    PART_TIME: "Part-time",
    NONE: "None",
  };
  const levelMap = {
    JUNIOR: "Junior",
    JUNIOR_TO_MIDDLE: "Junior to Middle",
    MIDDLE: "Middle",
    MIDDLE_TO_SENIOR: "Middle to Senior",
    SENIOR: "Senior",
  };
  const englishMap = { WRITTEN_ONLY: "Written only", FLUENT: "Fluent" };
  const countryMap = {
    "684a824f773b48ac3ebc8bd1": "India",
    // Add more country IDs and names as needed
  };

  const projectTypeOptions = [
    { value: "FULL_TIME", label: "Full Time" },
    { value: "PART_TIME", label: "Part Time" },
    { value: "NONE", label: "None" },
  ];

  // Define required fields for validation
  const requiredFields: { name: keyof FormData; label: string }[] = [
    { name: "country", label: "Country of Residence" },
    { name: "phone", label: "Phone Number" },
    { name: "type", label: "Project Type" },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <UniversalLoader text="Loading Profile..." />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center">
        <p className="mb-4">Profile not found.</p>
        <button
          className="px-6 py-2 bg-yellow-400 text-black rounded font-semibold"
          onClick={() => router.push("/login")}
        >
          Back to Login
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#131c27] text-white flex flex-col py-12 px-2">
      {showChangePassword ? (
        <ChangePassword
          onCancel={() => {
            setShowChangePassword(false);
            setNewPassword("");
            setConfirmPassword("");
            setPasswordError("");
          }}
        />
      ) : (
        <div className="w-full max-w-5xl mx-auto flex flex-col gap-8">
          {/* Profile Card Section (top) */}
          <div className="w-full bg-[#192233] rounded-xl shadow-lg p-8 flex flex-row items-center gap-8 relative">
            {/* Status Dropdown - Top Right Corner */}
            <div className="absolute top-4 right-4">
              {editMode ? (
                <Controller
                  name="isActive"
                  control={control}
                  render={({ field }) => (
                    <select
                      className="p-2 pr-12 bg-gray-900 border border-gray-700 rounded-lg text-white appearance-none custom-select-arrow text-sm"
                      value={field.value ? "true" : "false"}
                      onChange={(e) => {
                        field.onChange(e.target.value === "true");
                      }}
                    >
                      <option value="true">Active</option>
                      <option value="false">Inactive</option>
                    </select>
                  )}
                />
              ) : (
                <div className="p-2 bg-gray-900 border border-gray-700 rounded-lg text-white text-sm">
                  {profile.isActive ? "Active" : "Inactive"}
                </div>
              )}
            </div>
            
            {/* Avatar */}
            <div className="w-24 h-24 rounded-full bg-gray-800 flex items-center justify-center border-4 border-yellow-400 overflow-hidden flex-shrink-0">
              <img
                src={avatar}
                alt="Avatar"
                className="w-full h-full rounded-full object-cover"
              />
            </div>
            {/* Info and Buttons */}
            <div className="flex flex-col flex-1 gap-2">
              <div className="text-2xl font-bold text-white mb-1">
                {profile.firstName || profile.fullName || profile.name || "-"} {profile.lastName || ""}
              </div>
              <div className="text-gray-400 text-sm mb-2">
                {profile.email || "-"}
              </div>
              <div className="flex flex-row gap-4">
                <button
                  type="button"
                  className="px-4 py-2 bg-gray-700 text-white rounded font-semibold hover:bg-gray-600 w-full md:w-auto cursor-pointer"
                  onClick={handleEditProfile}
                  hidden={editMode}
                >
                  Edit Profile
                </button>
                {!editMode && (
                  <button
                    type="button"
                    className="px-4 py-2 bg-blue-600 text-white rounded font-semibold hover:bg-blue-500 w-full md:w-auto cursor-pointer"
                    onClick={() => setShowChangePassword(true)}
                  >
                    Change Password
                  </button>
                )}
              </div>
            </div>
          </div>
          {/* Account Information Section (bottom) or Change Password Section */}
          <div className="w-full bg-[#192233] rounded-xl shadow-lg p-8">
            <h2 className="text-xl font-bold mb-6 border-b border-gray-700 pb-2">
              Account Information
            </h2>
            <form onSubmit={editMode ? handleSubmit(onSave) : undefined}>
              {/* Step 8: Personal Info */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold mb-2 text-yellow-400">
                  Personal Information
                </h3>
                <div className="flex flex-row gap-4 mb-4">
                  <div className="flex-1">
                    <div className="text-gray-400 text-xs mb-1">First Name</div>
                    {editMode ? (
                      <div className="p-4 rounded-lg bg-gray-800 text-white font-medium">
                        {watch("firstName") || "-"}
                      </div>
                    ) : (
                      <div className="p-4 rounded-lg bg-gray-900 text-white font-medium">
                        {profile.firstName || "-"}
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="text-gray-400 text-xs mb-1">Last Name</div>
                    {editMode ? (
                      <div className="p-4 rounded-lg bg-gray-800 text-white font-medium">
                        {watch("lastName") || "-"}
                      </div>
                    ) : (
                      <div className="p-4 rounded-lg bg-gray-900 text-white font-medium">
                        {profile.lastName || "-"}
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="text-gray-400 text-xs mb-1">Email</div>
                    {editMode ? (
                      <div className="p-4 rounded-lg bg-gray-800 text-white font-medium">
                        {watch("email") || "-"}
                      </div>
                    ) : (
                      <div className="p-4 rounded-lg bg-gray-900 text-white font-medium">
                        {profile.email || "-"}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex flex-row gap-4">
                  <div className="flex-1">
                    <div className="text-gray-400 text-xs mb-1">
                      Country of Residence
                    </div>
                    {editMode ? (
                      <>
                        <Controller
                          name="country"
                          control={control}
                          render={({ field }) => (
                            <CountryDropdown
                              value={field.value}
                              onChange={(country) => {
                                field.onChange(country);
                                if (country && country.phonecode) {
                                  setValue(
                                    "phoneCode",
                                    `+${country.phonecode}`
                                  );
                                } else {
                                  setValue("phoneCode", "");
                                }
                                if (formErrors.country)
                                  setFormErrors((errors) => {
                                    const { country, ...rest } = errors;
                                    return rest;
                                  });
                              }}
                              placeholder="Select country"
                              className="!h-[50px] p-3"
                            />
                          )}
                        />
                        {formErrors.country && (
                          <div className="text-red-400 text-xs mt-1">
                            {formErrors.country}
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="p-4 rounded-lg bg-gray-900 text-white font-medium">
                        {profile.country?.name || "-"}
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="text-gray-400 text-xs mb-1">
                      Phone Number
                    </div>
                    {editMode ? (
                      <>
                        <div className="flex h-[50px]">
                          <span className="inline-flex items-center px-3 w-30 bg-gray-900 border border-gray-700 text-white rounded-l-lg">
                            {watch("phoneCode") || ""}
                          </span>
                          <Controller
                            name="phone"
                            control={control}
                            render={({ field, fieldState }) => (
                              <>
                                <input
                                  {...field}
                                  type="tel"
                                  className="w-full p-3 bg-gray-900 border-t border-b border-r border-gray-700 text-white rounded-r-lg"
                                  placeholder="Phone Number"
                                  inputMode="numeric"
                                  autoComplete="off"
                                  onChange={(e) => {
                                    field.onChange(
                                      e.target.value.replace(/[^\d]/g, "")
                                    );
                                    if (formErrors.phone)
                                      setFormErrors((errors) => {
                                        const { phone, ...rest } = errors;
                                        return rest;
                                      });
                                  }}
                                />
                                {fieldState.error && (
                                  <span className="text-red-400 text-xs">
                                    {fieldState.error.message}
                                  </span>
                                )}
                              </>
                            )}
                          />
                        </div>
                        {formErrors.phone && (
                          <div className="text-red-400 text-xs mt-1">
                            {formErrors.phone}
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="flex h-[57px]">
                        <span className="inline-flex items-center px-3 w-30 bg-gray-900 border border-gray-800 text-white rounded-l-lg">
                          {profile.phoneCode || ""}
                        </span>
                        <span className="w-full p-3 bg-gray-900 border-t border-b border-r border-gray-800 text-white flex items-center rounded-r-lg">
                          {profile.phoneNumber || "-"}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              {/* Step 1: Project Type */}
              <div className="mb-8">
                <div className="flex flex-row gap-4">
                  <div className="flex-1">
                    {editMode ? (
                      <>
                        <h3 className="text-lg font-semibold mb-2 text-yellow-400">
                          Project Type
                        </h3>
                        <Controller
                          name="type"
                          control={control}
                          render={({ field }) => (
                            <select
                              {...field}
                              className="w-full p-3 bg-gray-900 border border-gray-700 rounded-lg text-white appearance-none pr-10 custom-select-arrow"
                              onChange={(e) => {
                                field.onChange(e);
                                if (formErrors.type)
                                  setFormErrors((errors) => {
                                    const { type, ...rest } = errors;
                                    return rest;
                                  });
                              }}
                            >
                              <option value="">Select project type</option>
                              {projectTypeOptions.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          )}
                        />
                        {formErrors.type && (
                          <div className="text-red-400 text-xs mt-1">
                            {formErrors.type}
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        <h3 className="text-lg font-semibold mb-2 text-yellow-400">
                          Project Type
                        </h3>
                        <div className="p-4 rounded-lg bg-gray-900 text-white font-medium">
                          {projectTypeOptions.find(
                            (opt) => opt.value === profile.type
                          )?.label || "-"}
                        </div>
                      </>
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold mb-2 text-yellow-400">
                      Minimum Rate ($/hour)
                    </h3>
                    {editMode ? (
                      <Controller
                        name="minRate"
                        control={control}
                        rules={
                          editMode
                            ? {}
                            : {
                                required: "Minimum rate is required",
                                validate: (value) => {
                                  if (!value) return "Minimum rate is required";
                                  if (!/^[1-9]+$/.test(value))
                                    return "Value must be greater than 0";
                                  return true;
                                },
                              }
                        }
                        render={({ field, fieldState }) => (
                          <>
                            <input
                              {...field}
                              type="number"
                              className="w-full p-3 bg-gray-900 rounded-lg text-white border border-gray-700"
                              placeholder="Minimum rate"
                              onChange={(e) =>
                                field.onChange(
                                  e.target.value.replace(/[^0-9]/g, "")
                                )
                              }
                              disabled={!editMode}
                            />
                            {fieldState.error && (
                              <span className="text-red-400 text-xs">
                                {fieldState.error.message}
                              </span>
                            )}
                          </>
                        )}
                      />
                    ) : (
                      <div className="p-4 rounded-lg bg-gray-900 text-white font-medium">
                        ${profile.rateMin ?? "-"}
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold mb-2 text-yellow-400">
                      Desired Rate ($/hour)
                    </h3>
                    {editMode ? (
                      <Controller
                        name="desiredRate"
                        control={control}
                        rules={
                          editMode
                            ? {}
                            : {
                                required: "Desired rate is required",
                                validate: (value) => {
                                  if (!value) return "Desired rate is required";
                                  if (!/^[1-9]+$/.test(value))
                                    return "Value must be greater than 0";
                                  const minRate = watch("minRate");
                                  if (
                                    minRate &&
                                    Number(value) < Number(minRate)
                                  )
                                    return "value must be greater than or equal to minimum rate";
                                  return true;
                                },
                              }
                        }
                        render={({ field, fieldState }) => (
                          <>
                            <input
                              {...field}
                              type="number"
                              className="w-full p-3 bg-gray-900 border border-gray-700 rounded-lg text-white"
                              placeholder="Desired rate"
                              onChange={(e) =>
                                field.onChange(
                                  e.target.value.replace(/[^0-9]/g, "")
                                )
                              }
                              disabled={!editMode}
                            />
                            {fieldState.error && (
                              <span className="text-red-400 text-xs">
                                {fieldState.error.message}
                              </span>
                            )}
                          </>
                        )}
                      />
                    ) : (
                      <div className="p-4 rounded-lg bg-gray-900 text-white font-medium">
                        ${profile.rateMax ?? "-"}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              {/* Step 3: Specializations */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold mb-2 text-yellow-400">
                  Main Specializations
                </h3>
                {editMode ? (
                  <div className="space-y-2">
                    {specializationFields.length > 0 ? (
                      specializationFields.map((spec, idx) => {
                        const value = watch(
                          `specializations.${idx}.specialization`
                        );
                        const isInitial =
                          initialSpecializations.includes(value);
                        return (
                          <div
                            key={spec.id}
                            className="flex items-center gap-2"
                          >
                            <div 
                              className="p-2 bg-gray-800 rounded-lg text-white flex-1 truncate"
                              title={getSpecializationLabel(value)}
                            >
                              {getSpecializationLabel(value)}
                            </div>
                            <div className="p-2 bg-gray-800 rounded-lg text-center w-40">
                              {getSeniorityLabel(
                                watch(`specializations.${idx}.level`)
                              )}
                            </div>
                            <div className="w-10 flex justify-center">
                              {!isInitial && (
                                <button
                                  type="button"
                                  onClick={() => removeSpecialization(idx)}
                                >
                                  <img
                                    src="/bin.svg"
                                    alt="Remove"
                                    className="w-5 h-5"
                                  />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-gray-500">
                        No specializations selected
                      </div>
                    )}
                    {/* Add row always visible */}
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex flex-1 gap-2">
                        <select
                          value={
                            newSpecialization === "Other" ||
                            (newSpecialization &&
                              ![...specializationOptions, ...otherOptions].some(
                                (opt) => opt.name === newSpecialization
                              ))
                              ? "Other"
                              : newSpecialization
                          }
                          onChange={(e) => {
                            setNewSpecialization(e.target.value);
                            if (e.target.value === "Other") {
                              setNewCustomSpecialization(
                                newCustomSpecialization || ""
                              );
                            }
                          }}
                          className="p-2 pr-10 bg-gray-900 border border-gray-700 rounded-lg text-white flex-1 appearance-none custom-select-arrow"
                        >
                          <option value="">Select specialization</option>
                          {specializationOptions.map((opt) => (
                            <option key={opt.id} value={opt.name}>
                              {opt.name}
                            </option>
                          ))}
                          {otherOptions.map((opt) => (
                            <option key={opt.id} value={opt.name}>
                              {opt.name}
                            </option>
                          ))}
                          <option value="Other">Other</option>
                        </select>
                        {(newSpecialization === "Other" ||
                          (newSpecialization &&
                            ![...specializationOptions, ...otherOptions].some(
                              (opt) => opt.name === newSpecialization
                            ))) && (
                          <input
                            type="text"
                            className="p-2 bg-gray-900 border border-gray-700 rounded-lg text-white flex-1 ml-2 truncate"
                            placeholder="Enter specialization name"
                            value={newCustomSpecialization}
                            onChange={(e) =>
                              setNewCustomSpecialization(e.target.value)
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                              }
                            }}
                          />
                        )}
                        <select
                          value={newSpecializationSeniority}
                          onChange={(e) =>
                            setNewSpecializationSeniority(e.target.value)
                          }
                          className="p-2 pr-10 bg-gray-900 border border-gray-700 rounded-lg text-white appearance-none w-40 custom-select-arrow"
                        >
                          <option value="">Seniority</option>
                          {seniorityLevels.map((level) => (
                            <option key={level} value={level}>
                              {level}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="w-10 flex justify-center">
                        <button
                          type="button"
                          className="flex items-center justify-center"
                          onClick={() => {
                            const specializationToAdd =
                              newSpecialization === "Other" ||
                              (newSpecialization &&
                                ![
                                  ...specializationOptions,
                                  ...otherOptions,
                                ].some((opt) => opt.name === newSpecialization))
                                ? newCustomSpecialization.trim()
                                : newSpecialization.trim();
                            if (
                              specializationToAdd &&
                              newSpecializationSeniority
                            ) {
                              appendSpecialization({
                                specialization: specializationToAdd,
                                level: newSpecializationSeniority,
                              });
                              // Update the seniority map for this specialization
                              const currentSeniorityMap =
                                watch("seniorityMap") || {};
                              const updatedSeniorityMap = {
                                ...currentSeniorityMap,
                                [specializationToAdd]:
                                  newSpecializationSeniority,
                              };
                              // Update the form value
                              const formValues = watch();
                              formValues.seniorityMap = updatedSeniorityMap;
                              setNewSpecialization("");
                              setNewCustomSpecialization("");
                              setNewSpecializationSeniority("");
                            }
                          }}
                        >
                          <img src="/add.svg" alt="Add" className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {profile.Specialization &&
                    profile.Specialization.length > 0 ? (
                      profile.Specialization.map((spec: any, idx: number) => {
                        const specName = spec.specialization || spec;
                        const seniorityLevel = spec.level;

                        return (
                          <div
                            key={idx}
                            className="flex items-center space-x-2"
                          >
                            <div 
                              className="p-2 bg-gray-900 rounded-lg text-white flex-1 truncate"
                              title={getSpecializationLabel(specName)}
                            >
                              {getSpecializationLabel(specName)}
                            </div>
                            {seniorityLevel ? (
                              <div className="p-2 bg-gray-800 rounded-lg text-center w-40">
                                {getSeniorityLabel(seniorityLevel)}
                              </div>
                            ) : (
                              <div className="p-2 bg-gray-800 rounded-lg text-center w-40">
                                Seniority not specified
                              </div>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-gray-500">
                        No specializations selected
                      </div>
                    )}
                  </div>
                )}
              </div>
              {/* Domains Section */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold mb-2 text-yellow-400">
                  Domains
                </h3>
                {editMode ? (
                  <div className="space-y-2">
                    {/* Existing domains as read-only */}
                    {watch("domains") && watch("domains").length > 0 ? (
                      (
                        watch("domains") as {
                          name: string;
                          experience: string;
                        }[]
                      ).map(
                        (
                          domain: { name: string; experience: string },
                          idx: number
                        ) => {
                          const isInitialDomain =
                            initialDomains &&
                            initialDomains.some(
                              (d: any) =>
                                d.name === domain.name &&
                                d.experience === domain.experience
                            );
                          return (
                            <div key={idx} className="flex items-center gap-2">
                              <div 
                                className="p-2 bg-gray-800 rounded-lg text-white flex-1 truncate"
                                title={domain.name}
                              >
                                {domain.name}
                              </div>
                              <div className="p-2 bg-gray-800 rounded-lg text-center w-40">
                                {domain.experience}
                              </div>
                              <div className="w-10 flex justify-center">
                                {!isInitialDomain && (
                                  <button
                                    type="button"
                                    className="flex items-center justify-center"
                                    onClick={() => {
                                      const currentDomains =
                                        watch("domains") || [];
                                      setValue(
                                        "domains",
                                        currentDomains.filter(
                                          (_: any, i: number) => i !== idx
                                        )
                                      );
                                    }}
                                  >
                                    <img
                                      src="/bin.svg"
                                      alt="Remove"
                                      className="w-5 h-5"
                                    />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        }
                      )
                    ) : (
                      <div className="text-gray-500">No domains added</div>
                    )}
                    {/* Add new domain row */}
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex flex-1 gap-2">
                        <select
                          value={
                            newDomain === "Other" ||
                            (newDomain &&
                              !defaultDomains.some(
                                (opt) => opt.domain === newDomain
                              ))
                              ? "Other"
                              : newDomain
                          }
                          onChange={(e) => {
                            setNewDomain(e.target.value);
                            if (e.target.value === "Other") {
                              setNewCustomDomain(newCustomDomain || "");
                            }
                          }}
                          className="p-2 pr-10 bg-gray-900 border border-gray-700 rounded-lg text-white flex-1 appearance-none custom-select-arrow"
                        >
                          <option value="">Select domain</option>
                          {defaultDomains.map((opt: DomainOption) => (
                            <option key={opt.id} value={opt.domain}>
                              {opt.domain}
                            </option>
                          ))}
                          <option value="Other">Other</option>
                        </select>
                        {(newDomain === "Other" ||
                          (newDomain &&
                            !defaultDomains.some(
                              (opt) => opt.domain === newDomain
                            ))) && (
                          <input
                            type="text"
                            className="p-2 bg-gray-900 border border-gray-700 rounded-lg text-white flex-1 ml-2"
                            placeholder="Enter domain name"
                            value={newCustomDomain}
                            onChange={(e) => setNewCustomDomain(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                              }
                            }}
                          />
                        )}
                        <select
                          value={newDomainExperience}
                          onChange={(e) =>
                            setNewDomainExperience(e.target.value)
                          }
                          className="p-2 pr-10 bg-gray-900 border border-gray-700 rounded-lg text-white appearance-none w-40 custom-select-arrow"
                        >
                          <option value="">Experience</option>
                          {experienceOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="w-10 flex justify-center">
                        <button
                          type="button"
                          className="flex items-center justify-center"
                          onClick={() => {
                            const domainToAdd =
                              newDomain === "Other" ||
                              (newDomain &&
                                !defaultDomains.some(
                                  (opt) => opt.domain === newDomain
                                ))
                                ? newCustomDomain.trim()
                                : newDomain.trim();
                            if (domainToAdd && newDomainExperience) {
                              const currentDomains = watch("domains") || [];
                              setValue("domains", [
                                ...currentDomains,
                                {
                                  name: domainToAdd,
                                  experience: newDomainExperience,
                                },
                              ]);
                              setNewDomain("");
                              setNewCustomDomain("");
                              setNewDomainExperience("");
                            }
                          }}
                        >
                          <img src="/add.svg" alt="Add" className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {profile.domains && profile.domains.length > 0 ? (
                      (
                        profile.domains as {
                          name: string;
                          experience: string;
                        }[]
                      ).map(
                        (
                          domain: { name: string; experience: string },
                          idx: number
                        ) => (
                          <div key={idx} className="flex items-center gap-2">
                            <div className="p-2 bg-gray-900 rounded-lg text-white flex-1">
                              {domain.name}
                            </div>
                            <div className="p-2 bg-gray-800 rounded-lg text-center w-40">
                              {domain.experience}
                            </div>
                          </div>
                        )
                      )
                    ) : (
                      <div className="text-gray-500">No domains added</div>
                    )}
                  </div>
                )}
              </div>
              {/* Step 4: Experience */}
              <div className="mb-8">
                <div className="flex flex-row gap-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold mb-2 text-yellow-400">
                      Experience Since
                    </h3>
                    {editMode ? (
                      <div className="p-4 rounded-lg bg-gray-800 text-white font-medium">
                        {watch("experienceYear") || "-"}
                      </div>
                    ) : (
                      <div className="p-4 rounded-lg bg-gray-900 text-white font-medium">
                        {profile.experienceSince ?? "-"}
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold mb-2 text-yellow-400">
                      Experience in Years
                    </h3>
                    {editMode ? (
                      <div className="p-4 rounded-lg bg-gray-800 text-white font-medium">
                        {watch("experienceYears") || "-"}
                      </div>
                    ) : (
                      <div className="p-4 rounded-lg bg-gray-900 text-white font-medium">
                        {profile.experienceInYears ?? "-"}
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold mb-2 text-yellow-400">
                      English Proficiency
                    </h3>
                    {editMode ? (
                      <Controller
                        name="englishLevel"
                        control={control}
                        rules={{ required: "English proficiency is required" }}
                        render={({ field, fieldState }) => (
                          <>
                            <select
                              {...field}
                              className="w-full p-3 pr-10 bg-gray-900 border border-gray-700 rounded-lg text-white appearance-none custom-select-arrow"
                              onChange={(e) => {
                                field.onChange(e);
                                if (formErrors.englishLevel)
                                  setFormErrors((errors) => {
                                    const { englishLevel, ...rest } = errors;
                                    return rest;
                                  });
                              }}
                            >
                              <option value="">Select proficiency</option>
                              <option value="written-only">
                                Ooph, better not (Written only)
                              </option>
                              <option value="fluent">
                                Sure, no problem at all (Fluent)
                              </option>
                            </select>
                            {formErrors.englishLevel && (
                              <div className="text-red-400 text-xs mt-1">
                                {formErrors.englishLevel}
                              </div>
                            )}
                            {fieldState.error && (
                              <span className="text-red-400 text-xs">
                                {fieldState.error.message}
                              </span>
                            )}
                          </>
                        )}
                      />
                    ) : (
                      <div className="p-4 rounded-lg bg-gray-900 text-white font-medium">
                        {englishProficiencyMap[
                          (
                            profile.englishProficiency ||
                            profile.englishLevel ||
                            ""
                          )
                            .toLowerCase()
                            .replace("_", "-")
                        ] ||
                          profile.englishProficiency ||
                          profile.englishLevel ||
                          "-"}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              {/* Step 5: Technologies */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold mb-2 text-yellow-400">
                  Main Technologies
                </h3>
                {editMode ? (
                  <div className="space-y-2">
                    {techFields.length > 0 ? (
                      techFields.map((tech, idx) => {
                        const value = watch(`techExperiences.${idx}.name`);
                        const isInitial = initialTechnologies.includes(value);
                        const isTechCustom =
                          value &&
                          !allTechOptions.some((opt) => opt.name === value);
                        return (
                          <div
                            key={tech.id}
                            className="flex items-center gap-2"
                          >
                            <div 
                                className="p-2 bg-gray-800 rounded-lg text-white flex-1 truncate"
                                title={getTechnologyLabel(value) || value || "-"}
                              >
                                {getTechnologyLabel(value) || value || "-"}
                              </div>
                              <div className="p-2 bg-gray-800 rounded-lg text-center w-40">
                                {getExperienceLabel(
                                  watch(`techExperiences.${idx}.years`)
                                )}
                              </div>
                              <div className="w-10 flex justify-center">
                              {!isInitial && (
                                <button
                                  type="button"
                                  onClick={() => removeTech(idx)}
                                >
                                  <img
                                    src="/bin.svg"
                                    alt="Remove"
                                    className="w-5 h-5"
                                  />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-gray-500">
                        No technologies selected
                      </div>
                    )}
                    {/* Add row always visible */}
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex flex-1 gap-2">
                        <select
                          value={
                            newTech === "Other" ||
                            (newTech &&
                              !allTechOptions.some(
                                (opt) => opt.name === newTech
                              ))
                              ? "Other"
                              : newTech
                          }
                          onChange={(e) => {
                            setNewTech(e.target.value);
                            if (e.target.value === "Other") {
                              setCustomTechInputs((inputs) => ({
                                ...inputs,
                                new: customTechInputs["new"] || "",
                              }));
                            }
                          }}
                          className="p-2 pr-10 bg-gray-900 border border-gray-700 rounded-lg text-white flex-1 appearance-none custom-select-arrow"
                        >
                          <option value="">Add technology</option>
                          {allTechOptions.map(
                            (opt: {
                              id: string;
                              name: string;
                              icon: string;
                              showIn: string;
                            }) => (
                              <option key={opt.id} value={opt.name}>
                                {opt.name}
                              </option>
                            )
                          )}
                          <option value="Other">Other</option>
                        </select>
                        {(newTech === "Other" ||
                          (newTech &&
                            !allTechOptions.some(
                              (opt) => opt.name === newTech
                            ))) && (
                          <input
                            type="text"
                            className="p-2 bg-gray-900 border border-gray-700 rounded-lg text-white flex-1 ml-2 truncate"
                            placeholder="Enter technology name"
                            value={customTechInputs["new"] || ""}
                            onChange={(e) =>
                              setCustomTechInputs((inputs) => ({
                                ...inputs,
                                new: e.target.value,
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                              }
                            }}
                          />
                        )}
                        <select
                          value={newTechYears}
                          onChange={(e) => setNewTechYears(e.target.value)}
                          className="p-2 pr-10 bg-gray-900 border border-gray-700 rounded-lg text-white w-40 appearance-none custom-select-arrow"
                        >
                          <option value="">Years</option>
                          {experienceOptions.map((exp: string) => {
                            // For '5+ years', use 5 as the value, otherwise parse the float
                            const num = exp.includes("+") ? 5 : parseFloat(exp);
                            return (
                              <option key={exp} value={num}>
                                {exp}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                      <div className="w-10 flex justify-center">
                        <button
                          type="button"
                          className="flex items-center justify-center"
                          onClick={() => {
                            const techToAdd =
                              newTech === "Other" ||
                              (newTech &&
                                !allTechOptions.some(
                                  (opt) => opt.name === newTech
                                ))
                                ? customTechInputs["new"]?.trim()
                                : newTech.trim();
                            if (techToAdd && newTechYears) {
                              appendTech({
                                name: techToAdd,
                                years: newTechYears,
                              });
                              setNewTech("");
                              setCustomTechInputs((inputs) => ({
                                ...inputs,
                                new: "",
                              }));
                              setNewTechYears("");
                            }
                          }}
                        >
                          <img src="/add.svg" alt="Add" className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {profile.technologies && profile.technologies.length > 0 ? (
                      profile.technologies.map((tech: any, idx: number) => {
                        // Handle different possible data structures
                        const techName =
                          tech.technology || tech.name || tech.tech || tech;
                        const techYears =
                          tech.yearsOfExperience ||
                          tech.years ||
                          tech.experience ||
                          0;

                        return (
                          <div
                            key={idx}
                            className="flex items-center space-x-2"
                          >
                            <div 
                              className="p-2 bg-gray-900 rounded-lg text-white flex-1 truncate"
                              title={getTechnologyLabel(techName)}
                            >
                              {getTechnologyLabel(techName)}
                            </div>
                            <div className="p-2 bg-gray-800 rounded-lg text-center w-40">
                              {techYears} years
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-gray-500">
                        No technologies selected
                      </div>
                    )}
                  </div>
                )}
              </div>
              {/* Step 6: LinkedIn, CV link, CV upload */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold mb-2 text-yellow-400">
                  Professional Links
                </h3>
                <div className="flex flex-row gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="text-gray-400 text-xs mb-1">
                      LinkedIn (optional)
                    </div>
                    {editMode ? (
                      <>
                        <Controller
                          name="linkedinUrl"
                          control={control}
                          render={({ field }) => (
                            <input
                              {...field}
                              type="url"
                              className="w-full p-3 bg-gray-900 border border-gray-700 rounded-lg text-white"
                              placeholder="LinkedIn URL"
                              onChange={(e) => field.onChange(e.target.value)}
                              value={field.value || ""}
                              style={{ wordBreak: "break-all" }}
                            />
                          )}
                        />
                      </>
                    ) : (
                      <div className="p-4 rounded-lg bg-gray-900 text-white font-medium overflow-hidden w-full">
                        {profile.linkedinUrl ? (
                          <a 
                            href={profile.linkedinUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="block truncate w-full text-blue-400 hover:text-blue-300 transition-colors"
                            title={profile.linkedinUrl}
                            style={{ wordBreak: "break-all", overflowWrap: "break-word" }}
                          >
                            {profile.linkedinUrl}
                          </a>
                        ) : (
                          <div className="truncate w-full">-</div>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-gray-400 text-xs mb-1">CV Link *</div>
                    {editMode ? (
                      <>
                        <Controller
                          name="cvUrl"
                          control={control}
                          render={({ field }) => (
                            <input
                              {...field}
                              type="url"
                              className="w-full p-3 bg-gray-900 border border-gray-700 rounded-lg text-white"
                              placeholder="CV Link"
                              onChange={(e) => {
                                field.onChange(e.target.value);
                                if (formErrors.cvUrl)
                                  setFormErrors((errors) => {
                                    const { cvUrl, ...rest } = errors;
                                    return rest;
                                  });
                              }}
                              style={{ wordBreak: "break-all" }}
                            />
                          )}
                        />
                        {formErrors.cvUrl && (
                          <div className="text-red-400 text-xs mt-1">
                            {formErrors.cvUrl}
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="p-4 rounded-lg bg-gray-900 text-white font-medium overflow-hidden w-full">
                        {profile.cvUrl ? (
                          <a 
                            href={profile.cvUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="block truncate w-full text-blue-400 hover:text-blue-300 transition-colors"
                            title={profile.cvUrl}
                            style={{ wordBreak: "break-all", overflowWrap: "break-word" }}
                          >
                            {profile.cvUrl}
                          </a>
                        ) : (
                          <div className="truncate w-full">-</div>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-gray-400 text-xs mb-1">Upload CV</div>
                    {editMode ? (
                      <>
                        <Controller
                          name="uploadedCvUrl"
                          control={control}
                          render={({ field }) => (
                            <div className="relative">
                              <input
                                id="cv-upload"
                                type="file"
                                accept=".pdf,.doc,.docx"
                                onChange={(e) => {
                                  handleFileChange(e);
                                  if (formErrors.uploadedCvUrl)
                                    setFormErrors((errors) => {
                                      const { uploadedCvUrl, ...rest } = errors;
                                      return rest;
                                    });
                                }}
                                className="hidden"
                              />
                              <label
                                htmlFor="cv-upload"
                                className="w-full p-3 bg-gray-900 border border-gray-700 rounded-lg text-white pr-12 cursor-pointer flex items-center relative"
                              >
                                Upload CV
                                <img
                                  src="/upload.svg"
                                  alt="Upload"
                                  className="absolute right-4 top-1/2 transform -translate-y-1/2 w-4.5 h-4.5 pointer-events-none"
                                />
                              </label>
                              {(selectedFileName ||
                                (typeof watch("uploadedCvUrl") === "string" &&
                                  watch("uploadedCvUrl"))) && (
                                <div
                                  className="flex items-center mt-4 bg-gray-900 rounded-lg border border-gray-700 px-4 py-2 w-fit cursor-pointer hover:bg-gray-800 transition"
                                  onClick={() => {
                                    if (selectedFile) {
                                      const url =
                                        URL.createObjectURL(selectedFile);
                                      window.open(url, "_blank");
                                      setTimeout(
                                        () => URL.revokeObjectURL(url),
                                        10000
                                      );
                                    } else if (
                                      typeof watch("uploadedCvUrl") === "string"
                                    ) {
                                      window.open(
                                        watch("uploadedCvUrl"),
                                        "_blank"
                                      );
                                    }
                                  }}
                                  title="Open file in new tab"
                                >
                                  <img
                                    src="/file.svg"
                                    alt="File"
                                    className="w-6 h-6 mr-2"
                                  />
                                  <span className="text-green-400 font-medium truncate overflow-hidden whitespace-nowrap block max-w-full">
                                    {selectedFileName ||
                                      (typeof watch("uploadedCvUrl") ===
                                        "string" &&
                                        watch("uploadedCvUrl")
                                          .split("/")
                                          .pop()
                                          ?.split("?")[0])}
                                  </span>
                                </div>
                              )}
                            </div>
                          )}
                        />
                        {formErrors.uploadedCvUrl && (
                          <div className="text-red-400 text-xs mt-1">
                            {formErrors.uploadedCvUrl}
                          </div>
                        )}
                      </>
                    ) : (
                      <div
                        className="p-4 rounded-lg bg-gray-900 text-white font-medium truncate flex items-center cursor-pointer hover:bg-gray-800 transition"
                        onClick={() =>
                          profile.cvFile &&
                          window.open(profile.cvFile, "_blank")
                        }
                        title={
                          profile.cvFile
                            ? profile.cvFile.split("/").pop()?.split("?")[0] ||
                              "CV.pdf"
                            : ""
                        }
                      >
                        {profile.cvFile ? (
                          <>
                            <img
                              src="/file.svg"
                              alt="File"
                              className="w-6 h-6 mr-2 flex-shrink-0"
                            />
                            <span className="text-green-400 font-medium truncate overflow-hidden whitespace-nowrap block max-w-full">
                              {profile.cvFile.split("/").pop()?.split("?")[0] ||
                                "CV.pdf"}
                            </span>
                          </>
                        ) : (
                          "-"
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Projects Section */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold mb-2 text-yellow-400">
                  Projects Details
                </h3>
                <div className="text-gray-400 text-xs mb-1">
                  Describe your projects and achievements
                </div>
                {editMode ? (
                  <Controller
                    name="totalProjects"
                    control={control}
                    render={({ field }) => (
                      <textarea
                        {...field}
                        rows={6}
                        className="w-full p-3 bg-gray-900 border border-gray-700 rounded-lg text-white resize-none"
                        placeholder="Describe your projects, achievements, and notable work experience..."
                        onChange={(e) => field.onChange(e.target.value)}
                        value={field.value || ""}
                      />
                    )}
                  />
                ) : (
                  <div className="p-4 rounded-lg bg-gray-900 text-white font-medium whitespace-pre-wrap break-words">
                    {profile.totalProjects || "No projects added yet"}
                  </div>
                )}
              </div>

              {/* Job Experience Section */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold mb-2 text-yellow-400">
                  Job Experience
                </h3>
                <div className="text-gray-400 text-xs mb-1">
                  Job Experience Details
                </div>
                {editMode ? (
                  <Controller
                    name="totalJobsApplied"
                    control={control}
                    render={({ field }) => (
                      <textarea
                        {...field}
                        rows={6}
                        className="w-full p-3 bg-gray-900 border border-gray-700 rounded-lg text-white resize-none"
                        placeholder="Describe your job experience, applications, or related details..."
                        value={field.value || ""}
                        onChange={e => field.onChange(e.target.value)}
                      />
                    )}
                  />
                ) : (
                  <div className="p-4 rounded-lg bg-gray-900 text-white font-medium whitespace-pre-wrap break-words">
                    {profile.totalJobsApplied || "No job experience added yet"}
                  </div>
                    )}
              </div>

              {editMode && (
                <div className="flex justify-end mt-8 space-x-4">
                  <button
                    type="submit"
                    className="px-6 py-2 bg-yellow-500 text-black rounded font-semibold hover:bg-yellow-400 cursor-pointer"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    className="px-6 py-2 bg-gray-600 text-white rounded font-semibold hover:bg-gray-500 cursor-pointer"
                    onClick={() => {
                      reset(profile);
                      setEditMode(false);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              )}
              {saveStatus && (
                <div
                  className={`mt-4 text-sm font-semibold ${
                    saveStatus.includes("success")
                      ? "text-green-400"
                      : "text-red-400"
                  }`}
                >
                  {saveStatus}
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
