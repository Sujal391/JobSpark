"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "../../lib/fetch";
import Cookies from "js-cookie";

interface InterviewerLayoutProps {
  children: React.ReactNode;
}

export default function InterviewerLayout({
  children,
}: InterviewerLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();

  const getNavLinkClass = (path: string) => {
    const isActive = pathname === path;
    return `text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium ${
      isActive ? "border-b-2 border-yellow-400 text-white" : ""
    }`;
  };

  const logout = async () => {
    try {
      const res = await apiFetch("/admin/auth/logout", {
        method: "POST",
      });
      if (res) {
        Cookies.remove("authToken");
        localStorage.removeItem("authToken");
        Cookies.remove("role");
        router.refresh();
      }
    } catch (error) {
      console.log(error, "error");
    }
  };

  return (
    <div className="min-h-screen bg-gray-900">
      <nav className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Link
                href="/interviewer"
                className="text-yellow-400 text-xl font-bold"
              >
                QAENGINEER.IO Interviewer
              </Link>
              <div className="hidden md:block ml-10">
                <div className="flex items-baseline space-x-4">
                  <Link
                    href="/interviewer"
                    className={getNavLinkClass("/interviewer")}
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/interviewer/candidates"
                    className={getNavLinkClass("/interviewer/candidates")}
                  >
                    Candidates
                  </Link>
                  <Link
                    href="/interviewer/schedule"
                    className={getNavLinkClass("/interviewer/schedule")}
                  >
                    Schedule
                  </Link>
                </div>
              </div>
            </div>
            <div className="flex items-center">
              <button
                className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium cursor-pointer"
                onClick={logout}
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}
