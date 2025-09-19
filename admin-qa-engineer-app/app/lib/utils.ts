import Cookies from "js-cookie";
/**
 * Utility functions for API calls
 */

/**
 * Gets the base API URL from environment variables
 */
export const getApiUrl = (): string => {
  // Use the environment variable for API URL
  return process.env.NEXT_PUBLIC_API_URL || "https://api.qaengineer.io";
};

/**
 * Gets the authentication token from local storage
 */
export const getAuthToken = (): string | null => {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return Cookies.get("authToken") || null;
  } catch (error) {
    console.error("Error accessing localStorage:", error);
    return null;
  }
};

/**
 * Detects if the application is running in React StrictMode (development)
 * which causes components to mount, unmount, and remount
 */
export const isStrictMode = (): boolean => {
  // This is a heuristic to detect strict mode
  // In development, React 18 in strict mode will render components twice
  return process.env.NODE_ENV === "development";
};

/**
 * Logs with a prefix to easily identify logs in the console
 */
export const debugLog = (message: string, ...args: any[]): void => {
  if (process.env.NODE_ENV === "development") {
  }
};

/**
 * Builds URLSearchParams for pagination, sorting, filtering, and search
 * @param options Object containing skip, take, status, search, sorting
 */
export function buildQueryParams(options: {
  skip?: number;
  take?: number;
  status?: string;
  search?: string;
  sorting?: { id: string; desc: boolean }[];
  include?: string | string[];
  orderBy?: string;
  [key: string]: any;
}): URLSearchParams {
  const params = new URLSearchParams();
  if (typeof options.skip === "number")
    params.append("skip", options.skip.toString());
  if (typeof options.take === "number")
    params.append("take", options.take.toString());
  if (options.status && options.status !== "all")
    params.append("status", options.status);
  if (options.search) params.append("search", options.search);
  if (options.sorting && options.sorting.length > 0) {
    params.append(
      "orderBy",
      `${options.sorting[0].id}|${options.sorting[0].desc ? "desc" : "asc"}`
    );
  } else {
    // Default sorting: createdAt desc
    params.append("orderBy", options.orderBy || "createdAt|desc");
  }
  if (options.include) {
    if (Array.isArray(options.include)) {
      options.include.forEach((val) => params.append("include", val));
    } else {
      params.append("include", options.include);
    }
  }
  // Append any additional parameters not already handled
  const handledKeys = [
    "skip",
    "take",
    "status",
    "search",
    "sorting",
    "include",
    "orderBy",
  ];
  Object.keys(options).forEach((key) => {
    if (!handledKeys.includes(key) && options[key] !== undefined) {
      params.append(key, String(options[key]));
    }
  });
  return params;
}

export const formatSpecialization = (specialization: string): string => {
  return specialization
    .replace(/_/g, " ")
    .replace(
      /\b\w+\b/g,
      (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    );
};

export const getStatusLabel = (status: string, rejectionType?: string) => {
  switch (status) {
    case "UNDER_REVIEW":
      return "Under Review";
    case "APPROVED":
      return "Approved for Interview";
    case "IN_INTERVIEW":
      return "Interview Scheduled";
    case "HIRED":
      return "Hired";
    case "ON_BOARDED":
      return "ON_BOARDED";
    case "REJECTED":
      if (rejectionType === "INTERVIEW") {
        return "Rejected (Interview)";
      } else if (rejectionType === "APPLICATION") {
        return "Rejected (Application)";
      }
      return "Rejected";
    default:
      return status;
  }
};

export const getStatusColor = (status: string) => {
  switch (status) {
    case "UNDER_REVIEW":
      return "bg-yellow-900/30 text-yellow-400";
    case "APPROVED":
      return "bg-green-900/30 text-green-400";
    case "IN_INTERVIEW":
      return "bg-blue-900/30 text-blue-400";
    case "HIRED":
      return "bg-purple-900/30 text-purple-400";
    case "ON_BOARDED":
      return "bg-purple-900/30 text-purple-400";
    case "REJECTED":
      return "bg-red-900/30 text-red-400";
    default:
      return "bg-gray-900/30 text-gray-400";
  }
};
