import React from "react";
import { formatSpecialization, getStatusLabel, getStatusColor } from "../../lib/utils";
import Link from "next/link";

type FreeLancerDetailModalProps = {
  selectedApplication: any;
  setShowDetailsModal: any;
  loadingDetails: boolean;
  detailsError: string | null;
  selectedFreelancer: any;
  handleCVView: any;
};

const FreeLancerDetailModal = (props: FreeLancerDetailModalProps) => {
  const {
    selectedApplication,
    setShowDetailsModal,
    loadingDetails,
    detailsError,
    selectedFreelancer,
    handleCVView,
  } = props;

  return (
    <div
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
      onClick={() => setShowDetailsModal(false)}
    >
      <div
        className="bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold text-white">
              Freelancer Details
            </h3>
            <button
              onClick={() => setShowDetailsModal(false)}
              className="text-gray-400 hover:text-white cursor-pointer"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                ></path>
              </svg>
            </button>
          </div>

          {loadingDetails ? (
            <div className="flex items-center justify-center p-12">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
              <span className="ml-3 text-white">
                Loading freelancer details...
              </span>
            </div>
          ) : detailsError ? (
            <div className="bg-red-900/30 border border-red-700 rounded p-4 text-red-400 mb-6">
              {detailsError}
            </div>
          ) : (
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="bg-gray-700/30 p-6 rounded-lg mb-4">
                <h4 className="text-2xl font-semibold text-white mb-6 border-b border-gray-600 pb-2">
                  Basic Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">
                      Name
                    </label>
                    <p className="text-lg text-white font-semibold">
                      {selectedFreelancer.firstName || selectedFreelancer.lastName ? `${selectedFreelancer.firstName} ${selectedFreelancer.lastName}` : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">
                      Email
                    </label>
                    <p className="text-lg text-white font-semibold">{selectedFreelancer.email}</p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">
                      Phone
                    </label>
                    <a href={`tel:${selectedFreelancer.phoneNumber}`} className="text-lg text-white font-semibold">
                      {`${selectedFreelancer.phoneCode} ${selectedFreelancer.phoneNumber}`}
                    </a>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">
                      Country
                    </label>
                    <p className="text-lg text-white font-semibold">
                      {selectedFreelancer.country?.name || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">
                      English Proficiency
                    </label>
                    <p className="text-lg text-white font-semibold">
                      {formatSpecialization(selectedFreelancer?.userDetails?.englishProficiency)}
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">
                      Experience
                    </label>
                    <p className="text-lg text-white font-semibold">
                      {selectedFreelancer.userDetails?.experienceInYears ? `${selectedFreelancer.userDetails.experienceInYears} years` : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">
                      Experience Since
                    </label>
                    <p className="text-lg text-white font-semibold">
                      {selectedFreelancer.userDetails?.experienceSince || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">
                      Applied Date
                    </label>
                    <p className="text-lg text-white font-semibold">
                      {selectedFreelancer.createdAt ? new Date(selectedFreelancer.createdAt).toISOString().split('T')[0] : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">
                      Status
                    </label>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(selectedFreelancer?.userDetails?.freelancerStatus)}`}>
                      {getStatusLabel(selectedFreelancer?.userDetails?.freelancerStatus)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Rejection Feedback Section */}
              {Array.isArray(selectedFreelancer.rejectionFeedback) && selectedFreelancer.rejectionFeedback.length > 0 && (
                <div className="bg-gray-700/30 p-6 rounded-lg mb-4">
                  <h4 className="text-2xl font-semibold text-white mb-6 border-b border-gray-600 pb-2">Rejection Feedback</h4>
                  <ul className="space-y-3">
                    {selectedFreelancer.rejectionFeedback.map((feedback: any, idx: number) => (
                      <li key={feedback.id || idx} className="">
                        <div className="text-sm text-gray-400 font-semibold mb-1">
                          Type: {feedback.rejectionType || 'N/A'}
                        </div>
                        <div className="text-base text-white">
                          Reason: {feedback.reason || 'N/A'}
                        </div>
                        {feedback.createdAt && (
                          <div className="text-xs text-gray-500 mt-1">
                            Date: {new Date(feedback.createdAt).toLocaleString()}
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Specializations with Seniority */}
              {selectedFreelancer.userDetails?.specializations && selectedFreelancer.userDetails.specializations.length > 0 && (
                <div className="bg-gray-700/30 p-4 rounded-lg">
                  <h4 className="text-lg font-medium text-white mb-4">Specializations & Seniority</h4>
                  <ul className="space-y-2 list-disc list-inside">
                    {selectedFreelancer.userDetails.specializations.map((spec: any, idx: number) => (
                      <li key={idx} className="text-white text-base">
                        {typeof spec === 'string'
                          ? formatSpecialization(spec)
                          : `${formatSpecialization(spec.name || spec)}${spec.level ? ` - ${formatSpecialization(spec.level)}` : ''}`}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Technologies (Skills) with Years of Experience */}
              {selectedFreelancer.userDetails?.technologies && selectedFreelancer.userDetails.technologies.length > 0 && (
                <div className="bg-gray-700/30 p-4 rounded-lg">
                  <h4 className="text-lg font-medium text-white mb-4">Skills & Years of Experience</h4>
                  <ul className="space-y-2 list-disc list-inside">
                    {selectedFreelancer.userDetails.technologies.map((tech: any, idx: number) => (
                      <li key={idx} className="text-white text-base">
                        {tech.name}{tech.yearsOfExperience ? ` - ${tech.yearsOfExperience} Yrs` : ''}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Additional Details from API */}
              <div className="bg-gray-700/30 p-6 rounded-lg mb-4">
                <h4 className="text-2xl font-semibold text-white mb-6 border-b border-gray-600 pb-2">
                  Additional Details
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                  {selectedFreelancer?.userDetails?.linkedinUrl && (
                    <div>
                      <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">
                        LinkedIn
                      </label>
                      <a
                        href={selectedFreelancer?.userDetails?.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:text-blue-300 text-lg font-semibold"
                      >
                        View Profile
                      </a>
                    </div>
                  )}
                  {/* CV URL */}
                  <div>
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">
                      CV URL
                    </label>
                    {selectedFreelancer?.userDetails?.cvUrl ? (
                      <a
                        href={selectedFreelancer?.userDetails?.cvUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:text-blue-300 text-lg font-semibold"
                      >
                        {selectedFreelancer?.userDetails?.cvUrl}
                      </a>
                    ) : (
                      <span className="text-lg text-white font-semibold">N/A</span>
                    )}
                  </div>
                  {/* CV File */}
                  <div>
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">
                      CV File
                    </label>
                    {selectedFreelancer?.userDetails?.cvFile ? (
                      <a
                        href={selectedFreelancer?.userDetails?.cvFile}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2"
                        title="Open uploaded CV file"
                      >
                        <img src="/file.svg" alt="CV File" className="w-6 h-6" />
                        <span className="text-white hover:text-blue-400 text-lg font-semibold">Open File</span>
                      </a>
                    ) : (
                      <span className="text-lg text-white font-semibold">N/A</span>
                    )}
                  </div>
                  {selectedFreelancer.userDetails && (
                    <div>
                      <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">
                        Rate Range
                      </label>
                      <p className="text-lg text-white font-semibold">
                        ${selectedFreelancer.userDetails.rateMin} - ${selectedFreelancer.userDetails.rateMax}/hr
                      </p>
                    </div>
                  )}
                  {selectedFreelancer?.userDetails?.type && (
                    <div>
                      <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">
                        Project Type
                      </label>
                      <p className="text-lg text-white font-semibold">
                        {formatSpecialization(selectedFreelancer?.userDetails?.type)}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FreeLancerDetailModal;
