import Cookies from "js-cookie";
// Data Manager for QA Engineer Application
// This module handles data synchronization between admin and interviewer interfaces

// Types
export interface Application {
  id: string;
  candidateName: string;
  email: string;
  specialization: string;
  specializations: string[];
  seniority: string;
  experience: string;
  status: string;
  appliedDate: string;
  skills: string[];
  notes: string;
  rejectionType?: string;
  rejectionFeedback?: string;
  interviewFeedback?: any;
  rawStatus?: string;
  resumeUrl?: string;
  interviewerName?: string;
}

export interface Candidate {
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
  rawStatus?: string;
}

// User types for who-am-i API
export interface UserSession {
  id: string;
  adminUserId: string;
  accessToken: string;
  status: string;
  geoIpCountry: string;
  ipAddress: string;
  userAgent: string;
  isDeleted: boolean;
  loginAt: string;
  expiredAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface ResetPasswordData {
  resetPasswordToken: string;
  generatedAt: string;
  expireAt: string;
  expiredAt: string | null;
}

export interface InvitationData {
  invitationToken: string;
  generatedAt: string;
  expireAt: string;
  expiredAt: string | null;
}

export interface UserProfile {
  id: string;
  uniqueId: string;
  firstName: string;
  lastName: string;
  email: string;
  code?: string;
  phoneNumber?: string;
  timezone?: string;
  status: string;
  role: string;
  isDeleted: boolean;
  lastLogin: string;
  createdAt: string;
  updatedAt: string;
  resetPasswordData?: ResetPasswordData;
  invitationData?: InvitationData;
  image?: {
    key?: string;
    name?: string;
    description?: string;
  } | null;
  calendarUrl?: string;
}

export interface WhoAmIResponse {
  user: UserProfile;
  session: UserSession;
}

export interface SimpleUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
}

// Helper functions
const isClient = typeof window !== 'undefined';

