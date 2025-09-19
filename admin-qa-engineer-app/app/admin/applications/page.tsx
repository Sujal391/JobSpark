"use client";

import { useState, useEffect, useCallback } from "react";
import { Application, fetchAllUsers } from "../../lib/dataManager";
import {
  fetchFreelancers,
  fetchFreelancerById,
  Freelancer,
} from "../../lib/freelancerApi";
import {
  debugLog,
  buildQueryParams,
  getStatusLabel,
  getStatusColor,
} from "../../lib/utils";
import "react-datepicker/dist/react-datepicker.css";
import ScheduleInterviewModal from "./ScheduleInterviewModal";
import { useSearchParams } from "next/navigation";
import debounce from "lodash/debounce";
import Table, { TableColumn } from "../../components/Table";
import { SortingState } from "@tanstack/react-table";
import { PAGE_SIZE } from "../../../lib/constant";
import FreeLancerDetailModal from "./FreeLancerDetailModal";
import RejectApplicationModal from "./RejectApplicationModal";
import { apiFetch } from "../../../lib/fetch";

// Add types for interviewer options
interface InterviewerOption {
  value: string;
  label: string;
}

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [pagination, setPagination] = useState({
    total: 0,
    hasMany: false,
    currentCount: 0,
    page: 1,
    pageSize: PAGE_SIZE,
  });
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") || "all";
  const [filterStatus, setFilterStatus] = useState<string>(initialTab);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const [rejectionFeedback, setRejectionFeedback] = useState("");
  const [applicationToReject, setApplicationToReject] = useState<string | null>(
    null
  );
  const [showInterviewFeedbackModal, setShowInterviewFeedbackModal] =
    useState(false);
  const [selectedApplication, setSelectedApplication] =
    useState<Application | null>(null);
  const [selectedFreelancer, setSelectedFreelancer] =
    useState<Freelancer | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingDetails, setLoadingDetails] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [reloading, setReloading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [isRejectLoading, setIsRejectLoading] = useState(false);

  const debouncedSetSearchTerm = useCallback(
    debounce((value: string) => {
      setDebouncedSearchTerm(value);
      setPagination((prev) => ({
        ...prev,
        page: 1,
      }));
      setCurrentPage(1);
    }, 1000),
    []
  );

  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleFreelancer, setScheduleFreelancer] =
    useState<Application | null>(null);
  const [scheduleInterviewerOptions, setScheduleInterviewerOptions] = useState<
    InterviewerOption[]
  >([]);

  // Centralized data fetching function - always fetches fresh data from backend
  const fetchApplicationsFromBackend = useCallback(
    async (
      showLoading = true,
      page = 1,
      pageSize = 10,
      sortingArg: SortingState = sorting
    ) => {
      if (showLoading) setLoading(true);
      setError(null);
      try {
        debugLog("Fetching fresh applications data from backend...");
        const skip = (page - 1) * pageSize;
        let statusParam: string | undefined = undefined;
        if (filterStatus !== "all") {
          if (filterStatus === "approved_for_interview") {
            statusParam = "APPROVED";
          } else if (filterStatus === "interview_scheduled") {
            statusParam = "IN_INTERVIEW";
          } else {
            statusParam = filterStatus.toUpperCase();
          }
        }
        // Use include=interviewers for interview_scheduled tab
        const params = buildQueryParams({
          skip,
          take: pageSize,
          status: statusParam,
          search: debouncedSearchTerm,
          sorting: sortingArg,
          include:
            filterStatus === "interview_scheduled" ? "interviewers" : undefined,
        });
        const apiFreelancers = await apiFetch(
          `/admin/user-freelancer?${params.toString()}`,
          {
            method: "GET",
          }
        );
        const freelancerList = Array.isArray(apiFreelancers.list)
          ? apiFreelancers.list
          : [];
        const mappedApplications = freelancerList.map((freelancer: any) => {
          let interviewerName = "";
          if (filterStatus === "interview_scheduled") {
            if (
              Array.isArray(freelancer.freelancerInterviewerAssignment) &&
              freelancer.freelancerInterviewerAssignment.length > 0 &&
              freelancer.freelancerInterviewerAssignment[0].interviewer
            ) {
              const interviewer =
                freelancer.freelancerInterviewerAssignment[0].interviewer;
              interviewerName =
                interviewer.firstName && interviewer.lastName
                  ? `${interviewer.firstName} ${interviewer.lastName}`
                  : interviewer.email || "";
            }
          }
          return {
            id: freelancer.id,
            candidateName:
              freelancer.firstName +
              (freelancer.lastName ? " " + freelancer.lastName : ""),
            email: freelancer.email,
            specialization:
              Array.isArray(freelancer.userDetails?.specializations) &&
              freelancer.userDetails.specializations.length > 0
                ? typeof freelancer.userDetails.specializations[0] === "string"
                  ? freelancer.userDetails.specializations[0]
                  : freelancer.userDetails.specializations[0]?.name ||
                    "Test Automation"
                : freelancer.userDetails?.specialization || "Test Automation",
            specializations: Array.isArray(
              freelancer.userDetails?.specializations
            )
              ? freelancer.userDetails.specializations
              : [],
            seniority: freelancer.userDetails?.level || "Senior",
            experience: freelancer.userDetails?.experienceInYears
              ? `${freelancer.userDetails.experienceInYears} years`
              : "1-2 years",
            status: mapStatusFromApi(
              freelancer.freelancerStatus || freelancer.status
            ),
            userDetails: freelancer?.userDetails,
            rawStatus: freelancer.freelancerStatus || freelancer.status,
            appliedDate: new Date(freelancer.createdAt)
              .toISOString()
              .split("T")[0],
            skills: freelancer.userDetails?.technologies
              ? freelancer.userDetails.technologies.map(
                  (tech: any) => tech.name
                )
              : [],
            notes: "",
            interviewerName, // new field
          };
        });
        setApplications(mappedApplications);
        setPagination({
          total: apiFreelancers.total || freelancerList.length,
          hasMany: apiFreelancers.hasMany || false,
          currentCount:
            apiFreelancers.currentCount || mappedApplications.length,
          page,
          pageSize,
        });
        debugLog(
          `Successfully fetched ${mappedApplications.length} applications from backend`
        );
      } catch (err) {
        console.error("Error fetching applications:", err);
        setError("Failed to load applications. Please try again.");
      } finally {
        if (showLoading) setLoading(false);
      }
    },
    [filterStatus, debouncedSearchTerm, sorting]
  );

  // Helper function to map API status to application status
  const mapStatusFromApi = (apiStatus: string): Application["status"] => {
    switch (apiStatus) {
      case "Under Review":
      case "UNDER_REVIEW":
        return "under_review";
      case "Approved for Interview":
      case "APPROVED_FOR_INTERVIEW":
      case "APPROVED":
        return "approved_for_interview";
      case "Interview Scheduled":
      case "IN_INTERVIEW":
        return "interview_scheduled";
      case "Hired":
      case "ON_BOARDED":
        return "hired";
      case "Rejected":
      case "REJECTED":
        return "rejected";
      default:
        return "under_review";
    }
  };

  const formatSpecialization = (specialization: string): string => {
    return specialization
      .replace(/_/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase());
  };

  // When Approve is clicked
  const handleApproveForInterview = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiFetch(`/admin/user-freelancer/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          freelancerStatus: "APPROVED",
          rejectionType: "APPLICATION",
          reason: "",
          interviewId: "",
        }),
      });
      if (!response) {
        const errorText = await response.text();
        throw new Error(`Failed to update status: ${errorText}`);
      }
      await fetchApplicationsFromBackend(true);
    } catch (err) {
      setError("Failed to approve for interview. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // When Reject is clicked
  const handleReject = async (id: string, feedback: string) => {
    setIsRejectLoading(true);
    setError(null);
    try {
      const response = await apiFetch(`/admin/user-freelancer/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          freelancerStatus: "REJECTED",
          rejectionType: "APPLICATION",
          reason: feedback,
          interviewId: "",
        }),
      });
      if (!response) {
        const errorText = await response.text();
        throw new Error(`Failed to update status: ${errorText}`);
      }
      await fetchApplicationsFromBackend(true);
      setRejectionFeedback("");
      setApplicationToReject(null);
      setShowRejectionModal(false);
    } catch (err) {
      setError("Failed to reject application. Please try again.");
    } finally {
      setIsRejectLoading(false);
    }
  };

  // When changing tabs (filterStatus)
  const handleTabChange = (status: string) => {
    setFilterStatus(status);
    setCurrentPage(1); // Reset to first page when filter changes
    setLoading(true);
    setSorting([]);
  };

  const openRejectionModal = (id: string) => {
    setApplicationToReject(id);
    setRejectionFeedback("");
    setShowRejectionModal(true);
  };

  // Function to handle CV file downloads for demo files
  const handleCVDownload = (fileName: string) => {
    // Create a text file with placeholder content
    const content = `This is a placeholder CV file for ${fileName}.
    
In a real application, this would be an actual CV document that was uploaded by the candidate.

File name: ${fileName}
Created: ${new Date().toLocaleString()}
    `;

    // Create a Blob with the content
    const blob = new Blob([content], { type: "text/plain" });

    // Create a URL for the blob
    const url = URL.createObjectURL(blob);

    // Create a temporary link and trigger download
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName || "resume.txt";
    document.body.appendChild(a);
    a.click();

    // Clean up
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Function to handle CV file viewing based on file type
  const handleCVView = (fileName: string) => {
    // Check if file is an image based on extension
    const isImage = /\.(jpg|jpeg|png|gif|bmp|webp)$/i.test(fileName);

    if (isImage) {
      // Use actual placeholder images from an image service
      let demoImageUrl;

      if (
        fileName.toLowerCase().includes("screenshot") ||
        fileName.endsWith(".png")
      ) {
        // Use a placeholder image that will actually render
        demoImageUrl = "https://picsum.photos/800/1100?random=1";
      } else {
        // For other image types, use a different placeholder
        demoImageUrl = `https://picsum.photos/800/1000?random=${Date.now()}`;
      }

      // Show the image in a modal
      setCurrentImage(demoImageUrl);
      setShowImageModal(true);
    } else {
      // For non-image files, use the download handler
      handleCVDownload(fileName);
    }
  };

  const openInterviewFeedbackModal = (id: string) => {
    const application = applications.find((app) => app.id === id);
    if (application && application.interviewFeedback) {
      setSelectedApplication(application);
      setShowInterviewFeedbackModal(true);
    }
  };

  const handleViewDetails = async (application: Application) => {
    setSelectedApplication(application);
    setShowDetailsModal(true);
    setLoadingDetails(true);
    setDetailsError(null);
    setSelectedFreelancer(null);

    try {
      debugLog(`Fetching details for freelancer ID: ${application.id}`);
      const freelancerDetails = await fetchFreelancerById(application.id);

      if (freelancerDetails) {
        setSelectedFreelancer(freelancerDetails);
        debugLog("Successfully loaded freelancer details", freelancerDetails);
      } else {
        setDetailsError(
          "Could not load detailed information for this freelancer."
        );
        debugLog("No freelancer details returned");
      }
    } catch (err) {
      console.error("Error fetching freelancer details:", err);
      setDetailsError("Failed to load detailed information. Please try again.");
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleOpenScheduleInterview = async (application: Application) => {
    setScheduleFreelancer(application);
    setShowScheduleModal(true);
    // Fetch interviewers
    const users = await fetchAllUsers();
    const interviewerUsers = users.filter(
      (user) => user.role && user.role.toLowerCase() === "interviewer"
    );
    setScheduleInterviewerOptions(
      interviewerUsers.map((i) => ({
        value: i.id,
        label: `${i.firstName} ${i.lastName} (${i.email})`,
      }))
    );
  };

  // Refactored reload function to always fetch latest data from backend
  const reloadApplications = async () => {
    setReloading(true);
    setError(null);
    try {
      debugLog("Manual reload triggered, fetching fresh data...");
      await fetchApplicationsFromBackend(true, currentPage, PAGE_SIZE);
    } catch (err) {
      console.error("Error during manual reload:", err);
      setError("Failed to reload applications. Please try again.");
    } finally {
      setReloading(false);
    }
  };

  useEffect(() => {
    fetchApplicationsFromBackend(true, currentPage, PAGE_SIZE, sorting);
  }, [
    currentPage,
    filterStatus,
    debouncedSearchTerm,
    sorting,
    fetchApplicationsFromBackend,
  ]);

  useEffect(() => {
    return () => {
      debouncedSetSearchTerm.cancel();
    };
  }, [debouncedSetSearchTerm]);

  // Scroll to top when currentPage changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pagination.page]);

  // Table columns for TanStack Table integration
  const columns: TableColumn<any>[] = [
    {
      key: "email",
      label: "Candidate",
      sortable: true,
      render: (row) => (
        <div>
          <div className="font-medium">{row.candidateName}</div>
          <div className="text-sm text-gray-400">{row.email}</div>
        </div>
      ),
    },
    {
      key: "specialization",
      label: "Specialization",
      render: (row) => formatSpecialization(row.specialization),
    },
    {
      key: "experience",
      label: "Experience",
    },
    {
      key: "appliedDate",
      label: "Applied Date",
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <span
          className={`px-2 py-1 rounded-full text-xs ${getStatusColor(
            row.userDetails?.freelancerStatus
          )}`}
          title={
            row.userDetails?.freelancerStatus === "REJECTED" &&
            row.rejectionType
              ? `Rejection Type: ${row.rejectionType}`
              : ""
          }
        >
          {getStatusLabel(
            row.userDetails?.freelancerStatus as Application["status"],
            row.rejectionType
          )}
        </span>
      ),
    },
    // Insert Interviewer column only for Interview tab
    ...(filterStatus === "interview_scheduled"
      ? [
          {
            key: "interviewerName",
            label: "Interviewer",
            render: (row: Application) => row.interviewerName || "-",
          },
        ]
      : []),
    {
      key: "notes", // Use a dummy key for actions column, as TableColumn requires keyof Application
      label: "Actions",
      render: (row) => (
        <div className="flex space-x-2">
          <button
            onClick={() => handleViewDetails(row)}
            className="text-blue-400 hover:text-blue-300 cursor-pointer"
          >
            View
          </button>
          {row.userDetails?.freelancerStatus === "UNDER_REVIEW" && (
            <button
              onClick={() => handleApproveForInterview(row.id)}
              className="text-green-400 hover:text-green-300 cursor-pointer"
            >
              Approve
            </button>
          )}
          {row.userDetails?.freelancerStatus === "UNDER_REVIEW" && (
            <button
              onClick={() => openRejectionModal(row.id)}
              className="text-red-400 hover:text-red-300 cursor-pointer"
            >
              Reject
            </button>
          )}
          {row.userDetails?.freelancerStatus === "APPROVED" && (
            <button
              onClick={() => handleOpenScheduleInterview(row)}
              className="text-yellow-400 hover:text-yellow-300 cursor-pointer"
            >
              Interview
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="p-6 bg-gray-900 min-h-screen">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2 text-white">
          Applications Management
        </h1>
        <p className="text-gray-400">
          Manage freelancer applications and approvals
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-900/30 border border-red-700 rounded text-red-400">
          {error}
        </div>
      )}

      <div className="mb-6 relative">
        <input
          type="text"
          placeholder="Search by name, email, specialization or minimum years of experience..."
          className="w-full p-3 bg-gray-800 border border-gray-700 rounded text-white pr-10"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            debouncedSetSearchTerm(e.target.value);
          }}
        />
        <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
          <svg
            className="w-5 h-5 text-gray-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>

      <div className="flex mb-6 space-x-2 overflow-x-auto pb-2">
        <button
          className={`px-4 py-2 rounded ${
            filterStatus === "all"
              ? "bg-blue-600 text-white"
              : "bg-gray-800 text-gray-300 cursor-pointer"
          }`}
          onClick={() => handleTabChange("all")}
        >
          All Status
        </button>
        <button
          className={`px-4 py-2 rounded ${
            filterStatus === "under_review"
              ? "bg-blue-600 text-white"
              : "bg-gray-800 text-gray-300 cursor-pointer"
          }`}
          onClick={() => handleTabChange("under_review")}
        >
          Under Review
        </button>
        <button
          className={`px-4 py-2 rounded cursor-pointer ${
            filterStatus === "approved_for_interview"
              ? "bg-blue-600 text-white"
              : "bg-gray-800 text-gray-300 cursor-pointer"
          }`}
          onClick={() => handleTabChange("approved_for_interview")}
        >
          Approved for Interview
        </button>
        <button
          className={`px-4 py-2 rounded cursor-pointer ${
            filterStatus === "interview_scheduled"
              ? "bg-blue-600 text-white"
              : "bg-gray-800 text-gray-300 cursor-pointer"
          }`}
          onClick={() => handleTabChange("interview_scheduled")}
        >
          In Interview
        </button>
        <button
          className={`px-4 py-2 rounded cursor-pointer ${
            filterStatus === "rejected"
              ? "bg-blue-600 text-white"
              : "bg-gray-800 text-gray-300 cursor-pointer"
          }`}
          onClick={() => handleTabChange("rejected")}
        >
          Rejected
        </button>
        {/* Reload Button */}
        <button
          className="ml-4 px-4 py-2 rounded bg-gray-700 text-white hover:bg-gray-600 flex items-center cursor-pointer active:scale-95 active:bg-gray-800 transition-transform"
          onClick={reloadApplications}
          disabled={reloading}
        >
          {reloading ? (
            <span className="flex items-center">
              <img
                src="/reload.svg"
                alt="Reload"
                className="h-5 w-5 mr-2 animate-spin"
                style={{ animationDuration: "1s" }}
              />
              Reloading
            </span>
          ) : (
            <span className="flex items-center">
              <img src="/reload.svg" alt="Reload" className="h-5 w-5 mr-2" />
              Reload
            </span>
          )}
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          <span className="ml-3 text-white">Loading applications...</span>
        </div>
      ) : (
        <Table
          data={applications}
          columns={columns}
          pagination={{
            page: pagination.page,
            pageSize: pagination.pageSize,
            total: pagination.total,
            onPageChange: (page) => {
              setPagination((prev) => ({ ...prev, page }));
              setCurrentPage(page);
            },
          }}
          sorting={sorting}
          onSortingChange={(updater) => {
            setSorting((prev) => {
              const next =
                typeof updater === "function" ? updater(prev) : updater;
              setCurrentPage(1);
              setPagination((prev) => ({ ...prev, page: 1 }));
              return next;
            });
          }}
        />
      )}

      {/* Details Modal */}
      {showDetailsModal && selectedApplication && (
        <FreeLancerDetailModal
          {...{
            selectedApplication,
            setShowDetailsModal,
            loadingDetails,
            detailsError,
            selectedFreelancer,
            handleCVView,
          }}
        />
      )}

      {/* Rejection Modal */}
      {showRejectionModal && (
        <RejectApplicationModal
          {...{
            isRejectLoading,
            applicationToReject,
            handleReject,
            setShowRejectionModal,
            rejectionFeedback,
            setRejectionFeedback,
          }}
        />
      )}

      {/* Interview Feedback Modal */}
      {showInterviewFeedbackModal && selectedApplication && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg max-w-2xl w-full p-6">
            <h3 className="text-xl font-semibold text-white mb-4">
              Interview Feedback
            </h3>
            <div className="bg-gray-700/30 p-4 rounded-lg mb-4">
              <h4 className="text-lg font-medium text-white mb-2">
                Feedback Details
              </h4>
              <p className="text-gray-300">
                {selectedApplication.interviewFeedback}
              </p>
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setShowInterviewFeedbackModal(false)}
                className="px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Modal */}
      {showImageModal && currentImage && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4">
          <div className="relative max-w-4xl max-h-[90vh]">
            <button
              onClick={() => setShowImageModal(false)}
              className="absolute top-4 right-4 text-white hover:text-gray-300 z-10"
            >
              <svg
                className="w-8 h-8"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                ></path>
              </svg>
            </button>
            <img
              src={currentImage}
              alt="CV Document"
              className="max-w-full max-h-full object-contain"
            />
          </div>
        </div>
      )}

      {/* Schedule Interview Modal */}
      {showScheduleModal && scheduleFreelancer && (
        <ScheduleInterviewModal
          isOpen={showScheduleModal}
          onClose={() => {
            setShowScheduleModal(false);
            setScheduleFreelancer(null);
          }}
          interviewerOptions={scheduleInterviewerOptions}
          freelancer={scheduleFreelancer}
          onSuccess={() => {
            // Refresh data after successful scheduling
            fetchApplicationsFromBackend(true);
          }}
        />
      )}
    </div>
  );
}
