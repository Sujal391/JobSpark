import React, { useEffect, useState } from "react";
import { PermissionOption, UserRequestData } from "./page";

interface AddUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (userData: UserRequestData) => Promise<void>;
  permissions: PermissionOption[];
}

const AddUserModal = ({
  isOpen,
  onClose,
  onSave,
  permissions,
}: AddUserModalProps) => {
  const [email, setEmail] = useState("");
  const [permissionName, setPermissionName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [calendarUrl, setCalendarUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setEmail("");
      setPermissionName("");
      setFirstName("");
      setLastName("");
      setContactNumber("");
      setCalendarUrl("");
      setError("");
    }
  }, [isOpen]);

  // Set default permission if only one is available
  useEffect(() => {
    if (permissions.length === 1 && !permissionName) {
      setPermissionName(permissions[0].value);
    }
  }, [permissions, permissionName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      // Validate form
      if (!email.trim()) {
        throw new Error("Email is required");
      }

      if (!permissionName) {
        throw new Error("Permission Name is required");
      }

      if (!firstName.trim() || !lastName.trim()) {
        throw new Error("First Name and Last Name are required");
      }

      if (calendarUrl && !/^https?:\/\/.+/.test(calendarUrl.trim())) {
        throw new Error(
          "Calendar URL must be a valid URL (starting with http or https)"
        );
      }

      // Format phone number - strip any non-digit characters
      let phoneNumberOnly = contactNumber.trim().replace(/\D/g, "");

      // Prepare the user data with separate code field
      const userData = {
        email: email.trim(),
        permissionGroupName: permissionName,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phoneNumber: phoneNumberOnly || undefined, // Send only the number without the country code
        code: "91", // Country code without the + sign
        calendarUrl: calendarUrl.trim() || undefined,
      };

      // Log the permission being used

      await onSave(userData);
      onClose();
    } catch (error) {
      console.error("Error saving user:", error);
      setError(error instanceof Error ? error.message : "Failed to save user");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#1e2a3b] rounded-lg shadow-xl w-full max-w-2xl">
        <div className="flex justify-between items-center p-4 sm:p-6 border-b border-gray-700">
          <h2 className="text-xl sm:text-2xl font-bold text-blue-400">
            Add New User
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-yellow-400 cursor-pointer"
            aria-label="Close modal"
          >
            <svg
              className="h-5 w-5 sm:h-6 sm:w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-4 sm:p-6 space-y-4 sm:space-y-6"
        >
          {error && (
            <div className="bg-red-900/30 border border-red-500 text-red-400 px-4 py-3 rounded text-sm">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-xs sm:text-sm font-medium text-gray-300"
              >
                Email<span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter Email"
                className="mt-1 block w-full px-3 py-2 sm:px-4 sm:py-3 bg-[#2d3748] border border-gray-600 rounded-md text-white text-sm focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
                required
              />
            </div>

            <div>
              <label
                htmlFor="permissionName"
                className="block text-xs sm:text-sm font-medium text-gray-300"
              >
                Permission Name<span className="text-red-500">*</span>
              </label>
              <div>
                <select
                  id="permissionName"
                  value={permissionName}
                  onChange={(e) => setPermissionName(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 sm:px-4 sm:py-3 bg-[#2d3748] border border-gray-600 rounded-md text-white text-sm appearance-none focus:outline-none focus:ring-yellow-500 focus:border-yellow-500 cursor-pointer"
                  required
                >
                  <option value="">Select Permission Group</option>
                  {permissions.map((permission) => (
                    <option
                      key={permission.value}
                      value={permission.value}
                      className="bg-[#2d3748]"
                    >
                      {permission.displayName}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-yellow-400">
                  Select a permission group for this user
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label
                  htmlFor="firstName"
                  className="block text-xs sm:text-sm font-medium text-gray-300"
                >
                  First Name<span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="firstName"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Enter First Name"
                  className="mt-1 block w-full px-3 py-2 sm:px-4 sm:py-3 bg-[#2d3748] border border-gray-600 rounded-md text-white text-sm focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="lastName"
                  className="block text-xs sm:text-sm font-medium text-gray-300"
                >
                  Last Name<span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="lastName"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Enter Last Name"
                  className="mt-1 block w-full px-3 py-2 sm:px-4 sm:py-3 bg-[#2d3748] border border-gray-600 rounded-md text-white text-sm focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contactNumber"
                className="block text-xs sm:text-sm font-medium text-gray-300"
              >
                Contact Number
              </label>
              <div className="mt-1 flex rounded-md shadow-sm relative">
                <span className="inline-flex items-center px-3 sm:px-4 rounded-l-md border border-r-0 border-gray-600 bg-gray-700 text-gray-300 text-xs sm:text-sm">
                  +91
                </span>
                <input
                  type="tel"
                  id="contactNumber"
                  value={contactNumber}
                  onChange={(e) => {
                    // Only allow digits in the phone number field
                    const value = e.target.value.replace(/[^\d]/g, "");
                    setContactNumber(value);
                  }}
                  placeholder="Enter Phone Number"
                  className="flex-1 block w-full px-3 py-2 sm:px-4 sm:py-3 bg-[#2d3748] border border-gray-600 rounded-none rounded-r-md text-white text-sm focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
                />
              </div>
            </div>

            <div className="mb-4">
              <label
                htmlFor="calendarUrl"
                className="block text-sm font-medium text-gray-300 mb-1"
              >
                Calendar URL (optional)
              </label>
              <input
                id="calendarUrl"
                type="url"
                value={calendarUrl}
                onChange={(e) => setCalendarUrl(e.target.value)}
                placeholder="https://your-calendar-link.com"
                className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded text-white"
              />
            </div>
          </div>

          <div className="mt-4 text-xs sm:text-sm text-gray-400 flex items-center">
            <svg
              className="h-4 w-4 sm:h-5 sm:w-5 mr-2 text-gray-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            An invitation email will be sent to the user.
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-4 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="mt-3 sm:mt-0 w-full sm:w-auto px-4 py-2 bg-gray-700 border border-gray-600 rounded-md font-medium text-white hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-yellow-500 text-sm cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto px-4 py-2 bg-blue-600 border border-transparent rounded-md font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-blue-500 text-sm cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4 inline-block"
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
                  Saving...
                </>
              ) : (
                "Add User"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddUserModal;
