"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { apiFetch } from "../../lib/fetch";
import { buildQueryParams } from "../lib/utils";
import { PAGE_SIZE } from "../../lib/constant";
import Table, { TableColumn } from "../components/Table";
import { useSelector } from "react-redux";
import type { RootState } from "../../src/redux/store";

interface UpcomingInterview {
  id: string;
  candidateName: string;
  position: string;
  scheduled: string;
  duration: string;
  status: "scheduled" | "completed" | "canceled";
}

export default function InterviewerDashboard() {
  const userData = useSelector<RootState, any | undefined>(
    (state) => state.user.data
  );
  const userId = userData?.user?.id;
  const role = userData?.role;
  const [upcomingInterviews, setUpcomingInterviews] = useState<
    UpcomingInterview[]
  >([]);

  const [isLoading, setIsLoading] = useState(false);
  const [pagination, setPagination] = useState({
    total: 0,
    hasMany: false,
    page: 1,
    pageSize: PAGE_SIZE,
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  const getStatusLabel = (status: string) => {
    // switch (status) {
      // ca
  };

  const columns: TableColumn<any>[] = [
    {
      key: "interViewer",
      label: "InterViewer",
      sortable: true,
      render: (row) => (
        <div>
          <div className="font-medium">{`${row?.interviewer?.firstName} ${row?.interviewer?.lastName}`}</div>
        </div>
      ),
    },
    {
      key: "freelancer",
      label: "Freelancer",
      render: (row) => (
        <div className="font-medium">{`${row?.userProfile?.firstName} ${row?.userProfile?.lastName}`}</div>
      ),
    },
    {
      key: "calenderLink",
      label: "Calender Link",
      render: (row) => (
        <div>
          <Link
            href={row?.calendarLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            {row?.calendarLink}
          </Link>
        </div>
      ),
    },
    {
      key: "appliedDate",
      label: "Applied Date",
      render: (row) => <div>{formatDate(row.assignedAt)}</div>,
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <span
        // className={`px-2 py-1 rounded-full text-xs ${getStatusColor(
        //   row.userDetails?.freelancerStatus
        // )}`}
        >
          {row?.status}
        </span>
      ),
    },
    {
      key: "notes", // Use a dummy key for actions column, as TableColumn requires keyof Application
      label: "Actions",
      render: (row) => (
        <div className="flex space-x-2">
          <button
            // onClick={() => handleViewDetails(row)}
            className="text-blue-400 hover:text-blue-300 cursor-pointer"
          >
            View
          </button>
          {row.userDetails?.freelancerStatus === "UNDER_REVIEW" && (
            <button
              // onClick={() => handleApproveForInterview(row.id)}
              className="text-green-400 hover:text-green-300 cursor-pointer"
            >
              Approve
            </button>
          )}
          {row.userDetails?.freelancerStatus === "UNDER_REVIEW" && (
            <button
              // onClick={() => openRejectionModal(row.id)}
              className="text-red-400 hover:text-red-300 cursor-pointer"
            >
              Reject
            </button>
          )}
          {row.userDetails?.freelancerStatus === "APPROVED" && (
            <button
              // onClick={() => handleOpenScheduleInterview(row)}
              className="text-yellow-400 hover:text-yellow-300 cursor-pointer"
            >
              Interview
            </button>
          )}
        </div>
      ),
    },
  ];

  const handleGetScheduledInterviews = async () => {
    setIsLoading(true);
    const skip = (pagination.page - 1) * pagination.pageSize;
    try {
      let defaultQueryParams: any = {
        skip: skip,
        take: pagination.pageSize,
        include: ["interviewer", "userProfile"],
        orderBy: "assignedAt|desc",
      };
      if (role === "INTERVIEWER") {
        defaultQueryParams.interviewerId = userId;
      }
      const params = buildQueryParams({
        ...defaultQueryParams,
      });
      const res = await apiFetch(
        `/admin/freelancer-interviewer-assignment?${params.toString()}`
      );
      if (res) {
        setUpcomingInterviews(res?.list);
        setPagination({
          ...pagination,
          total: res?.total,
          hasMany: res?.hasMany || false,
        });
      }
      console.log(res, "Res");
    } catch (err) {
      console.log(err, "err");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (userData) {
      handleGetScheduledInterviews();
    }
  }, [pagination.page, userData]);

  return (
    <div className="min-h-screen bg-gray-900">
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-semibold text-white">
              Interviewer Dashboard
            </h1>
            <div>
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
                View Calendar
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-gray-800 p-6 rounded-lg">
              <div className="flex justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">
                    Scheduled Interviews
                  </p>
                  <p className="mt-2 text-3xl font-bold text-white">3</p>
                </div>
                <div className="bg-blue-900/30 p-3 rounded-full">
                  <svg
                    className="w-6 h-6 text-blue-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-gray-800 p-6 rounded-lg">
              <div className="flex justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">Completed</p>
                  <p className="mt-2 text-3xl font-bold text-white">1</p>
                </div>
                <div className="bg-green-900/30 p-3 rounded-full">
                  <svg
                    className="w-6 h-6 text-green-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-gray-800 p-6 rounded-lg">
              <div className="flex justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">
                    Pending Feedback
                  </p>
                  <p className="mt-2 text-3xl font-bold text-white">1</p>
                </div>
                <div className="bg-yellow-900/30 p-3 rounded-full">
                  <svg
                    className="w-6 h-6 text-yellow-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-gray-800 p-6 rounded-lg">
              <div className="flex justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">
                    Upcoming (Today)
                  </p>
                  <p className="mt-2 text-3xl font-bold text-white">0</p>
                </div>
                <div className="bg-purple-900/30 p-3 rounded-full">
                  <svg
                    className="w-6 h-6 text-purple-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Upcoming Interviews Section */}
          <div className="bg-gray-800 rounded-lg overflow-hidden mb-8">
            <div className="bg-gray-700/50 px-6 py-4 border-b border-gray-700">
              <h2 className="text-lg font-medium text-white">
                Upcoming Interviews
              </h2>
            </div>
            {/* <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-700">
                <thead className="bg-gray-700/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Candidate
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Position
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Scheduled
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Duration
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-gray-800 divide-y divide-gray-700">
                  {upcomingInterviews.map((interview) => (
                    <tr key={interview.id} className="hover:bg-gray-700/50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                        {interview.candidateName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        {interview.position}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        {formatDate(interview.scheduled)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        {interview.duration}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            interview.status === "scheduled"
                              ? "bg-blue-900/30 text-blue-400"
                              : interview.status === "completed"
                              ? "bg-green-900/30 text-green-400"
                              : "bg-red-900/30 text-red-400"
                          }`}
                        >
                          {interview.status.charAt(0).toUpperCase() +
                            interview.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        {interview.status === "scheduled" ? (
                          <div className="space-x-2">
                            <a
                              href="#"
                              className="text-blue-400 hover:text-blue-300"
                            >
                              Join
                            </a>
                            <a
                              href="#"
                              className="text-gray-400 hover:text-gray-300"
                            >
                              Details
                            </a>
                          </div>
                        ) : interview.status === "completed" ? (
                          <div className="space-x-2">
                            <a
                              href="#"
                              className="text-green-400 hover:text-green-300"
                            >
                              Submit Feedback
                            </a>
                            <a
                              href="#"
                              className="text-gray-400 hover:text-gray-300"
                            >
                              Details
                            </a>
                          </div>
                        ) : (
                          <a
                            href="#"
                            className="text-gray-400 hover:text-gray-300"
                          >
                            Details
                          </a>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div> */}
            <div></div>
            <div className="pb-3">
              <Table
                data={upcomingInterviews}
                columns={columns}
                pagination={{
                  page: pagination.page,
                  pageSize: pagination.pageSize,
                  total: pagination.total,
                  onPageChange: (page) => {
                    setPagination((prev) => ({ ...prev, page }));
                  },
                }}
                loading={isLoading}
                loadingContent={
                  <div className="flex justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 sm:h-6 sm:w-6 border-b-2 border-purple-500"></div>
                  </div>
                }
                // sorting={sorting}
                // onSortingChange={(updater) => {
                //   setSorting((prev) => {
                //     const next =
                //       typeof updater === "function" ? updater(prev) : updater;
                //     setCurrentPage(1);
                //     setPagination((prev) => ({ ...prev, page: 1 }));
                //     return next;
                //   });
                // }}
              />
            </div>
          </div>

          {/* Quick Actions Section */}
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-lg font-medium text-white mb-4">
              Quick Actions
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <button className="bg-gray-700 hover:bg-gray-600 p-4 rounded-lg flex items-center text-left">
                <div className="bg-blue-900/30 p-3 rounded-full mr-4">
                  <svg
                    className="w-6 h-6 text-blue-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="text-white font-medium">Join Interview</h3>
                  <p className="text-gray-400 text-sm">
                    Connect to your next scheduled interview
                  </p>
                </div>
              </button>

              <button className="bg-gray-700 hover:bg-gray-600 p-4 rounded-lg flex items-center text-left">
                <div className="bg-green-900/30 p-3 rounded-full mr-4">
                  <svg
                    className="w-6 h-6 text-green-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="text-white font-medium">Submit Feedback</h3>
                  <p className="text-gray-400 text-sm">
                    Complete feedback forms for past interviews
                  </p>
                </div>
              </button>

              <button className="bg-gray-700 hover:bg-gray-600 p-4 rounded-lg flex items-center text-left">
                <div className="bg-purple-900/30 p-3 rounded-full mr-4">
                  <svg
                    className="w-6 h-6 text-purple-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="text-white font-medium">
                    Update Availability
                  </h3>
                  <p className="text-gray-400 text-sm">
                    Set your interview availability slots
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
