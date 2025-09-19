// API Configuration
const API_BASE_URL = 'https://api.qaengineer.io';

// Auth Endpoints
export const API_ENDPOINTS = {
  BASE_URL: API_BASE_URL,
  // Auth endpoints
  AUTH: {
    REGISTER: `${API_BASE_URL}/user-auth/register`,
    LOGIN: `${API_BASE_URL}/user-auth/login`,
    VERIFY_EMAIL: `${API_BASE_URL}/user-auth/verify-email`,
    VERIFY_LOGIN_OTP: `${API_BASE_URL}/user-auth/verify-login-otp`,
    RESEND_VERIFICATION: `${API_BASE_URL}/user-auth/resend-verification`,
    FORGOT_PASSWORD: `${API_BASE_URL}/user-auth/forgot-password`,
    RESET_PASSWORD: `${API_BASE_URL}/user-auth/reset-password`,
  },
  UPLOAD: {
    UPLOAD_FILE: `${API_BASE_URL}/upload/uploadFile`,
  }
};

// API Headers
export const API_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
};

// Environment
export const ENV = {
  IS_DEVELOPMENT: process.env.NODE_ENV === 'development',
  IS_PRODUCTION: process.env.NODE_ENV === 'production',
};

// Local Storage Keys
export const STORAGE_KEYS = {
  USER_EMAIL: 'userEmail',
  OTP_REFERENCE: 'otpRef',
  ADMIN_TOKEN: 'adminToken',
  IS_CODE_SENT: 'isCodeSent',
  LOGIN_EMAIL: 'loginEmail',
}; 