// User profile functions
export const fetchUserProfile = async (): Promise<UserProfile | null> => {
  if (!isClient) return null;

  const FRESHNESS_MS = 2 * 60 * 1000; // 2 minutes
  try {
    // Try to use fresh userData from localStorage
    const storedUserData = localStorage.getItem('userData');
    const storedUserDataTimestamp = localStorage.getItem('userDataTimestamp');
    if (storedUserData && storedUserDataTimestamp) {
      const timestamp = parseInt(storedUserDataTimestamp, 10);
      if (!isNaN(timestamp) && Date.now() - timestamp < FRESHNESS_MS) {
        try {
          return JSON.parse(storedUserData);
        } catch (e) {
          // If parsing fails, fall through to fetch
        }
      }
    }

    const authToken = Cookies.get('authToken');
    if (!authToken) {
      console.error('No authentication token found');
      return null;
    }

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/auth/who-am-i`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Failed to fetch user profile:', errorData);
      // If unauthorized (token expired), clear local storage
      if (response.status === 401) {
        Cookies.remove('authToken');
        localStorage.removeItem('userData');
        localStorage.removeItem('userDataTimestamp');
      }
      return null;
    }

    const data: WhoAmIResponse = await response.json();
    // Update the stored user data and timestamp
    localStorage.setItem('userData', JSON.stringify(data.user));
    localStorage.setItem('userDataTimestamp', Date.now().toString());
    // Return the user profile
    return data.user;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
};

// Admin Functions
export const getApplications = (): Application[] => {
  if (!isClient) return [];
  
  const savedApplications = localStorage.getItem('applications');
  if (savedApplications) {
    try {
      return JSON.parse(savedApplications);
    } catch (error) {
      console.error('Error parsing applications:', error);
      return [];
    }
  }
  return [];
};

export const saveApplications = (applications: Application[]): void => {
  if (!isClient) return;
  localStorage.setItem('applications', JSON.stringify(applications));
  
  // Sync with interviewer data
  syncApprovedApplications();
};

export const approveApplication = (id: string): void => {
  const applications = getApplications();
  const updatedApplications = applications.map(app =>
    app.id === id ? { ...app, status: 'approved_for_interview' as const } : app
  );
  
  saveApplications(updatedApplications);
};

export const rejectApplication = (id: string, feedback: string): void => {
  const applications = getApplications();
  const updatedApplications = applications.map(app =>
    app.id === id ? { ...app, status: 'rejected' as const, rejectionFeedback: feedback } : app
  );
  
  saveApplications(updatedApplications);
  
  // Also update interviewer data if candidate exists there
  const candidates = getCandidates();
  const candidate = candidates.find(c => c.id === id);
  if (candidate) {
    const updatedCandidates = candidates.map(c =>
      c.id === id ? { ...c, status: 'rejected' as const } : c
    );
    saveCandidates(updatedCandidates);
  }
};

// Interviewer Functions
export const getCandidates = (): Candidate[] => {
  if (!isClient) return [];
  
  const savedCandidates = localStorage.getItem('interviewCandidates');
  if (savedCandidates) {
    try {
      return JSON.parse(savedCandidates);
    } catch (error) {
      console.error('Error parsing candidates:', error);
      return [];
    }
  }
  return [];
};

export const saveCandidates = (candidates: Candidate[]): void => {
  if (!isClient) return;
  localStorage.setItem('interviewCandidates', JSON.stringify(candidates));
  
  // Update application statuses based on candidate feedback
  syncCandidateChangesToApplications(candidates);
};

export const updateCandidateStatus = (id: string, status: Candidate['status'], feedback?: Candidate['feedback']): void => {
  const candidates = getCandidates();
  const updatedCandidates = candidates.map(candidate =>
    candidate.id === id ? { ...candidate, status, ...(feedback && { feedback }) } : candidate
  );
  
  saveCandidates(updatedCandidates);
  
  // Also update in applications
  const applications = getApplications();
  const updatedApplications = applications.map(app => {
    if (app.id === id) {
      let appStatus: Application['status'] = app.status;
      
      // Map candidate status to application status
      switch (status) {
        case 'interview_scheduled':
          appStatus = 'interview_scheduled';
          break;
        case 'hired':
          appStatus = 'hired';
          break;
        case 'rejected':
          appStatus = 'rejected';
          break;
        default:
          // Keep existing status
          break;
      }
      
      return { ...app, status: appStatus };
    }
    return app;
  });
  
  // Save without triggering another sync
  localStorage.setItem('applications', JSON.stringify(updatedApplications));
};

// Synchronization Functions
export const syncApprovedApplications = (): void => {
  if (!isClient) return;
  
  const applications = getApplications();
  const candidates = getCandidates();
  
  // Get all approved applications
  const approvedApplications = applications.filter(app => 
    app.status === 'approved_for_interview' || 
    app.status === 'interview_scheduled' || 
    app.status === 'hired'
  );
  
  if (approvedApplications.length === 0) return;
  
  // Convert to candidate format
  const newCandidates = approvedApplications.map(app => {
    // Check if candidate already exists
    const existingCandidate = candidates.find(c => c.id === app.id);
    
    if (existingCandidate) {
      // Update existing candidate with app data while preserving interviewer-added data
      return {
        ...existingCandidate,
        candidateName: app.candidateName,
        email: app.email,
        specialization: app.specialization,
        seniority: app.seniority,
        experience: app.experience,
        skills: app.skills || existingCandidate.skills,
        resumeUrl: app.resumeUrl || existingCandidate.resumeUrl
      };
    }
    
    // Create new candidate
    // Generate random date in the future (within next 14 days)
    const interviewDate = new Date();
    interviewDate.setDate(interviewDate.getDate() + Math.floor(Math.random() * 14) + 1);
    const dateString = interviewDate.toISOString().split('T')[0];
    
    // Generate random hour for interview (9 AM to 5 PM)
    const hour = Math.floor(Math.random() * 8) + 9;
    const timeString = `${hour}:00 ${hour < 12 ? 'AM' : 'PM'}`;
    
    let candidateStatus: Candidate['status'] = 'approved_for_interview';
    
    // Map application status to candidate status
    if (app.status === 'interview_scheduled') candidateStatus = 'interview_scheduled';
    if (app.status === 'hired') candidateStatus = 'hired';
    if (app.status === 'rejected') candidateStatus = 'rejected';
    
    return {
      id: app.id,
      candidateName: app.candidateName,
      email: app.email,
      specialization: app.specialization,
      seniority: app.seniority,
      experience: app.experience,
      skills: app.skills || [],
      resumeUrl: app.resumeUrl,
      status: candidateStatus,
      rawStatus: app.rawStatus || app.status,
      interviewSchedule: {
        date: dateString,
        time: timeString,
        interviewType: 'Technical',
        status: 'scheduled'
      }
    };
  });
  
  // Merge with existing candidates
  const existingIds = candidates.map(c => c.id);
  const brandNewCandidates = newCandidates.filter(c => !existingIds.includes(c.id));
  const updatedExistingCandidates = candidates.map(c => {
    const updated = newCandidates.find(n => n.id === c.id);
    return updated || c;
  });
  
  const finalCandidates = [...updatedExistingCandidates, ...brandNewCandidates];
  
  // Save without triggering another sync
  localStorage.setItem('interviewCandidates', JSON.stringify(finalCandidates));
};

export const syncCandidateChangesToApplications = (candidates: Candidate[]): void => {
  if (!isClient) return;
  
  const applications = getApplications();
  let hasChanges = false;
  
  const updatedApplications = applications.map(app => {
    const matchingCandidate = candidates.find(c => c.id === app.id);
    if (matchingCandidate) {
      // Map candidate status to application status
      let appStatus: Application['status'] = app.status;
      let updatedApp = { ...app };
      
      switch (matchingCandidate.status) {
        case 'interview_scheduled':
          if (app.status !== 'interview_scheduled') {
            appStatus = 'interview_scheduled';
            hasChanges = true;
          }
          break;
        case 'hired':
          if (app.status !== 'hired') {
            appStatus = 'hired';
            hasChanges = true;
          }
          break;
        case 'rejected':
          if (app.status !== 'rejected') {
            appStatus = 'rejected';
            hasChanges = true;
          }
          break;
        default:
          // Keep existing status
          break;
      }
      
      return { ...updatedApp, status: appStatus };
    }
    return app;
  });
  
  if (hasChanges) {
    // Save without triggering another sync
    localStorage.setItem('applications', JSON.stringify(updatedApplications));
  }
};

export const fetchAllUsers = async (): Promise<SimpleUser[]> => {
  if (!isClient) return [];
  try {
    const authToken = Cookies.get('authToken');
    if (!authToken) throw new Error('Authentication token not found');
    const baseApiUrl = process.env.NEXT_PUBLIC_API_URL || '';
    if (!baseApiUrl) throw new Error('API URL not configured');
    const response = await fetch(`${baseApiUrl}/admin/admin-user?status=ENABLED`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });
    if (!response.ok) throw new Error('Failed to fetch users');
    const responseData = await response.json();
    const userData = responseData.list && Array.isArray(responseData.list) ? responseData.list : [];
    return userData.map((user: any) => ({
      id: user.id || '',
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      email: user.email || '',
      role: user.role || '',
    }));
  } catch (error) {
    console.error('Error fetching users:', error);
    return [];
  }
};

// Initialize data sync on page load (client side only)
if (isClient) {
  // This will run once when this module is first imported on the client
  syncApprovedApplications();
} 