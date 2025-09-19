"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import UniversalLoader from "../components/JobWizard/components/UniversalLoader";
import { fetchApi } from "@/lib/fetchApi";

export default function FreelancerDashboard() {
  const [userData, setUserData] = useState({
    name: "QAENGINEER.IO User",
    email: "",
    applicationStatus: "Under Review",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Call /user-auth/who-am-i on page load only
    const fetchWhoAmI = async () => {
      try {
        const res = await fetchApi("/user-auth/who-am-i");
        // Optionally update userData if response contains user info
        if (res && typeof res === 'object') {
        setUserData({
            name:res.firstName && res.lastName ? `${res.firstName} ${res.lastName}` : "QAENGINEER.IO User",
            email: res.email || "",
            applicationStatus: res.applicationStatus || res.status || "Under Review",
        });
        }
      } catch (err) {
        setUserData({
          name: "QAENGINEER.IO User",
          email: "",
          applicationStatus: "Under Review",
        });
      } finally {
        setIsLoading(false);
      }
    };
    fetchWhoAmI();
  }, []);

  const handleLogout = async () => {
    try {
      await fetchApi("/user-auth/logout", { method: "POST" });
    } catch (err) {
      // Optionally handle error
    }
    // Do not clear Cookies or redirect here
  };

  const handleProfile = () => {
    setDropdownOpen(false);
    router.push("/dashboard-main/profile"); //can be changed to /profile
  };

  const handleSettings = () => {
    setDropdownOpen(false);
    router.push("/settings");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <UniversalLoader text="Loading Dashboard..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-gray-900 rounded-xl p-8 shadow-lg">
          <h1 className="text-3xl font-bold mb-6">Welcome, {userData.name}</h1>
          <p className="text-gray-400 mb-4">This is your main freelancer dashboard. Manage your job applications, track progress, and update your profile here.</p>
          {/* TODO: Add tabbed content for Job Application Center, Application Tracker, etc. */}
        </div>
      </main>
    </div>
  );
} 