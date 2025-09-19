'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useParams } from 'next/navigation';

interface Candidate {
  id: string;
  candidateName: string;
  email: string;
  position: string;
  specialization: string;
  seniority: string;
  experience: string;
  skills?: string[];
  resumeUrl?: string;
  teamsLink?: string; // Microsoft Teams link for interview
  interviewSchedule?: {
    date: string;
    time: string;
    interviewType: string;
    status: 'scheduled' | 'completed' | 'canceled';
  };
  status: 'approved_for_interview' | 'interview_scheduled' | 'hired' | 'rejected';
  feedback?: {
    technicalSkills: number;
    communicationSkills: number;
    problemSolving: number;
    cultureFit: number;
    comments: string;
    recommendation: 'hire' | 'reject' | 'consider';
  };
  finalDecision?: 'hire' | 'reject'; // Final hiring decision
}

interface FeedbackForm {
  technicalSkills: number;
  communicationSkills: number;
  problemSolving: number;
  cultureFit: number;
  comments: string;
  recommendation: 'hire' | 'reject' | 'consider';
}

export default function CandidateDetailPage() {
  // Use Next.js useParams hook to access route parameters
  const params = useParams();
  const candidateId = params.id as string;
  
  const router = useRouter();
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [loading, setLoading] = useState(true);
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [showFeedbackSummary, setShowFeedbackSummary] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [activeTab, setActiveTab] = useState('details');
  
  const initialFeedbackState: FeedbackForm = {
    technicalSkills: 3,
    communicationSkills: 3,
    problemSolving: 3,
    cultureFit: 3,
    comments: '',
    recommendation: 'consider'
  };
  
  const [feedbackForm, setFeedbackForm] = useState<FeedbackForm>(initialFeedbackState);
  const [successMessage, setSuccessMessage] = useState('');
  const [finalDecisionMessage, setFinalDecisionMessage] = useState('');

  // Format specialization by replacing underscores with spaces
  const formatSpecialization = (specialization: string): string => {
    return specialization.replace(/_/g, ' ');
  };

  useEffect(() => {
    // In a real app, this would be an API call
    const loadCandidate = () => {
      const savedCandidates = localStorage.getItem('interviewCandidates');
      if (savedCandidates) {
        const candidates = JSON.parse(savedCandidates);
        const found = candidates.find((c: Candidate) => c.id === candidateId);
        
        if (found) {
          // Remove Teams link generation
          setCandidate(found);
          // If feedback exists, update the form
          if (found.feedback) {
            setFeedbackForm(found.feedback);
          }
        }
      }
      setLoading(false);
    };
    
    loadCandidate();
  }, [candidateId]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFeedbackForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleRatingChange = (name: string, value: number) => {
    setFeedbackForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const submitFeedback = () => {
    // In a real app, this would be an API call
    const savedCandidates = localStorage.getItem('interviewCandidates');
    if (savedCandidates && candidate) {
      const candidates = JSON.parse(savedCandidates);
      const updatedCandidates = candidates.map((c: Candidate) => {
        if (c.id === candidate.id) {
          return {
            ...c,
            status: 'hired' as const,
            feedback: feedbackForm,
            interviewSchedule: {
              ...c.interviewSchedule,
              status: 'completed' as const
            }
          };
        }
        return c;
      });
      
      localStorage.setItem('interviewCandidates', JSON.stringify(updatedCandidates));
      
      // Update the local candidate state
      setCandidate(prev => {
        if (!prev) return null;
        return {
          ...prev,
          status: 'hired',
          feedback: feedbackForm,
          interviewSchedule: {
            ...prev.interviewSchedule!,
            status: 'completed'
          }
        };
      });
      
      setShowFeedbackForm(false);
      setSuccessMessage('Feedback submitted successfully!');
    }
  };

  const makeFinalDecision = (decision: 'hire' | 'reject') => {
    if (!candidate || !candidate.feedback) {
      return; // Can't make decision without feedback
    }

    const savedCandidates = localStorage.getItem('interviewCandidates');
    if (savedCandidates) {
      const candidates = JSON.parse(savedCandidates);
      const updatedCandidates = candidates.map((c: Candidate) => {
        if (c.id === candidate.id) {
          return {
            ...c,
            status: decision === 'hire' ? 'hired' : 'rejected',
            finalDecision: decision
          };
        }
        return c;
      });
      
      localStorage.setItem('interviewCandidates', JSON.stringify(updatedCandidates));
      
      // Update the local candidate state
      setCandidate(prev => {
        if (!prev) return null;
        return {
          ...prev,
          status: decision === 'hire' ? 'hired' : 'rejected',
          finalDecision: decision
        };
      });
      
      setFinalDecisionMessage(decision === 'hire' 
        ? 'Candidate has been hired! The admin and candidate will be notified.' 
        : 'Candidate has been rejected. The admin and candidate will be notified.');
    }
  };

  const updateCandidateStatus = (newStatus: 'interview_scheduled' | 'hired' | 'rejected') => {
    if (!candidate) return;

    const savedCandidates = localStorage.getItem('interviewCandidates');
    if (savedCandidates) {
      const candidates = JSON.parse(savedCandidates);
      const updatedCandidates = candidates.map((c: Candidate) => {
        if (c.id === candidate.id) {
          const updatedCandidate = {
            ...c,
            status: newStatus
          };
          
          // If hiring or rejecting, also set the final decision
          if (newStatus === 'hired' || newStatus === 'rejected') {
            updatedCandidate.finalDecision = newStatus === 'hired' ? 'hire' : 'reject';
          }
          
          return updatedCandidate;
        }
        return c;
      });
      
      localStorage.setItem('interviewCandidates', JSON.stringify(updatedCandidates));
      
      // Update the local candidate state
      setCandidate(prev => {
        if (!prev) return null;
        
        const updated = {
          ...prev,
          status: newStatus
        };
        
        // If hiring or rejecting, also set the final decision
        if (newStatus === 'hired' || newStatus === 'rejected') {
          updated.finalDecision = newStatus === 'hired' ? 'hire' : 'reject';
        }
        
        return updated;
      });
      
      setSuccessMessage(`Candidate status updated to ${newStatus.replace(/_/g, ' ')}`);
    }
  };

  const StarRating = ({ name, value, onChange }: { name: string; value: number; onChange: (name: string, value: number) => void }) => {
    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className={`h-5 w-5 ${star <= value ? 'text-yellow-400' : 'text-gray-500'}`}
            onClick={() => onChange(name, star)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          </button>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400"></div>
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="bg-gray-800 rounded-lg p-6">
        <h1 className="text-xl font-semibold text-red-400 mb-4">Candidate Not Found</h1>
        <p className="text-gray-400 mb-4">The candidate you are looking for does not exist or has been removed.</p>
        <Link 
          href="/interviewer/candidates"
          className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg"
        >
          Back to Candidates
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Success and Final Decision messages */}
      {successMessage && (
        <div className="bg-green-900/30 border border-green-800 text-green-400 px-4 py-3 rounded">
          {successMessage}
        </div>
      )}
      
      {finalDecisionMessage && (
        <div className="bg-blue-900/30 border border-blue-800 text-blue-400 px-4 py-3 rounded">
          {finalDecisionMessage}
        </div>
      )}
      
      {/* Navigation */}
      <div className="flex items-center space-x-2 text-sm">
        <Link href="/interviewer" className="text-gray-400 hover:text-white">Dashboard</Link>
        <span className="text-gray-600">/</span>
        <Link href="/interviewer/candidates" className="text-gray-400 hover:text-white">Candidates</Link>
        <span className="text-gray-600">/</span>
        <span className="text-gray-300">{candidate.candidateName}</span>
      </div>

      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-white">{candidate.candidateName}</h1>
        <div className="flex space-x-3">
          <Link
            href="/interviewer/candidates"
            className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm"
          >
            Back to List
          </Link>
          
          {!candidate.feedback && (
            <button
              onClick={() => setShowFeedbackForm(!showFeedbackForm)}
              className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg text-sm"
            >
              {showFeedbackForm ? 'Cancel' : 'Provide Feedback'}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Candidate Information */}
        <div className="md:col-span-2 bg-gray-800 rounded-lg p-6 w-[93vw]">
          <h2 className="text-xl font-semibold text-white mb-4">Candidate Information</h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Specialization</label>
              <p className="text-white">{formatSpecialization(candidate.specialization)}</p>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-400 mb-1">Seniority</label>
              <p className="text-white">{candidate.seniority}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Email</label>
              <p className="text-white">{candidate.email}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Experience</label>
              <p className="text-white">{candidate.experience}</p>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-400 mb-1">Status</label>
              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                ${candidate.status === 'approved_for_interview' ? 'bg-blue-900/30 text-blue-400' : 
                candidate.status === 'interview_scheduled' ? 'bg-yellow-900/30 text-yellow-400' : 
                candidate.status === 'hired' ? 'bg-purple-900/30 text-purple-400' :
                candidate.status === 'rejected' ? 'bg-red-900/30 text-red-400' :
                'bg-gray-900/30 text-gray-400'}`}>
                {candidate.status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </span>
            </div>
          </div>

          {/* Change Status Section */}
          <div className="mt-6 border-t border-gray-700 pt-6">
            <h3 className="text-lg font-medium text-white mb-3">Change Candidate Status</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <button 
                onClick={() => updateCandidateStatus('interview_scheduled')}
                className={`px-3 py-2 rounded-lg text-sm font-medium ${
                  candidate.status === 'interview_scheduled' 
                    ? 'bg-yellow-600 text-white' 
                    : 'bg-gray-700 hover:bg-gray-600 text-white'
                }`}
              >
                Interview Scheduled
              </button>
              
              <button 
                onClick={() => updateCandidateStatus('hired')}
                className={`px-3 py-2 rounded-lg text-sm font-medium ${
                  candidate.status === 'hired' 
                    ? 'bg-purple-600 text-white' 
                    : 'bg-gray-700 hover:bg-gray-600 text-white'
                }`}
              >
                Hired
              </button>
              
              <button 
                onClick={() => updateCandidateStatus('rejected')}
                className={`px-3 py-2 rounded-lg text-sm font-medium ${
                  candidate.status === 'rejected' 
                    ? 'bg-red-600 text-white' 
                    : 'bg-gray-700 hover:bg-gray-600 text-white'
                }`}
              >
                Rejected
              </button>
            </div>
            <p className="mt-3 text-sm text-gray-400">
              Click any button to update the candidate's status. Changing status to "Hired" or "Rejected" will also update the final decision.
            </p>
          </div>

          {/* Skills */}
          <div className="p-6 bg-gray-800 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-white mb-4">Skills & Experience</h3>
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-gray-400">Experience Level</h4>
                <p className="text-white">{candidate.experience}</p>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-gray-400">Skills</h4>
                <div className="flex flex-wrap gap-2 mt-2">
                  {candidate.skills && candidate.skills.length > 0 ? (
                    candidate.skills.map((skill, index) => (
                      <span 
                        key={index}
                        className="bg-gray-700 text-gray-300 px-3 py-1 rounded-full text-xs"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p className="text-gray-500">No skills listed</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Resume/CV */}
          <div className="p-6 bg-gray-800 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-white mb-4">Resume/CV</h3>
            {candidate.resumeUrl ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <svg className="w-8 h-8 text-blue-400 mr-3" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                    <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-300 truncate max-w-xs">
                    {candidate.resumeUrl.startsWith('CV file:') ? 
                      candidate.resumeUrl.substring(8) : // Remove "CV file: " prefix
                      candidate.resumeUrl
                    }
                  </span>
                </div>
                <a 
                  href={candidate.resumeUrl.startsWith('CV file:') ? '#' : candidate.resumeUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className={`px-4 py-2 rounded-lg ${
                    candidate.resumeUrl.startsWith('CV file:') ? 
                    'bg-gray-700 text-gray-400 cursor-not-allowed' : 
                    'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {candidate.resumeUrl.startsWith('CV file:') ? 
                    'File Upload (Demo)' : 
                    'View Resume'
                  }
                </a>
              </div>
            ) : (
              <p className="text-gray-500">No resume provided</p>
            )}
          </div>

          {/* Feedback Summary Button */}
          {candidate.feedback && (
            <div className="mt-6 text-center">
              <button
                onClick={() => setShowFeedbackSummary(true)}
                className="px-6 py-3 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg font-medium"
              >
                View Feedback Summary
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Feedback Form Modal */}
      {showFeedbackForm && !candidate.feedback && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-white">Provide Interview Feedback</h2>
              <button 
                onClick={() => setShowFeedbackForm(false)}
                className="text-gray-400 hover:text-white"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>
            
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Technical Skills</label>
                  <StarRating 
                    name="technicalSkills"
                    value={feedbackForm.technicalSkills} 
                    onChange={handleRatingChange} 
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Communication Skills</label>
                  <StarRating 
                    name="communicationSkills"
                    value={feedbackForm.communicationSkills} 
                    onChange={handleRatingChange} 
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Problem Solving</label>
                  <StarRating 
                    name="problemSolving"
                    value={feedbackForm.problemSolving} 
                    onChange={handleRatingChange} 
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Culture Fit</label>
                  <StarRating 
                    name="cultureFit"
                    value={feedbackForm.cultureFit} 
                    onChange={handleRatingChange} 
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Recommendation</label>
                <select
                  name="recommendation"
                  value={feedbackForm.recommendation}
                  onChange={handleInputChange}
                  className="block w-full pl-3 pr-10 py-2 text-base border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-yellow-500 focus:border-yellow-500 sm:text-sm bg-gray-800 text-white"
                >
                  <option value="hire">Hire</option>
                  <option value="consider">Consider</option>
                  <option value="reject">Reject</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Comments</label>
                <textarea
                  name="comments"
                  value={feedbackForm.comments}
                  onChange={handleInputChange}
                  rows={4}
                  className="block w-full pl-3 pr-3 py-2 text-base border border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-yellow-500 focus:border-yellow-500 sm:text-sm bg-gray-800 text-white"
                  placeholder="Provide detailed feedback about the candidate's performance..."
                ></textarea>
              </div>
              
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowFeedbackForm(false)}
                  className="mr-3 bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={submitFeedback}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm"
                >
                  Submit Feedback
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Feedback Summary Modal */}
      {showFeedbackSummary && candidate.feedback && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-white">Feedback Summary</h2>
              <button 
                onClick={() => setShowFeedbackSummary(false)}
                className="text-gray-400 hover:text-white"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Technical Skills</label>
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <svg 
                      key={i}
                      className={`h-5 w-5 ${i < candidate.feedback!.technicalSkills ? 'text-yellow-400' : 'text-gray-500'}`}
                      xmlns="http://www.w3.org/2000/svg" 
                      viewBox="0 0 20 20" 
                      fill="currentColor"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Communication Skills</label>
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <svg 
                      key={i}
                      className={`h-5 w-5 ${i < candidate.feedback!.communicationSkills ? 'text-yellow-400' : 'text-gray-500'}`}
                      xmlns="http://www.w3.org/2000/svg" 
                      viewBox="0 0 20 20" 
                      fill="currentColor"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Problem Solving</label>
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <svg 
                      key={i}
                      className={`h-5 w-5 ${i < candidate.feedback!.problemSolving ? 'text-yellow-400' : 'text-gray-500'}`}
                      xmlns="http://www.w3.org/2000/svg" 
                      viewBox="0 0 20 20" 
                      fill="currentColor"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Culture Fit</label>
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <svg 
                      key={i}
                      className={`h-5 w-5 ${i < candidate.feedback!.cultureFit ? 'text-yellow-400' : 'text-gray-500'}`}
                      xmlns="http://www.w3.org/2000/svg" 
                      viewBox="0 0 20 20" 
                      fill="currentColor"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
              </div>
              
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-400 mb-1">Recommendation</label>
                <p className={`font-medium ${
                  candidate.feedback.recommendation === 'hire' ? 'text-green-400' :
                  candidate.feedback.recommendation === 'reject' ? 'text-red-400' :
                  'text-yellow-400'
                }`}>
                  {candidate.feedback.recommendation.charAt(0).toUpperCase() + candidate.feedback.recommendation.slice(1)}
                </p>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-400 mb-1">Comments</label>
                <p className="text-gray-300">{candidate.feedback.comments}</p>
              </div>
              
              {/* Final Decision Section */}
              {!candidate.finalDecision && candidate.status !== 'hired' && candidate.status !== 'rejected' && (
                <div className="mt-6 pt-6 border-t border-gray-700">
                  <h3 className="text-lg font-medium text-white mb-4">Make Final Decision</h3>
                  <p className="text-gray-400 mb-4">
                    Based on your interview and evaluation, make a final hiring decision for this candidate.
                    This decision will be visible to both the admin and the candidate.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={() => {
                        makeFinalDecision('hire');
                        setShowFeedbackSummary(false);
                      }}
                      className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium flex-1 flex items-center justify-center"
                    >
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                      </svg>
                      Hire Candidate
                    </button>
                    <button
                      onClick={() => {
                        makeFinalDecision('reject');
                        setShowFeedbackSummary(false);
                      }}
                      className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium flex-1 flex items-center justify-center"
                    >
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                      </svg>
                      Reject Candidate
                    </button>
                  </div>
                </div>
              )}
              
              {/* Show Final Decision if made */}
              {candidate.finalDecision && (
                <div className="mt-6 pt-6 border-t border-gray-700">
                  <h3 className="text-lg font-medium text-white mb-2">Final Decision</h3>
                  <div className={`px-4 py-3 rounded-lg ${
                    candidate.finalDecision === 'hire' 
                      ? 'bg-green-900/30 border border-green-800'
                      : 'bg-red-900/30 border border-red-800'
                  }`}>
                    <div className="flex items-center">
                      {candidate.finalDecision === 'hire' ? (
                        <>
                          <svg className="w-5 h-5 text-green-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                          </svg>
                          <span className="text-green-400 font-medium">Candidate has been hired</span>
                        </>
                      ) : (
                        <>
                          <svg className="w-5 h-5 text-red-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                          </svg>
                          <span className="text-red-400 font-medium">Candidate has been rejected</span>
                        </>
                      )}
                    </div>
                    <p className="mt-2 text-gray-400 text-sm">
                      This decision has been communicated to the admin and the candidate.
                    </p>
                  </div>
                </div>
              )}
              
              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowFeedbackSummary(false)}
                  className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 