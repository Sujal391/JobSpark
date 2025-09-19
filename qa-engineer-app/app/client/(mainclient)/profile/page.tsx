"use client";

import React, { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import CountryDropdown, { Country } from "@/app/components/CountryDropdown";
import ChangePassword from "../../../components/ChangePassword"; // <-- Add this import
import { userApi } from "../../../../lib/api";
import { fetchApi } from "../../../../lib/fetchApi";

// Fetch user profile using who-am-i API
const fetchUserProfile = async () => {
  try {
    // First get user info from who-am-i API
    const whoAmIResponse = await fetchApi("/user-auth/who-am-i");
    const whoAmIData = whoAmIResponse?.data ?? whoAmIResponse;
    let whoAmIUser = whoAmIData && (whoAmIData as any).user ? (whoAmIData as any).user : whoAmIData;
    
    if (!whoAmIUser || !whoAmIUser.id) {
      throw new Error("User not found");
    }
    
    // Then fetch detailed profile using the userId
    const profileResponse = await fetchApi(`/user-profile/${whoAmIUser.id}`);
    const profileData = profileResponse?.data ?? profileResponse;
    let profileUser = profileData && (profileData as any).user ? (profileData as any).user : profileData;
    
    // Return detailed profile data if available, otherwise fall back to who-am-i data
    return profileUser || whoAmIUser;
  } catch (error) {
    console.error("Error fetching user profile:", error);
    throw error;
  }
};

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [editMode, setEditMode] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false); // <-- Add this state
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    country: null as Country | null,
    phoneCode: "",
    phoneNumber: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Fetch user profile using who-am-i API
    fetchUserProfile().then((user) => {
      setUser(user);
      const userDetails = user.userDetails || {};
      setForm({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        country:
          userDetails.country && typeof userDetails.country === "object"
            ? userDetails.country
            : null,
        phoneCode: userDetails.phoneCode || user.phoneCode || "",
        phoneNumber: userDetails.phoneNumber || user.phoneNumber || "",
      });
    }).catch((error) => {
      console.error("Failed to fetch user profile:", error);
      // Handle error appropriately - could redirect to login or show error message
    });
  }, []);

  if (!user) return <div className="text-center py-10">Loading...</div>;

  // Show ChangePassword component instead of profile content
  if (showChangePassword) {
    return (
      <ChangePassword
        onCancel={() => setShowChangePassword(false)}
        onSuccess={() => setShowChangePassword(false)}
      />
    );
  }

  const handleSave = async () => {
    if (!user?._id && !user?.id) return;
    setSaving(true);
    try {
      const userId = user._id || user.id;
      const payload = {
        firstName: form.firstName,
        lastName: form.lastName,
        phoneCode: form.phoneCode,
        phoneNumber: form.phoneNumber,
        countryId: form.country ? form.country.id : null,
      };
      await userApi.updateProfile(userId, payload);
      setUser({
        ...user,
        firstName: form.firstName,
        lastName: form.lastName,
        phoneCode: form.phoneCode,
        phoneNumber: form.phoneNumber,
        userDetails: {
          ...user.userDetails,
          country: form.country,
        },
      });
      setEditMode(false);
    } catch (err) {
      alert("Failed to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-10 flex flex-col gap-8">
      {/* Profile Header */}
      <Card className="bg-[#232c36] border-none">
        <CardHeader>
          <div className="flex flex-row items-center gap-6 px-6 py-4">
            {/* Left side: Avatar */}
            <Avatar className="w-20 h-20 border-4 border-yellow-400 bg-gray-800">
              <AvatarImage src="/default-profile.png" alt="Profile" />
              <AvatarFallback className="text-5xl bg-gray-800 text-yellow-400">
                <span className="material-symbols-outlined">
                  account_circle
                </span>
              </AvatarFallback>
            </Avatar>
            {/* Right side: Info */}
            <div className="flex flex-col justify-center gap-1 flex-1">
              <div className="text-2xl font-semibold text-white leading-tight">
                {user.firstName} {user.lastName}
              </div>
              <div className="text-gray-300 mb-3">{user.email}</div>
              <div className="flex gap-3">
                <Button
                  variant="secondary"
                  onClick={() => setEditMode(true)}
                  className="min-w-[120px] px-6 py-2 text-base font-medium bg-[#232c36] border border-gray-600 text-gray-200 hover:bg-gray-700 hover:text-white cursor-pointer"
                  style={{ boxShadow: "none" }}
                  disabled={editMode}
                >
                  Edit Profile
                </Button>
                <Button
                  variant="default"
                  className="min-w-[160px] px-6 py-2 text-base font-medium bg-[#2563eb] text-white hover:bg-blue-700 cursor-pointer"
                  style={{ boxShadow: "none" }}
                  onClick={() => setShowChangePassword(true)} // <-- Add this handler
                >
                  Change Password
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Account Information */}
      <Card className="bg-[#232c36] border-none">
        <CardHeader>
          <CardTitle className="text-white text-xl">
            Account Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="text-lg font-semibold text-yellow-400 mb-2">
              Personal Information
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-gray-400 mb-1">First Name</label>
                <Input
                  value={form.firstName}
                  onChange={(e) =>
                    setForm({ ...form, firstName: e.target.value })
                  }
                  readOnly={!editMode}
                  className="bg-gray-900 text-white border-gray-600"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Last Name</label>
                <Input
                  value={form.lastName}
                  onChange={(e) =>
                    setForm({ ...form, lastName: e.target.value })
                  }
                  readOnly={!editMode}
                  className="bg-gray-900 text-white border-gray-600"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Email</label>
                <Input
                  value={form.email}
                  readOnly={true}
                  className="bg-gray-900 text-white border-gray-600 font-semibold"
                />
              </div>
              {/* Phone Number and Country Row */}
              <div className="col-span-1 md:col-span-3">
                <div className="flex flex-row gap-4">
                  <div className="flex-1">
                    <label className="block text-gray-400 mb-1">Country</label>
                    {editMode ? (
                      <CountryDropdown
                        value={form.country || undefined}
                        onChange={(country) => setForm({ ...form, country, phoneCode: country.phonecode })}
                        className={`bg-gray-900 text-white border-gray-600`}
                      />
                    ) : (
                      <Input
                        value={form.country?.name || ""}
                        readOnly
                        className="bg-gray-900 text-white border-gray-600"
                      />
                    )}
                  </div>
                  <div className="flex-1">
                    <label className="block text-gray-400 mb-1">
                      Phone Number
                    </label>
                    <div className="flex flex-row">
                      <Input
                        value={form.phoneCode}
                        readOnly={true}
                        className="bg-gray-900 text-white border-gray-600 max-w-[120px] rounded-r-none border-r-0"
                      />
                      <Input
                        value={form.phoneNumber}
                        onChange={(e) =>
                          setForm({ ...form, phoneNumber: e.target.value })
                        }
                        readOnly={!editMode}
                        className="bg-gray-900 text-white border-gray-600 rounded-l-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Save & Cancel buttons in edit mode */}
            {editMode && (
              <div className="flex gap-4 justify-end mt-8">
                <Button
                  variant="default"
                  className="px-6 py-2 text-base font-medium bg-[#2563eb] text-white hover:bg-blue-700"
                  style={{ boxShadow: "none" }}
                  onClick={handleSave}
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save"}
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => setEditMode(false)}
                  className="px-6 py-2 text-base font-medium bg-[#232c36] border border-gray-600 text-gray-200 hover:bg-gray-700 hover:text-white"
                  style={{ boxShadow: "none" }}
                >
                  Cancel
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
