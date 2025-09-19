"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { apiFetch } from "../../lib/fetch";

interface DashboardCard {
  title: string;
  value: number;
  change: number;
  href: string;
}

interface Application {
  id: string;
  candidateName: string;
  email: string;
  position: string;
  specialization: string;
  seniority: string;
  experience: string;
  status: "under_review" | "approved_for_interview" | "rejected";
  appliedDate: string;
  skills?: string[];
  resumeUrl?: string;
  notes?: string;
}

interface DashboardStats {
  totalApplications: number;
  APPROVED: number;
  UNDER_REVIEW: number;
  REJECTED: number;
  IN_INTERVIEW: number;
  ON_BOARDED: number;
}

export default function AdminDashboard() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(
    null
  );

  const getDashboardStats = async () => {
    try {
      setLoading(true);
      const res = await apiFetch("/admin/user-freelancer/dashboard-stats", {
        method: "GET",
      });
      setDashboardStats(res);
    } catch (error: any) {
      setError("Failed to fetch dashboard data");
      console.log(error, "err");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getDashboardStats();
  }, []);

  const dashboardCards: DashboardCard[] = [
    {
      title: "Total Applications",
      value: dashboardStats?.totalApplications || 0,
      change: 0,
      href: "/admin/applications",
    },
    {
      title: "Approved for Interview",
      value: dashboardStats?.APPROVED || 0,
      change: 0,
      href: "/admin/applications?tab=approved_for_interview",
    },
    {
      title: "Under Review",
      value: dashboardStats?.UNDER_REVIEW || 0,
      change: 0,
      href: "/admin/applications?tab=under_review",
    },
    {
      title: "Rejected",
      value: dashboardStats?.REJECTED || 0,
      change: 0,
      href: "/admin/applications?tab=rejected",
    },
    {
      title: "Interview in Progress",
      value: dashboardStats?.IN_INTERVIEW || 0,
      change: 0,
      href: "/admin/applications?tab=interview_scheduled",
    },
    {
      title: "Hired QAENGINEER.IO",
      value: dashboardStats?.ON_BOARDED || 0,
      change: 0,
      href: "/admin/qaeng",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Dashboard Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-white">Admin Dashboard</h1>
        <div className="flex gap-4">{/* Buttons removed as requested */}</div>
      </div>

      {/* Loading/Error States */}
      {loading && (
        <div className="text-center py-6">
          <p className="text-gray-400">Loading dashboard data...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-900/30 border border-red-700 p-3 rounded-lg">
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {/* Stats Cards */}
      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {dashboardCards.map((card) => (
            <Link
              key={card.title}
              href={card.href}
              className="bg-gray-800 p-6 rounded-lg hover:bg-gray-700 transition-colors"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-gray-400">
                    {card.title}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-white">
                    {card.value}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
