import { getApiUrl, getAuthToken, debugLog } from './utils';

export interface Technology {
  id: string;
  freelancerProfileId: string;
  technology: string;
  yearsOfExperience: number;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  name?: string;
}

export interface Freelancer {
  id: string;
  userId: string;
  type: string;
  rateMin: number;
  rateMax: number;
  specialization: string;
  level: string;
  experienceSince: number;
  experienceInYears: number;
  linkedinUrl: string;
  cvUrl: string;
  cvFile: string | null;
  firstName: string;
  lastName: string;
  email: string;
  phoneCode: string;
  countryId: string;
  phoneNumber: string;
  isDeleted: boolean;
  isEmailVerified: boolean;
  emailVerificationOtp: string;
  emailVerificationOtpExpiresAt: string;
  resetPasswordToken: string;
  resetPasswordTokenExpiresAt: string | null;
  isRememberMe: boolean;
  isRememberMeExpiresAt: string | null;
  lastLogin: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  technologies: Technology[];

  // Fields used in the application that may not be in the API
  experience?: string;
  appliedDate?: string;
}

// Cache for API responses
let freelancersCache: {
  data: Freelancer[] | null;
  timestamp: number;
} = {
  data: null,
  timestamp: 0
};

// Cache for individual freelancer responses
let freelancerByIdCache: {
  [id: string]: {
    data: Freelancer | null;
    timestamp: number;
  }
} = {};

// Cache expiration time in milliseconds (30 seconds)
const CACHE_EXPIRATION = 30 * 1000;

// Track if a request is in progress to prevent duplicate calls
let inProgressRequest: Promise<Freelancer[]> | null = null;

// Track in-progress requests for individual freelancers
let inProgressByIdRequests: { [id: string]: Promise<Freelancer> } = {};

// Fetch all freelancers
export const fetchFreelancers = async (forceRefresh = false): Promise<Freelancer[]> => {
  const now = Date.now();
  if (!forceRefresh && freelancersCache.data && (now - freelancersCache.timestamp) < CACHE_EXPIRATION) {
    return freelancersCache.data;
  }

  try {
    // If there's already a request in progress, return that promise
    if (inProgressRequest) {
      return inProgressRequest;
    }

    const authToken = getAuthToken();
    if (!authToken) {
      console.error('Authentication token not found. Please ensure you are logged in.');
      throw new Error('Authentication token not found');
    }

    const baseApiUrl = getApiUrl();

    // Create the promise and store it
    inProgressRequest = (async () => {
      try {
        const response = await fetch(`${baseApiUrl}/admin/user-freelancer?limit=100`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${authToken}`,
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache'
          },
          cache: 'no-store'
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error(`API Error (${response.status}):`, errorText);
          throw new Error(`Failed to fetch freelancers (${response.status}): ${errorText}`);
        }

        const responseData = await response.json();

        // Extract the list of freelancers from the response
        const freelancers = responseData.list || responseData;

        if (!Array.isArray(freelancers)) {
          console.error('Expected array of freelancers but got:', typeof freelancers, freelancers);
          throw new Error('Invalid API response format');
        }

        if (freelancers.length === 0) {
          console.warn('API returned an empty list of freelancers');
        }

        // Update cache with the list of freelancers
        freelancersCache = {
          data: freelancers,
          timestamp: Date.now()
        };

        return responseData;
      } catch (error) {
        console.error('Error in API request:', error);
        throw error;
      } finally {
        // Always clear the in-progress request when done
        inProgressRequest = null;
      }
    })();

    return inProgressRequest;

  } catch (error) {
    console.error('Error fetching freelancers:', error);
    inProgressRequest = null; // Clear the in-progress request on error
    throw error;
  }
};

// Fetch a freelancer by ID
export const fetchFreelancerById = async (id: string): Promise<Freelancer> => {
  // Check if we have valid cached data for this ID
  const now = Date.now();
  if (freelancerByIdCache[id] && (now - freelancerByIdCache[id].timestamp) < CACHE_EXPIRATION) {
    return freelancerByIdCache[id].data as Freelancer;
  }

  try {
    // If there's already a request in progress for this ID, return that promise
    if (typeof inProgressByIdRequests[id] !== 'undefined') {
      return inProgressByIdRequests[id];
    }

    const authToken = getAuthToken();
    if (!authToken) {
      throw new Error('Authentication token not found');
    }

    const baseApiUrl = getApiUrl();

    // Create the promise and store it
    inProgressByIdRequests[id] = (async () => {
      try {
        const response = await fetch(`${baseApiUrl}/admin/user-freelancer/${id}`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${authToken}`,
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache'
          },
          cache: 'no-store'
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Failed to fetch freelancer (${response.status}): ${errorText}`);
        }

        const responseData = await response.json();

        // Update cache for this ID
        freelancerByIdCache[id] = {
          data: responseData,
          timestamp: Date.now()
        };

        return responseData;
      } catch (error) {
        console.error(`Error in API request for freelancer ID: ${id}:`, error);
        throw error;
      } finally {
        // Always clear the in-progress request when done
        delete inProgressByIdRequests[id];
      }
    })();

    return inProgressByIdRequests[id];

  } catch (error) {
    console.error(`Error fetching freelancer with ID: ${id}:`, error);
    delete inProgressByIdRequests[id]; // Clear the in-progress request on error
    throw error;
  }
}; 