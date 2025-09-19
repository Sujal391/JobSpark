import React, { useState } from "react";
import { fetchApi } from "@/lib/fetchApi";

interface ChangePasswordProps {
  onCancel: () => void;
  onSuccess?: () => void;
}

const ChangePassword: React.FC<ChangePasswordProps> = ({ onCancel, onSuccess }) => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("All fields are required.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }
    setIsLoading(true);
    try {
      await fetchApi("/user-auth/change-password", {
        method: 'PATCH',
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword
        })
      });
      // Success
      setPasswordError("");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      if (onSuccess) onSuccess();
      onCancel();
    } catch (err: any) {
      setPasswordError(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 min-h-screen w-full bg-[#131c27] flex flex-col overflow-hidden">
      {/* Centered Form Only, no navbar */}
      <div className="flex-1 flex items-center justify-center h-2/3" style={{ minHeight: '100vh' }}>
        <div className="w-2/3 min-w-[340px] max-w-lg bg-[#192233] rounded-xl shadow-lg p-8 flex flex-col items-center">
          <h2 className="text-xl font-bold mb-6 border-b border-gray-700 pb-2 text-center w-full">Change Password</h2>
          <form className="w-full flex flex-col gap-6" onSubmit={handleSubmit}>
            <div>
              <label className="block text-gray-400 text-xs mb-1" htmlFor="current-password">Current Password</label>
              <div className="relative">
                <input
                  id="current-password"
                  type={showCurrentPassword ? "text" : "password"}
                  className="w-full p-3 bg-gray-900 border border-gray-700 rounded-lg text-white pr-12"
                  value={currentPassword}
                  onChange={e => setCurrentPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 focus:outline-none cursor-pointer"
                  tabIndex={-1}
                  onClick={() => setShowCurrentPassword(v => !v)}
                  aria-label={showCurrentPassword ? 'Hide password' : 'Show password'}
                >
                  <img
                    src={showCurrentPassword ? "/eye_open_icon.svg" : "/eye_closed_icon.svg"}
                    alt={showCurrentPassword ? "Hide" : "Show"}
                    className="w-5 h-5"
                  />
                </button>
              </div>
            </div>
            <div>
              <label className="block text-gray-400 text-xs mb-1" htmlFor="new-password">New Password</label>
              <div className="relative">
                <input
                  id="new-password"
                  type={showNewPassword ? "text" : "password"}
                  className="w-full p-3 bg-gray-900 border border-gray-700 rounded-lg text-white pr-12"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 focus:outline-none cursor-pointer"
                  tabIndex={-1}
                  onClick={() => setShowNewPassword(v => !v)}
                  aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                >
                  <img
                    src={showNewPassword ? "/eye_open_icon.svg" : "/eye_closed_icon.svg"}
                    alt={showNewPassword ? "Hide" : "Show"}
                    className="w-5 h-5"
                  />
                </button>
              </div>
            </div>
            <div>
              <label className="block text-gray-400 text-xs mb-1" htmlFor="confirm-password">Confirm New Password</label>
              <div className="relative">
                <input
                  id="confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  className="w-full p-3 bg-gray-900 border border-gray-700 rounded-lg text-white pr-12"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 focus:outline-none cursor-pointer"
                  tabIndex={-1}
                  onClick={() => setShowConfirmPassword(v => !v)}
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  <img
                    src={showConfirmPassword ? "/eye_open_icon.svg" : "/eye_closed_icon.svg"}
                    alt={showConfirmPassword ? "Hide" : "Show"}
                    className="w-5 h-5"
                  />
                </button>
              </div>
            </div>
            {passwordError && <div className="text-red-400 text-sm font-semibold">{passwordError}</div>}
            <div className="flex flex-row gap-4 justify-end">
              <button
                type="button"
                className="px-6 py-2 bg-gray-600 text-white rounded font-semibold hover:bg-gray-500 cursor-pointer"
                onClick={() => {
                  setNewPassword("");
                  setConfirmPassword("");
                  setCurrentPassword("");
                  setPasswordError("");
                  onCancel();
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-yellow-500 text-black rounded font-semibold hover:bg-yellow-400 cursor-pointer"
                disabled={isLoading}
              >
                {isLoading ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword; 