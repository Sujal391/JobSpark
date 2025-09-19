"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Pagination from "../../components/Pagination";
import { apiFetch } from "../../../lib/fetch";
import { getStatusLabel, getStatusColor, formatSpecialization } from "../../lib/utils";

// Define Candidate type locally since we removed import
interface Candidate {
  id: string;
  candidateName: string;
  email: string;
  position: string;
  specialization: string;
  seniority: string;
  experience: string;
  status: string;
  skills: string[];
  feedback?: any;
  interviewSchedule?: any;
}

export default function QAENGPage() {
  const [hiredCandidates, setHiredCandidates] = useState<Candidate[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [reloading, setReloading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const hasFetchedRef = useRef(false);

  const fetchHiredCandidates = async () => {
    setLoading(true);
    setError(null);
    try {
      
      // Use apiFetch with status parameter to get only ON_BOARDED freelancers
      const apiFreelancers = await apiFetch("/admin/user-freelancer?status=ON_BOARDED", {
        method: "GET",
      });
      
      const freelancerList = Array.isArray(apiFreelancers.list)
        ? apiFreelancers.list
        : Array.isArray(apiFreelancers) 
        ? apiFreelancers 
        : [];
      
      // Map the freelancers to our candidate format
      const hired = freelancerList
        .map((freelancer: any) => ({
          id: freelancer.id,
          candidateName: `${freelancer.firstName} ${
            freelancer.lastName || ""
          }`.trim(),
          email: freelancer.email,
          position: freelancer.userDetails?.position || "",
          specialization:
            Array.isArray(freelancer.userDetails?.specializations) &&
            freelancer.userDetails.specializations.length > 0
              ? freelancer.userDetails.specializations[0]?.name || "Test Automation"
              : "Test Automation",
          seniority: freelancer.userDetails?.specializations?.[0]?.level || "Senior",
          experience: freelancer.userDetails?.experienceInYears
            ? `${freelancer.userDetails.experienceInYears} years`
            : "1-2 years",
          status: freelancer.userDetails?.freelancerStatus,
          skills: freelancer.userDetails?.technologies
            ? freelancer.userDetails.technologies.map((tech: any) => tech.name)
            : [],
          feedback: freelancer.userDetails?.interviewFeedback || undefined,
        }));
      setHiredCandidates(hired);
    } catch (err) {
      console.error("Fetch error:", err);
      setError(`Failed to load candidates: ${err instanceof Error ? err.message : 'Unknown error'}`);
      setHiredCandidates([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;
    fetchHiredCandidates();
  }, []);

  const reloadCandidates = () => {
    setReloading(true);
    fetchHiredCandidates().finally(() => {
      setReloading(false);
    });
  };

  // Enhanced search filter logic for all columns
  const filteredCandidates = hiredCandidates.filter((candidate) => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return true;

    // Candidate name or email
    const matchesCandidate =
      candidate.candidateName?.toLowerCase().includes(term) ||
      candidate.email?.toLowerCase().includes(term);

    // Position
    const matchesPosition = candidate.position?.toLowerCase().includes(term);

    // Status
    const statusLabel = getStatusLabel(candidate.status).toLowerCase();
    const matchesStatus = statusLabel.includes(term);

    // Experience (exact match if number, otherwise partial match)
    const searchNumber = parseInt(term);
    const isNumberSearch =
      !isNaN(searchNumber) && term === searchNumber.toString();
    const matchesExperience = isNumberSearch
      ? parseInt(candidate.experience) === searchNumber
      : candidate.experience?.toLowerCase().includes(term);

    // Interviewer Rating (exact match if number 1-5)
    const rating =
      candidate.feedback?.technicalSkills ||
      candidate.feedback?.communicationSkills ||
      candidate.feedback?.problemSolving ||
      candidate.feedback?.cultureFit;
    const matchesRating = isNumberSearch && rating === searchNumber;

    // Recommendation
    const matchesRecommendation = candidate.feedback?.recommendation
      ?.toLowerCase()
      .includes(term);

    // Actions
    const matchesActions = term === "view" || term === "feedback";

    return (
      matchesCandidate ||
      matchesPosition ||
      matchesStatus ||
      matchesExperience ||
      matchesRating ||
      matchesRecommendation ||
      matchesActions
    );
  });

  const paginatedCandidates = filteredCandidates.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );



  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(
    null
  );

  const openFeedbackModal = (candidate: Candidate) => {
    if (candidate.feedback) {
      setSelectedCandidate(candidate);
      setShowFeedbackModal(true);
    }
  };

  const openDetailsModal = (candidate: Candidate) => {
    setSelectedCandidate(candidate);
    setShowDetailsModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-white">
            QAENGINEER.IO - Hired Candidates
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            View all hired QA engineers and their feedback
          </p>
        </div>
        <div className="flex space-x-2">
          <Link
            href="/admin"
            className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>

      {/* Search and Reload */}
      <div className="flex items-center gap-2">
        <input
          type="text"
          placeholder="Search by name, email, specialization..."
          className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer flex items-center"
          onClick={reloadCandidates}
          disabled={reloading}
        >
          <img
            src="/reload.svg"
            alt="Reload"
            className={`h-5 w-5 mr-2${reloading ? " animate-spin" : ""}`}
            style={reloading ? { animationDuration: "1s" } : {}}
          />
          {reloading ? "Reloading..." : "Reload"}
        </button>
      </div>

      {/* Candidates Table */}
      <div className="bg-gray-800 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center p-12">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
              <span className="ml-3 text-white">Loading candidates...</span>
            </div>
          ) : error ? (
            <div className="p-6 text-center text-red-400">{error}</div>
          ) : (
            <table className="min-w-full divide-y divide-gray-700">
              <thead className="bg-gray-700">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"
                  >
                    Candidate
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"
                  >
                    Position
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"
                  >
                    Status
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"
                  >
                    Experience
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"
                  >
                    Interviewer Rating
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"
                  >
                    Recommendation
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-gray-800 divide-y divide-gray-700">
                {paginatedCandidates.length > 0 ? (
                  paginatedCandidates.map((candidate) => (
                    <tr key={candidate.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div>
                            <div className="text-sm font-medium text-white">
                              {candidate.candidateName}
                            </div>
                            <div className="text-sm text-gray-400">
                              {candidate.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-white">
                          {formatSpecialization(candidate.specialization)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${getStatusColor(
                            candidate.status
                          )}`}
                          title={candidate.status}
                        >
                          {getStatusLabel(candidate.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-300">
                          {candidate.experience}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {candidate.feedback ? (
                          <div className="flex text-yellow-400">
                            {Array.from({ length: 5 }).map((_, index) => (
                              <svg
                                key={index}
                                className={`h-5 w-5 ${
                                  index <
                                  Math.round(
                                    (candidate.feedback!.technicalSkills +
                                      candidate.feedback!.communicationSkills +
                                      candidate.feedback!.problemSolving +
                                      candidate.feedback!.cultureFit) /
                                      4
                                  )
                                    ? "text-yellow-400"
                                    : "text-gray-500"
                                }`}
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                              >
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                            ))}
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400">
                            No rating
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {candidate.feedback ? (
                          <span
                            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              candidate.feedback.recommendation === "hire"
                                ? "bg-green-900/30 text-green-400"
                                : candidate.feedback.recommendation === "reject"
                                ? "bg-red-900/30 text-red-400"
                                : "bg-yellow-900/30 text-yellow-400"
                            }`}
                          >
                            {candidate.feedback.recommendation
                              .charAt(0)
                              .toUpperCase() +
                              candidate.feedback.recommendation.slice(1)}
                          </span>
                        ) : (
                          <span className="text-sm text-gray-400">N/A</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex space-x-3">
                          {candidate.feedback && (
                            <button
                              onClick={() => openFeedbackModal(candidate)}
                              className="text-blue-400 hover:text-blue-300"
                            >
                              View Feedback
                            </button>
                          )}
                          <button
                            onClick={() => openDetailsModal(candidate)}
                            className="text-purple-400 hover:text-purple-300 cursor-pointer"
                          >
                            View Details
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-4 text-center text-sm text-gray-400"
                    >
                      No hired candidates found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Pagination */}
      <Pagination
        totalItems={filteredCandidates.length}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        pageSize={pageSize}
      />

      {/* Feedback Modal */}
      {showFeedbackModal && selectedCandidate && selectedCandidate.feedback && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-white">
                Interview Feedback: {selectedCandidate.candidateName}
              </h3>
              <button
                onClick={() => setShowFeedbackModal(false)}
                className="text-gray-400 hover:text-white"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between border-b border-gray-700 pb-2">
                <h4 className="text-gray-400">Technical Skills</h4>
                <div className="flex text-yellow-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <svg
                      key={star}
                      className={`h-5 w-5 ${
                        star <= selectedCandidate.feedback!.technicalSkills
                          ? "text-yellow-400"
                          : "text-gray-500"
                      }`}
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
              </div>

              <div className="flex justify-between border-b border-gray-700 pb-2">
                <h4 className="text-gray-400">Communication Skills</h4>
                <div className="flex text-yellow-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <svg
                      key={star}
                      className={`h-5 w-5 ${
                        star <= selectedCandidate.feedback!.communicationSkills
                          ? "text-yellow-400"
                          : "text-gray-500"
                      }`}
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
              </div>

              <div className="flex justify-between border-b border-gray-700 pb-2">
                <h4 className="text-gray-400">Problem Solving</h4>
                <div className="flex text-yellow-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <svg
                      key={star}
                      className={`h-5 w-5 ${
                        star <= selectedCandidate.feedback!.problemSolving
                          ? "text-yellow-400"
                          : "text-gray-500"
                      }`}
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
              </div>

              <div className="flex justify-between border-b border-gray-700 pb-2">
                <h4 className="text-gray-400">Culture Fit</h4>
                <div className="flex text-yellow-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <svg
                      key={star}
                      className={`h-5 w-5 ${
                        star <= selectedCandidate.feedback!.cultureFit
                          ? "text-yellow-400"
                          : "text-gray-500"
                      }`}
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
              </div>

              <div className="border-b border-gray-700 pb-2">
                <h4 className="text-gray-400 mb-1">Recommendation</h4>
                <p
                  className={`font-medium ${
                    selectedCandidate.feedback.recommendation === "hire"
                      ? "text-green-400"
                      : selectedCandidate.feedback.recommendation === "reject"
                      ? "text-red-400"
                      : "text-yellow-400"
                  }`}
                >
                  {selectedCandidate.feedback.recommendation
                    .charAt(0)
                    .toUpperCase() +
                    selectedCandidate.feedback.recommendation.slice(1)}
                </p>
              </div>

              <div>
                <h4 className="text-gray-400 mb-1">Interviewer Comments</h4>
                <p className="text-white bg-gray-700 p-3 rounded-lg">
                  {selectedCandidate.feedback.comments ||
                    "No comments provided."}
                </p>
              </div>

              <div className="flex justify-end pt-4">
                <button
                  onClick={() => setShowFeedbackModal(false)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {showDetailsModal && selectedCandidate && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-semibold text-white">
                {selectedCandidate.candidateName}'s Details
              </h3>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="text-gray-400 hover:text-white"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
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

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left column - Personal Details */}
              <div className="space-y-6">
                <div className="bg-gray-700/50 p-4 rounded-lg">
                  <h4 className="text-lg font-medium text-white mb-3">
                    Personal Information
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <p className="text-gray-400 mb-1">Full Name:</p>
                      <p className="text-white font-medium">
                        {selectedCandidate.candidateName}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 mb-1">Email:</p>
                      <p className="text-white">{selectedCandidate.email}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-700/50 p-4 rounded-lg">
                  <h4 className="text-lg font-medium text-white mb-3">
                    Position Information
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <p className="text-gray-400 mb-1">Specialization:</p>
                      <p className="text-white">
                        {formatSpecialization(selectedCandidate.specialization)}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 mb-1">Seniority:</p>
                      <p className="text-white">
                        {selectedCandidate.seniority}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 mb-1">Experience:</p>
                      <p className="text-white">
                        {selectedCandidate.experience}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right column - Skills and Interview */}
              <div className="space-y-6">
                <div className="bg-gray-700/50 p-4 rounded-lg">
                  <h4 className="text-lg font-medium text-white mb-3">
                    Skills
                  </h4>
                  <div>
                    <p className="text-gray-400 mb-2">Technical Skills:</p>
                    <div className="flex flex-wrap gap-2">
                      {(selectedCandidate.skills || []).map((skill, idx) => (
                        <span
                          key={idx}
                          className="bg-blue-900/30 text-blue-300 rounded px-2 py-1 text-xs"
                        >
                          {skill}
                        </span>
                      ))}
                      {(!selectedCandidate.skills ||
                        selectedCandidate.skills.length === 0) && (
                        <p className="text-gray-400">No skills listed</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-gray-700/50 p-4 rounded-lg">
                  <h4 className="text-lg font-medium text-white mb-3">
                    Interview Information
                  </h4>
                  <div className="space-y-3">
                    {selectedCandidate.interviewSchedule && (
                      <>
                        <div>
                          <p className="text-gray-400 mb-1">Interview Date:</p>
                          <p className="text-white">
                            {selectedCandidate.interviewSchedule.date}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-400 mb-1">Interview Time:</p>
                          <p className="text-white">
                            {selectedCandidate.interviewSchedule.time}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-400 mb-1">Interview Type:</p>
                          <p className="text-white">
                            {selectedCandidate.interviewSchedule.interviewType}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-400 mb-1">Status:</p>
                          <p
                            className={`inline-flex px-2 py-1 rounded-full text-xs font-medium 
                            ${
                              selectedCandidate.interviewSchedule.status ===
                              "completed"
                                ? "bg-green-900/30 text-green-400"
                                : selectedCandidate.interviewSchedule.status ===
                                  "scheduled"
                                ? "bg-yellow-900/30 text-yellow-400"
                                : "bg-red-900/30 text-red-400"
                            }`}
                          >
                            {selectedCandidate.interviewSchedule.status
                              .charAt(0)
                              .toUpperCase() +
                              selectedCandidate.interviewSchedule.status.slice(
                                1
                              )}
                          </p>
                        </div>
                      </>
                    )}
                    {!selectedCandidate.interviewSchedule && (
                      <p className="text-gray-400">
                        No interview scheduled yet
                      </p>
                    )}

                    {selectedCandidate.feedback && (
                      <div>
                        <p className="text-gray-400 mb-1 mt-3">
                          Interviewer Recommendation:
                        </p>
                        <p
                          className={`inline-flex px-2 py-1 rounded-full text-xs font-medium 
                          ${
                            selectedCandidate.feedback.recommendation === "hire"
                              ? "bg-green-900/30 text-green-400"
                              : selectedCandidate.feedback.recommendation ===
                                "reject"
                              ? "bg-red-900/30 text-red-400"
                              : "bg-yellow-900/30 text-yellow-400"
                          }`}
                        >
                          {selectedCandidate.feedback.recommendation
                            .charAt(0)
                            .toUpperCase() +
                            selectedCandidate.feedback.recommendation.slice(1)}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 text-right">
              {selectedCandidate.feedback && (
                <button
                  onClick={() => {
                    setShowDetailsModal(false);
                    setShowFeedbackModal(true);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg mr-3 hover:bg-blue-700"
                >
                  View Feedback
                </button>
              )}
              <button
                onClick={() => setShowDetailsModal(false)}
                className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
