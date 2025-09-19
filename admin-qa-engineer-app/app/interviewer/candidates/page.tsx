'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Pagination from '../../components/Pagination';
import { fetchFreelancers } from '../../lib/freelancerApi';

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

interface Application {
  id: string;
  candidateName: string;
  email: string;
  position: string;
  specialization: string;
  seniority: string;
  experience: string;
  skills?: string[];
  resumeUrl?: string;
  status: string;
}

export default function CandidatesPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pageSize = 10;
  
  // Helper function to map API status to candidate status
  const mapStatusFromApi = (apiStatus: string): Candidate['status'] => {
    switch (apiStatus) {
      case 'Under Review':
      case 'UNDER_REVIEW':
        return 'approved_for_interview';
      case 'Approved for Interview':
      case 'APPROVED_FOR_INTERVIEW':
      case 'APPROVED':
        return 'approved_for_interview';
      case 'Interview Scheduled':
      case 'IN_INTERVIEW':
        return 'interview_scheduled';
      case 'Hired':
      case 'ON_BOARDED':
        return 'hired';
      case 'Rejected':
      case 'REJECTED':
        return 'rejected';
      default:
        return 'approved_for_interview';
    }
  };

  // Centralized data fetching function - always fetches fresh data from backend
  const fetchCandidatesFromBackend = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('Fetching fresh candidates data from backend...');
      const apiFreelancers: any = await fetchFreelancers();
      
      // Filter candidates that are approved for interview or in interview process
      const interviewCandidates = apiFreelancers.list
        .filter((freelancer: any) => {
          const status = freelancer.freelancerStatus || freelancer.status;
          return status === 'APPROVED' || status === 'APPROVED_FOR_INTERVIEW' || 
                 status === 'IN_INTERVIEW' || status === 'ON_BOARDED' || status === 'REJECTED';
        })
        .map((freelancer: any) => {
          // Generate random interview schedule for demo purposes
          const interviewDate = new Date();
          interviewDate.setDate(interviewDate.getDate() + Math.floor(Math.random() * 14) + 1);
          const dateString = interviewDate.toISOString().split('T')[0];
          const hour = Math.floor(Math.random() * 8) + 9;
          const timeString = `${hour}:00 ${hour < 12 ? 'AM' : 'PM'}`;
          
          return {
            id: freelancer.id,
            candidateName: freelancer.firstName + (freelancer.lastName ? ' ' + freelancer.lastName : ''),
            email: freelancer.email,
            position: 'SDET',
            specialization: Array.isArray(freelancer.specializations) && freelancer.specializations.length > 0
              ? freelancer.specializations[0]
              : 'Test Automation',
            seniority: freelancer.level || 'Senior',
            experience: freelancer.experienceInYears > 0 ? `${freelancer.experienceInYears} years` : '1-2 years',
            skills: freelancer.technologies
              ? freelancer.technologies.map((tech: any) => tech.name)
              : [],
            resumeUrl: freelancer.cvUrl || 'https://example.com/resume.pdf',
            status: mapStatusFromApi(freelancer.freelancerStatus || freelancer.status),
            interviewSchedule: {
              date: dateString,
              time: timeString,
              interviewType: 'Technical',
              status: 'scheduled' as 'scheduled'
            }
          };
        });
      
      setCandidates(interviewCandidates);
      console.log(`Successfully fetched ${interviewCandidates.length} candidates from backend`);
    } catch (err) {
      console.error('Error fetching candidates:', err);
      setError('Failed to load candidates. Please try again.');
      setCandidates([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto-refresh data every 30 seconds to keep it synchronized
  useEffect(() => {
    const interval = setInterval(() => {
      if (!loading) {
        console.log('Auto-refreshing candidates data...');
        fetchCandidatesFromBackend();
      }
    }, 5000); // 5 seconds

    return () => clearInterval(interval);
  }, [loading, fetchCandidatesFromBackend]);

  // Initial data loading
  useEffect(() => {
    fetchCandidatesFromBackend();
  }, [fetchCandidatesFromBackend]);

  const getStatusColor = (status: Candidate['status']) => {
    switch (status) {
      case 'approved_for_interview':
        return 'bg-blue-900/30 text-blue-400';
      case 'interview_scheduled':
        return 'bg-yellow-900/30 text-yellow-400';
      case 'hired':
        return 'bg-purple-900/30 text-purple-400';
      case 'rejected':
        return 'bg-red-900/30 text-red-400';
      default:
        return 'bg-gray-900/30 text-gray-400';
    }
  };

  const getStatusLabel = (status: Candidate['status']) => {
    switch (status) {
      case 'approved_for_interview':
        return 'Approved for Interview';
      case 'interview_scheduled':
        return 'Interview Scheduled';
      case 'hired':
        return 'Hired';
      case 'rejected':
        return 'Rejected';
      default:
        return status;
    }
  };

  const formatSpecialization = (specialization: string): string => {
    return specialization.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  // Filter candidates based on status and search term
  const filteredCandidates = candidates.filter(candidate => {
    const matchesStatus = filterStatus === 'all' || candidate.status === filterStatus;
    
    // Check if search term is a number (years of experience)
    const searchNumber = parseInt(searchTerm);
    const isNumberSearch = !isNaN(searchNumber) && searchTerm.trim() !== '';

    // If searching by number, match candidates with that many years or more experience
    if (isNumberSearch) {
      const experienceYears = parseInt(candidate.experience);
      return matchesStatus && experienceYears >= searchNumber;
    }

    // Regular text search
    const matchesSearch =
      candidate.candidateName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidate.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidate.specialization.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  const paginatedCandidates = filteredCandidates.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-white">Candidates Management</h1>
          <p className="text-sm text-gray-400 mt-1">
            Review and provide feedback for candidates
          </p>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col gap-4">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search by name, email, position, specialization..."
            className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilterStatus('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              filterStatus === 'all' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            All Statuses
          </button>
          <button
            onClick={() => setFilterStatus('approved_for_interview')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              filterStatus === 'approved_for_interview' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            Approved for Interview
          </button>
          <button
            onClick={() => setFilterStatus('interview_scheduled')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              filterStatus === 'interview_scheduled' 
                ? 'bg-yellow-600 text-white' 
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            Interview Scheduled
          </button>
          <button
            onClick={() => setFilterStatus('hired')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              filterStatus === 'hired' 
                ? 'bg-purple-600 text-white' 
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            Hired
          </button>
        </div>
      </div>

      {/* Candidates Table */}
      <div className="bg-gray-800 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-gray-700">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Candidate
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Position
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Feedback
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Final Decision
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-gray-800 divide-y divide-gray-700">
              {paginatedCandidates.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                    No candidates found
                  </td>
                </tr>
              ) : (
                paginatedCandidates.map((candidate) => (
                  <tr key={candidate.id} className="hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div>
                          <div className="text-sm font-medium text-white">{candidate.candidateName}</div>
                          <div className="text-sm text-gray-400">{candidate.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-white">{formatSpecialization(candidate.specialization)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(candidate.status)}`}>
                        {getStatusLabel(candidate.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {candidate.feedback ? (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-900/30 text-green-400">
                          Submitted
                        </span>
                      ) : (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-900/30 text-yellow-400">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {candidate.finalDecision ? (
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                          ${candidate.finalDecision === 'hire' ? 'bg-purple-900/30 text-purple-400' : 'bg-red-900/30 text-red-400'}`}>
                          {candidate.finalDecision === 'hire' ? 'Hired' : 'Rejected'}
                        </span>
                      ) : (
                        candidate.feedback ? (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-700 text-gray-300">
                            Pending Decision
                          </span>
                        ) : (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-700 text-gray-300">
                            Not Available
                          </span>
                        )
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <Link 
                        href={`/interviewer/candidates/${candidate.id}`} 
                        className="text-blue-400 hover:text-blue-300"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      <Pagination
        totalItems={filteredCandidates.length}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        pageSize={pageSize}
      />
    </div>
  );
} 