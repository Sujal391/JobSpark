"use client";

import { ReactNode, useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { fetchUserProfile, UserProfile } from "../lib/dataManager";
import Cookies from "js-cookie";
import { Toaster } from "../../src/components/ui/sonner";

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [userData, setUserData] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  // Load user data from API and localStorage on component mount
  useEffect(() => {
    async function loadUserData() {
      setLoading(true);
      // Check if user is authenticated
      const authToken = Cookies.get("authToken");
      if (!authToken) {
        router.push("/");
        return;
      }

      // First, load from localStorage to show something immediately
      const storedUserData = localStorage.getItem("userData");
      if (storedUserData) {
        try {
          const parsedUserData = JSON.parse(storedUserData);
          setUserData(parsedUserData);
        } catch (error) {
          console.error("Failed to parse user data:", error);
        }
      }

      // Then, fetch the latest data from the API
      try {
        const profileData = await fetchUserProfile();
        if (profileData) {
          setUserData(profileData);
        } else if (!storedUserData) {
          // If we couldn't get data from API and don't have stored data, redirect to login
          router.push("/");
          return;
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
      } finally {
        setLoading(false);
      }
    }

    loadUserData();
  }, [router]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowProfileDropdown(false);
      }
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target as Node)
      ) {
        setShowMobileMenu(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Close mobile menu when route changes
  useEffect(() => {
    setShowMobileMenu(false);
  }, [pathname]);

  const handleSignOut = async () => {
    setIsLoggingOut(true);

    try {
      const authToken = Cookies.get("authToken");

      if (authToken) {
        // Call the logout API
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/admin/auth/logout`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${authToken}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          console.error("Logout API call failed:", response.statusText);
        }
      }
    } catch (error) {
      console.error("Error during logout:", error);
    } finally {
      // Clear local storage regardless of API success
      Cookies.remove("authToken");
      localStorage.removeItem("userData");
      // Also clear remember me data
      localStorage.removeItem("rememberedUser");
      localStorage.removeItem("rememberedToken");
      localStorage.removeItem("rememberedExpiry");

      router.push("/");
    }
  };

  const getNavLinkClass = (path: string) => {
    const isActive = pathname === path;
    return `text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium ${
      isActive ? "border-b-2 border-yellow-400 text-white" : ""
    }`;
  };

  const getMobileNavLinkClass = (path: string) => {
    const isActive = pathname === path;
    return `block px-3 py-3 text-base font-medium rounded-md ${
      isActive
        ? "bg-gray-700 text-white"
        : "text-gray-300 hover:bg-gray-700 hover:text-white"
    }`;
  };

  if ((loading && !userData) || isLoggingOut) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-t-2 border-b-2 border-yellow-400"></div>
          {isLoggingOut && <p className="text-white mt-4">Logging out...</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <nav className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8">
          <div className="relative flex items-center justify-between h-14 sm:h-16">
            {/* Mobile menu button */}
            <div className="absolute inset-y-0 left-0 flex items-center md:hidden pl-2">
              <button
                type="button"
                className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                aria-expanded="false"
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                aria-label="Open main menu"
              >
                <span className="sr-only">Open main menu</span>
                {/* Icon when menu is closed */}
                <svg
                  className={`${showMobileMenu ? "hidden" : "block"} h-6 w-6`}
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
                {/* Icon when menu is open */}
                <svg
                  className={`${showMobileMenu ? "block" : "hidden"} h-6 w-6`}
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Logo */}
            <div className="flex-1 flex items-center justify-center md:justify-start">
              <Link
                href="/admin"
                className="text-yellow-400 text-lg sm:text-xl font-bold flex-shrink-0"
              >
                QAENGINEER.IO Admin
              </Link>
              <div className="hidden md:block ml-10">
                <div className="flex items-baseline space-x-2 lg:space-x-4">
                  <Link href="/admin" className={getNavLinkClass("/admin")}>
                    Dashboard
                  </Link>
                  <Link
                    href="/admin/applications"
                    className={getNavLinkClass("/admin/applications")}
                  >
                    Applications
                  </Link>
                  <Link
                    href="/admin/qaeng"
                    className={getNavLinkClass("/admin/qaeng")}
                  >
                    QAENGINEER.IO
                  </Link>
                </div>
              </div>
            </div>

            {/* Profile section */}
            <div className="absolute inset-y-0 right-0 flex items-center pr-2 sm:static sm:inset-auto sm:pr-0">
              <div className="relative cursor-pointer" ref={dropdownRef}>
                <div>
                  <button
                    type="button"
                    className="flex items-center p-1 sm:px-3 sm:py-2 text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-white border border-gray-600 hover:border-yellow-400 transition-colors duration-200 cursor-pointer"
                    onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                    aria-expanded={showProfileDropdown ? "true" : "false"}
                  >
                    <span className="sr-only">Open user menu</span>
                    <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-gray-700 flex items-center justify-center text-white overflow-hidden border-2 border-transparent">
                      {userData?.image &&
                      userData.image.key &&
                      userData.image.key !== "string" ? (
                        <img
                          className="h-full w-full rounded-full"
                          src={`${process.env.NEXT_PUBLIC_API_URL}/images/${userData.image.key}`}
                          alt="Profile"
                        />
                      ) : (
                        <img
                          className="h-full w-full rounded-full"
                          src="/default-profile.png"
                          alt="Profile"
                        />
                      )}
                    </div>
                    <span className="ml-2 text-gray-300 text-xs sm:text-sm hidden sm:block">
                      {userData
                        ? `${userData.firstName} ${userData.lastName}`
                        : "Admin"}
                    </span>
                  </button>
                </div>

                {showProfileDropdown && (
                  <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-gray-700 ring-1 ring-black ring-opacity-5 focus:outline-none z-10">
                    <div className="px-4 py-3">
                      <p className="text-xs sm:text-sm text-white">
                        Logged in as
                      </p>
                      <p className="text-xs sm:text-sm font-medium text-white truncate">
                        {userData?.email || "admin@example.com"}
                      </p>
                      {userData?.role && (
                        <p className="text-xs text-gray-300 mt-1">
                          Role: {userData.role}
                        </p>
                      )}
                    </div>
                    <hr className="border-gray-600" />
                    <Link
                      href="/admin/profile"
                      className="block px-4 py-2 text-xs sm:text-sm text-gray-300 hover:bg-gray-600 hover:text-white"
                      onClick={() => setShowProfileDropdown(false)}
                    >
                      Your Profile
                    </Link>
                    <Link
                      href="/admin/settings"
                      className="block px-4 py-2 text-xs sm:text-sm text-gray-300 hover:bg-gray-600 hover:text-white"
                      onClick={() => setShowProfileDropdown(false)}
                    >
                      Settings
                    </Link>
                    <hr className="border-gray-600" />
                    <button
                      onClick={handleSignOut}
                      className="w-full text-left block px-4 py-2 text-xs sm:text-sm text-gray-300 hover:bg-gray-600 hover:text-white cursor-pointer"
                      disabled={isLoggingOut}
                    >
                      {isLoggingOut ? "Logging out..." : "Logout"}
                    </button>
                  </div>
                )}
              </div>

              {/* Standalone Sign Out button */}
              {/* <button
                onClick={handleSignOut}
                className="hidden sm:block text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium ml-2 cursor-pointer"
                aria-label="Sign out"
                disabled={isLoggingOut}
              >
                {isLoggingOut ? (
                  <div className="flex items-center">
                    <div className="animate-spin h-4 w-4 mr-2 border-t-2 border-b-2 border-white rounded-full"></div>
                    <span>Logging out...</span>
                  </div>
                ) : (
                  "Logout"
                )}
              </button> */}
            </div>
          </div>
        </div>

        {/* Mobile menu, show/hide based on menu state */}
        <div
          className={`${showMobileMenu ? "block" : "hidden"} md:hidden`}
          ref={mobileMenuRef}
        >
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <Link href="/admin" className={getMobileNavLinkClass("/admin")}>
              Dashboard
            </Link>
            <Link
              href="/admin/applications"
              className={getMobileNavLinkClass("/admin/applications")}
            >
              Applications
            </Link>
            <Link
              href="/admin/qaeng"
              className={getMobileNavLinkClass("/admin/qaeng")}
            >
              QAENGINEER.IO
            </Link>
            <button
              onClick={handleSignOut}
              className="block w-full text-left px-3 py-3 text-base font-medium rounded-md text-gray-300 hover:bg-gray-700 hover:text-white cursor-pointer"
              disabled={isLoggingOut}
            >
              {isLoggingOut ? (
                <div className="flex items-center">
                  <div className="animate-spin h-4 w-4 mr-2 border-t-2 border-b-2 border-white rounded-full"></div>
                  <span>Logging out...</span>
                </div>
              ) : (
                "Sign Out"
              )}
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-4 sm:py-6 px-4 sm:px-6 lg:px-8">
        {children}
      </main>
      <Toaster position="top-center" />
    </div>
  );
}
