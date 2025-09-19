"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import NavBar from "./NavBar";
import UniversalLoader from "../components/JobWizard/components/UniversalLoader";
import { freelancerApi } from "@/lib/api";
import { fetchApi } from "@/lib/fetchApi";
import Cookies from "js-cookie";

export default function DashboardMainLayout({ children }: { children: React.ReactNode }) {
  const [userData, setUserData] = useState({
    name: "QAENGINEER.IO User",
    email: "",
    applicationStatus: "Under Review",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const fetchUserData = async () => {
      const userId = Cookies.get("userId");
      if (!userId) {
        setIsLoading(false);
        setUserData({
          name: "QAENGINEER.IO User",
          email: "",
          applicationStatus: "Under Review",
        });
        return;
      }
      try {
        const response = await freelancerApi.getProfile(userId);
        const data = response?.data ?? response;
        const user = data as any;
        setUserData({
          name:
            user?.firstName && user?.lastName
              ? `${user.firstName} ${user.lastName}`
              : user?.fullName || user?.name || "QAENGINEER.IO User",
          email: user?.email || "",
          applicationStatus:
            user?.freelancerStatus || user?.status || user?.applicationStatus || "Under Review",
        });
        if (user && typeof user === "object" && "id" in user && user.id) {
          // Cookies.set("userId", user.id as string);
        }
      } catch {
        setUserData({
          name: "QAENGINEER.IO User",
          email: "",
          applicationStatus: "Under Review",
        });
      } finally {
        setIsLoading(false);
      }
    };
    fetchUserData();
  }, []);

  const handleLogout = async () => {
    try {
      await fetchApi("/user-auth/logout", { method: "POST" });
    } catch (err) {
      // Optionally handle error
    }
    Cookies.remove("token");
    Cookies.remove("userRole");
    sessionStorage.clear();
    if ('caches' in window) {
      caches.keys().then(function(names) {
        for (let name of names) caches.delete(name);
      });
    }
    router.replace("/login");
  };

  const handleProfile = () => {
    setDropdownOpen(false);
    router.push("/dashboard-main/profile");
  };

  const handleSettings = () => {
    setDropdownOpen(false);
    router.push("/settings");
  };

  // Determine selected tab based on pathname
  let selectedTab = "";
  if (pathname === "/dashboard-main") selectedTab = "Dashboard";
  else if (pathname.startsWith("/dashboard-main/job-applications")) selectedTab = "Job Application Center";
  else if (pathname.startsWith("/dashboard-main/tracker")) selectedTab = "Application Tracker";
  // For profile/settings, selectedTab remains ""

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <UniversalLoader text="Loading..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <NavBar
        user={userData}
        onLogout={handleLogout}
        onProfileClick={() => setDropdownOpen((v) => !v)}
        selectedTab={selectedTab}
        dropdownOpen={dropdownOpen}
        onDropdownClose={() => setDropdownOpen(false)}
        onProfile={handleProfile}
        onSettings={handleSettings}
      />
      <main>{children}</main>
    </div>
  );
} 