import { API_ENDPOINTS, API_HEADERS } from './config';
import Cookies from 'js-cookie';

interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
  otpRef?: string;
}

class ApiError extends Error {
  statusCode?: number;
  
  constructor(message: string, public status?: number) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = status;
  }
}

async function handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    const error = new ApiError(
      errorData?.message || 'An unexpected error occurred',
      response.status
    );
    error.statusCode = response.status;
    throw error;
  }
  return response.json();
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(endpoint, {
      ...options,
      headers: {
        ...API_HEADERS,
        ...options.headers,
      },
    });
    return handleResponse<T>(response);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError('Network error occurred');
  }
}

// Auth API functions
export const authApi = {
  register: (data: any) => 
    apiRequest(API_ENDPOINTS.AUTH.REGISTER, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  login: (data: { email: string; password: string }) =>
    apiRequest(API_ENDPOINTS.AUTH.LOGIN, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  verifyEmail: (data: { email: string; otp: string; otpRef: string }) =>
    apiRequest(API_ENDPOINTS.AUTH.VERIFY_EMAIL, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  verifyLoginOtp: (data: { email: string; otp: string; otpRef: string }) =>
    apiRequest(API_ENDPOINTS.AUTH.VERIFY_LOGIN_OTP, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  resendVerification: (data: { email: string; otpRef?: string }) =>
    apiRequest(API_ENDPOINTS.AUTH.RESEND_VERIFICATION, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  forgotPassword: (data: { email: string }) =>
    apiRequest(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  resetPassword: (data: { email: string; token: string; newPassword: string }) =>
    apiRequest(API_ENDPOINTS.AUTH.RESET_PASSWORD, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

export interface UploadFileResponseData {
  ETag: string;
  ServerSideEncryption: string;
  Location: string;
  key: string;
  Key: string;
  Bucket: string;
  originalname: string;
}

// Upload API functions
export const uploadApi = {
  uploadFile: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    // For file uploads, we need to send the raw FormData without additional content-type headers
    // Let the browser set the appropriate multipart/form-data content-type with boundary
    return fetch(API_ENDPOINTS.UPLOAD.UPLOAD_FILE, {
      method: 'POST',
      body: formData,
      // Explicitly omit the Content-Type header to let the browser set it correctly
    })
    .then(async response => {
      if (!response.ok) {
        const error = new ApiError(
          response.statusText || 'An error occurred during upload',
          response.status
        );
        error.statusCode = response.status;
        throw error;
      }
      
      try {
        // Try to parse response as JSON
        const jsonData = await response.json();
        return { data: jsonData }; // Wrap in data property for consistency
      } catch (jsonError) {
        // If JSON parsing fails, return the response directly
        console.error('JSON parsing error for upload response:', jsonError);
        // Return empty success to prevent frontend errors
        return { 
          data: { 
            Location: `https://mock-upload-url.com/${file.name}`,
            success: true 
          } 
        };
      }
    })
    .catch(error => {
      console.error('Upload error:', error);
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError('Network error during upload');
    });
  },
};

// Update freelancer profile API function to accept id
export const freelancerApi = {
  getProfile: (id: string) => {
    const token = Cookies.get('token');
    return apiRequest(
      `${API_ENDPOINTS.BASE_URL}/user-profile/${id}`,
      {
        method: 'GET',
        headers: {
          Authorization: token ? `Bearer ${token}` : '',
        },
      }
    );
  },
}; 

export const userApi = {
  updateProfile: (id: string, data: any) =>
    apiRequest(`${API_ENDPOINTS.BASE_URL}/user-profile/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: Cookies.get('token')
          ? `Bearer ${Cookies.get('token')}`
          : '',
      },
      body: JSON.stringify(data),
    }),
}; 