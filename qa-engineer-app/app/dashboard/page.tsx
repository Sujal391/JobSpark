"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import UniversalLoader from "../components/JobWizard/components/UniversalLoader";
import Cookies from "js-cookie";
import { fetchApi } from "@/lib/fetchApi";

export default function Dashboard() {
  const [userData, setUserData] = useState({
    name: "QAENGINEER.IO User",
    email: "",
    applicationStatus: "Under Review",
  });
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchUserData = async () => {
      const token = Cookies.get("token");
      if (!token) {
        setIsLoading(false);
        setUserData({
          name: "QAENGINEER.IO User",
          email: "",
          applicationStatus: "Under Review",
        });
        router.replace("/login");
        return;
      }
      try {
        // First, get basic user info and userId from who-am-i
        const whoAmIResponse = await fetchApi("/user-auth/who-am-i");
        const whoAmIData = whoAmIResponse?.data ?? whoAmIResponse;
        let whoAmIUser = whoAmIData && (whoAmIData as any).user ? (whoAmIData as any).user : whoAmIData;
        
        // If we have userId from who-am-i, fetch detailed user profile
        if (whoAmIUser && typeof whoAmIUser === "object" && "id" in whoAmIUser && whoAmIUser.id) {
          try {
            // Call user-profile API with the userId
            const profileResponse = await fetchApi(`/user-profile/${whoAmIUser.id}`);
            const profileData = profileResponse?.data ?? profileResponse;
            let profileUser = profileData && (profileData as any).user ? (profileData as any).user : profileData;
            
            // Use detailed profile data if available, otherwise fall back to who-am-i data
            const user = profileUser || whoAmIUser;
            
            setUserData({
              name: user?.firstName && user?.lastName
                ? `${user.firstName} ${user.lastName}` : 'QAENGINEER.IO User',
              email: user?.email || '',
              applicationStatus: user?.userDetails?.freelancerStatus || user?.freelancerStatus || user?.status || user?.applicationStatus || 'Under Review',
            });
          } catch (profileError) {
            console.error("Error fetching user profile:", profileError);
            // Fall back to who-am-i data if profile fetch fails
            setUserData({
              name: whoAmIUser?.firstName && whoAmIUser?.lastName
                ? `${whoAmIUser.firstName} ${whoAmIUser.lastName}` : 'QAENGINEER.IO User',
              email: whoAmIUser?.email || '',
              applicationStatus: whoAmIUser?.userDetails?.freelancerStatus || whoAmIUser?.freelancerStatus || whoAmIUser?.status || whoAmIUser?.applicationStatus || 'Under Review',
            });
          }
        } else {
          // Fall back to who-am-i data if no userId
          setUserData({
            name: whoAmIUser?.firstName && whoAmIUser?.lastName
              ? `${whoAmIUser.firstName} ${whoAmIUser.lastName}` : 'QAENGINEER.IO User',
            email: whoAmIUser?.email || '',
            applicationStatus: whoAmIUser?.userDetails?.freelancerStatus || whoAmIUser?.freelancerStatus || whoAmIUser?.status || whoAmIUser?.applicationStatus || 'Under Review',
          });
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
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

  useEffect(() => {
    // Redirect to main dashboard if onboarded
    if (
      !isLoading &&
      userData.applicationStatus &&
      userData.applicationStatus.toLowerCase() === "on_boarded"
    ) {
      router.replace("/dashboard-main");
    }
  }, [isLoading, userData.applicationStatus, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <UniversalLoader text="Loading Dashboard..." />
      </div>
    );
  }

  // Logout handler
  const logOut = async () => {
    try {
      const res = await fetchApi("/user-auth/logout", { method: "POST" });
      if (res) {
        Cookies.remove("token");
        Cookies.remove("userRole");
        router.replace("/login");
      }
    } catch (err) {
      console.log(err);
    }
  };

  // Only show the application in review dashboard if not onboarded
  return (
    <div className="min-h-screen bg-black text-white">
      <header className="bg-gray-900 border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center">
            <span className="text-yellow-400 text-2xl font-bold">
              QAENGINEER.IO
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-gray-300">{userData.email}</span>
            <button
              onClick={logOut}
              className="bg-gray-800 p-2 rounded-md hover:bg-gray-700 cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-gray-900 rounded-xl p-8 shadow-lg">
          <h1 className="text-3xl font-bold mb-6">Welcome, {userData.name}</h1>

          <div className="bg-gray-800 p-6 rounded-lg mb-8">
            <h2 className="text-xl font-semibold mb-4">Application Status</h2>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-yellow-400 rounded-full mr-2"></div>
              <span>{userData.applicationStatus}</span>
            </div>
            <p className="mt-4 text-gray-400">
              Our team is currently reviewing your application. We'll notify you
              via email once we have an update.
            </p>
          </div>

          <div className="bg-gray-800 p-6 rounded-lg">
            <h2 className="text-xl font-semibold mb-4">Next Steps</h2>
            <ol className="list-decimal list-inside space-y-3 text-gray-300">
              <li>Wait for application review (1-2 business days)</li>
              <li>Complete technical assessment (if invited)</li>
              <li>Participate in skills interview</li>
              <li>Receive onboarding information</li>
            </ol>
          </div>
        </div>
      </main>
    </div>
  );
}
