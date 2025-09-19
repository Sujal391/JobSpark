'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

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
  finalDecision?: 'hire' | 'reject';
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

export default function SchedulePage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [viewMode, setViewMode] = useState<'in_process' | 'evaluated'>('in_process');
  
  useEffect(() => {
    // Always check if we have applications and extract approved ones
    const savedApplications = localStorage.getItem('applications');
    
    if (savedApplications) {
      try {
        const applications: Application[] = JSON.parse(savedApplications);
        
        // Filter applications that are approved for interview
        const approvedApplications = applications.filter(
          (app: Application) => app.status === 'approved_for_interview'
        );
        
        if (approvedApplications.length > 0) {
          // Format these applications for the interviewer system
          const interviewCandidates = approvedApplications.map((app: Application) => {
            return {
              id: app.id,
              candidateName: app.candidateName,
              email: app.email,
              position: app.position,
              specialization: app.specialization,
              seniority: app.seniority,
              experience: app.experience,
              skills: app.skills || [],
              resumeUrl: app.resumeUrl,
              status: 'approved_for_interview' as 'approved_for_interview'
            };
          });
          
          // Combine with any existing interview candidates
          const savedCandidates = localStorage.getItem('interviewCandidates');
          let existingCandidates: Candidate[] = [];
          
          if (savedCandidates) {
            try {
              existingCandidates = JSON.parse(savedCandidates);
              
              // Remove duplicates (candidates that were already processed)
              const existingIds = existingCandidates.map((c: Candidate) => c.id);
              const newCandidates = interviewCandidates.filter((c: Candidate) => !existingIds.includes(c.id));
              
              // Only add candidates we don't already have
              if (newCandidates.length > 0) {
                const updatedCandidates = [...existingCandidates, ...newCandidates];
                localStorage.setItem('interviewCandidates', JSON.stringify(updatedCandidates));
                setCandidates(updatedCandidates);
                return;
              } else {
                // If no new candidates, just use existing ones
                setCandidates(existingCandidates);
                return;
              }
            } catch (error) {
              console.error('Error parsing saved interview candidates:', error);
            }
          }
          
          // If we don't have existing candidates or encountered an error, use new ones
          localStorage.setItem('interviewCandidates', JSON.stringify(interviewCandidates));
          setCandidates(interviewCandidates);
          return;
        }
      } catch (error) {
        console.error('Error processing applications data:', error);
      }
    }
    
    // If we don't have applications or approved ones, check for existing candidates
    const savedCandidates = localStorage.getItem('interviewCandidates');
    if (savedCandidates) {
      setCandidates(JSON.parse(savedCandidates));
    } else {
      // Initialize with empty array if no data is available
      setCandidates([]);
    }
  }, []);

  // Filter candidates based on feedback status
  const inProcessCandidates = candidates.filter((candidate: Candidate) => 
    !candidate.feedback && (candidate.status === 'approved_for_interview' || candidate.status === 'interview_scheduled')
  ).sort((a: Candidate, b: Candidate) => a.candidateName.localeCompare(b.candidateName));

  const evaluatedCandidates = candidates.filter((candidate: Candidate) => 
    candidate.feedback || candidate.status === 'hired' || candidate.status === 'rejected'
  ).sort((a: Candidate, b: Candidate) => a.candidateName.localeCompare(b.candidateName));

  const displayedCandidates = viewMode === 'in_process' ? inProcessCandidates : evaluatedCandidates;

  // Function to clear the default candidates (the three initial ones)
  const clearDefaultCandidates = () => {
    if (confirm('This will clear the three default candidates. Proceed?')) {
      const savedCandidates = localStorage.getItem('interviewCandidates');
      if (savedCandidates) {
        try {
          const allCandidates: Candidate[] = JSON.parse(savedCandidates);
          
          // Filter out candidates with IDs '2', '6', and '8' (the default candidates)
          const defaultIds = ['2', '6', '8'];
          const filteredCandidates = allCandidates.filter((c: Candidate) => !defaultIds.includes(c.id));
          
          // Save the filtered candidates back to localStorage
          localStorage.setItem('interviewCandidates', JSON.stringify(filteredCandidates));
          
          // Set a flag to indicate we should skip loading default candidates in future
          localStorage.setItem('skipDefaultCandidates', 'true');
          
          // Update the state
          setCandidates(filteredCandidates);
          
          alert('Default candidates have been removed');
        } catch (error) {
          console.error('Error processing candidates data:', error);
        }
      }
    }
  };

  // Format specialization by replacing underscores with spaces
  const formatSpecialization = (specialization: string): string => {
    return specialization.replace(/_/g, ' ');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-white">Candidate Evaluations</h1>
          <p className="text-sm text-gray-400 mt-1">
            View and manage candidate evaluations
          </p>
        </div>
        <button
          onClick={clearDefaultCandidates}
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
        >
          Clear Default Candidates
        </button>
      </div>

      {/* View Toggle */}
      <div className="flex border-b border-gray-700">
        <button
          className={`py-2 px-4 border-b-2 font-medium text-sm ${
            viewMode === 'in_process' 
              ? 'border-yellow-400 text-white' 
              : 'border-transparent text-gray-400 hover:text-gray-300'
          }`}
          onClick={() => setViewMode('in_process')}
        >
          Waiting for Feedback
        </button>
        <button
          className={`ml-8 py-2 px-4 border-b-2 font-medium text-sm ${
            viewMode === 'evaluated' 
              ? 'border-yellow-400 text-white' 
              : 'border-transparent text-gray-400 hover:text-gray-300'
          }`}
          onClick={() => setViewMode('evaluated')}
        >
          Evaluated Candidates
        </button>
      </div>

      {/* Candidates List */}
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
                {viewMode === 'evaluated' && (
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Final Decision
                  </th>
                )}
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-gray-800 divide-y divide-gray-700">
              {displayedCandidates.length > 0 ? displayedCandidates.map(candidate => (
                <tr key={candidate.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="mr-4">
                        <div className="h-10 w-10 bg-gray-700 rounded-full flex items-center justify-center text-white font-semibold">
                          {candidate.candidateName.charAt(0)}
                        </div>
                      </div>
                      <div>
                        <h3 className="text-white font-medium">{candidate.candidateName}</h3>
                        <p className="text-gray-400 text-sm">{candidate.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <p className="text-white">{formatSpecialization(candidate.specialization)}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${candidate.status === 'approved_for_interview' ? 'bg-blue-900/30 text-blue-400' : 
                      candidate.status === 'interview_scheduled' ? 'bg-yellow-900/30 text-yellow-400' : 
                      candidate.status === 'hired' ? 'bg-purple-900/30 text-purple-400' :
                      candidate.status === 'rejected' ? 'bg-red-900/30 text-red-400' :
                      'bg-gray-900/30 text-gray-400'}`}>
                      {candidate.status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </span>
                  </td>
                  {viewMode === 'evaluated' && (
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
                  )}
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <Link
                      href={`/interviewer/candidates/${candidate.id}`}
                      className="text-blue-400 hover:text-blue-300 text-sm"
                    >
                      {viewMode === 'in_process' ? 'Provide Feedback' : 'View Details'}
                    </Link>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={viewMode === 'evaluated' ? 5 : 4} className="px-6 py-8 text-center text-gray-400">
                    No {viewMode === 'in_process' ? 'candidates awaiting feedback' : 'evaluated candidates'} found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
} 