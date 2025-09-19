import Cookies from "js-cookie";
// Permission API utilities

// Interfaces
export interface Permission {
  id: string;
  name: string;
  description: string;
  roles: string[];
}

export interface PermissionGroup {
  id: string;
  name: string;
  description: string;
  modules?: Record<string, string[]>;
  updatedBy?: string;
  updatedAt?: string;
  status: 'ENABLED' | 'DISABLED';
  role?: string;
  permissionData?: Array<{
    moduleName: string;
    action: string[];
  }>;
}

export interface Module {
  name: string;
  permissions: string[];
}

// Mock data for development
const MOCK_PERMISSION_GROUPS: PermissionGroup[] = [
  {
    id: '1',
    name: 'Super Admin Permission',
    description: 'Full access to all modules',
    status: 'ENABLED',
    role: 'SUPER_ADMIN',
    permissionData: [
      {
        moduleName: 'User Management',
        action: ['create', 'view', 'update', 'delete']
      },
      {
        moduleName: 'Permission Management',
        action: ['create', 'view', 'update', 'delete']
      }
    ]
  },
  {
    id: '2',
    name: 'Admin Permission',
    description: 'Admin access to most modules',
    status: 'ENABLED',
    role: 'ADMIN',
    permissionData: [
      {
        moduleName: 'User Management',
        action: ['view', 'update']
      },
      {
        moduleName: 'Permission Management',
        action: ['view']
      }
    ]
  },
  {
    id: '3',
    name: 'Interviewer Permission',
    description: 'Limited access for interviewers',
    status: 'ENABLED',
    role: 'INTERVIEWER',
    permissionData: [
      {
        moduleName: 'Interviewer',
        action: ['view', 'update']
      }
    ]
  }
];

// Mock modules data
const MOCK_MODULES: Module[] = [
  {
    name: 'User Management',
    permissions: ['create', 'view', 'update', 'delete']
  },
  {
    name: 'Permission Management',
    permissions: ['create', 'view', 'update', 'delete']
  },
  {
    name: 'Interviewer',
    permissions: ['create', 'view', 'update', 'delete']
  }
];

// Cache storage
let permissionGroupsCache: {
  data: PermissionGroup[];
  timestamp: number;
} | null = null;

// Increase cache expiration time to reduce API calls
const CACHE_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes cache expiry

// Track if a request is in progress to prevent duplicate calls
let inProgressPermissionGroupsRequest: Promise<PermissionGroup[]> | null = null;

// Helper to get the API URL
export const getApiUrl = (): string => {
  // Check for environment variable
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  
  // Try to detect API URL from current location
  if (typeof window !== 'undefined') {
    // Check if we're on localhost
    if (window.location.hostname === 'localhost') {
      return 'http://localhost:3001/api'; // Fallback to common port for API
    }
    
    // Otherwise use current origin with /api path
    return `${window.location.origin}/api`;
  }
  
  // Final fallback
  return '/api';
};

// Helper to get auth token
export const getAuthToken = (): string | null => {
  if (typeof window === 'undefined') {
    return null; // Server-side, can't access localStorage
  }
  
  // First try localStorage
  const token = Cookies.get('authToken');
  if (token) return token;
  
  // Then try sessionStorage
  const sessionToken = sessionStorage.getItem('authToken');
  if (sessionToken) return sessionToken;
  
  // Try to get from cookie
  const cookies = document.cookie.split(';');
  for (const cookie of cookies) {
    const [name, value] = cookie.trim().split('=');
    if (name === 'authToken' || name === 'token') {
      return value;
    }
  }
  
  // Default token for development (REMOVE IN PRODUCTION)
  const devToken = process.env.NEXT_PUBLIC_DEV_TOKEN;
  if (devToken) return devToken;
  
  return null;
};

// Explicitly clear the permission groups cache
export const clearPermissionGroupsCache = (): void => {
  permissionGroupsCache = null;
  
  // Also clear from sessionStorage
  if (typeof window !== 'undefined') {
    try {
      sessionStorage.removeItem('permissionGroupsCache');
      
      // Clear any individual permission group caches as well
      const keys = Object.keys(sessionStorage);
      keys.forEach(key => {
        if (key.startsWith('permission-group-')) {
          sessionStorage.removeItem(key);
        }
      });
    } catch (error) {
      console.error('Error clearing permission cache from sessionStorage:', error);
    }
  }
  
  // Reset the in-progress request reference
  inProgressPermissionGroupsRequest = null;
};

// Fetch all permission groups
export const fetchPermissionGroups = async (): Promise<PermissionGroup[]> => {
  try {
    // Check if we have a valid cache
    const now = Date.now();
    
    // Try to use sessionStorage for persistent cache between page refreshes
    // if (typeof window !== 'undefined' && !permissionGroupsCache) {
    //   try {
    //     const cachedData = sessionStorage.getItem('permissionGroupsCache');
    //     if (cachedData) {
    //       const parsedCache = JSON.parse(cachedData);
    //       if ((now - parsedCache.timestamp) < CACHE_EXPIRY_MS) {
    //         permissionGroupsCache = parsedCache;
    //         return [...parsedCache.data]; // Return a copy to avoid reference issues
    //       } else {
    //         // Remove expired cache
    //         sessionStorage.removeItem('permissionGroupsCache');
    //       }
    //     }
    //   } catch (cacheError) {
    //     console.error('Error reading from sessionStorage cache:', cacheError);
    //   }
    // }
    
    // Check memory cache if sessionStorage cache wasn't available or was expired
    // if (permissionGroupsCache && (now - permissionGroupsCache.timestamp) < CACHE_EXPIRY_MS) {
    //   return [...permissionGroupsCache.data]; // Return a copy to avoid reference issues
    // }
    
    // If there's already a request in progress, return that promise
    // if (inProgressPermissionGroupsRequest) {
    //   return inProgressPermissionGroupsRequest;
    // }

    const authToken = getAuthToken();
    // if (!authToken) {
    //   console.warn('Authentication token not found, using mock data');
      
    //   // Cache the mock data
    //   const mockData = [...MOCK_PERMISSION_GROUPS];
    //   permissionGroupsCache = {
    //     data: mockData,
    //     timestamp: now
    //   };
      
    //   // Also cache in sessionStorage for persistence between refreshes
    //   if (typeof window !== 'undefined') {
    //     try {
    //       sessionStorage.setItem('permissionGroupsCache', JSON.stringify(permissionGroupsCache));
    //     } catch (error) {
    //       console.error('Error saving to sessionStorage:', error);
    //     }
    //   }
      
    //   return mockData; // Return a copy to avoid reference issues
    // }
    
    const baseApiUrl = getApiUrl();
    
    // Create the promise and store it
    inProgressPermissionGroupsRequest = (async () => {
      try {
        const response = await fetch(`${baseApiUrl}/admin-permission-group`, {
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
          console.error(`Failed to fetch permission groups (${response.status}): ${errorText}`);
          
          // Only use mock data in development
          // if (process.env.NODE_ENV === 'development') {
            
          //   // Cache the mock data
          //   const mockData = [...MOCK_PERMISSION_GROUPS];
          //   permissionGroupsCache = {
          //     data: mockData,
          //     timestamp: now
          //   };
            
          //   // Also cache in sessionStorage
          //   if (typeof window !== 'undefined') {
          //     try {
          //       sessionStorage.setItem('permissionGroupsCache', JSON.stringify(permissionGroupsCache));
          //     } catch (error) {
          //       console.error('Error saving to sessionStorage:', error);
          //     }
          //   }
            
          //   return mockData;
          // }
          throw new Error(`Failed to fetch permission groups: ${response.status} ${response.statusText}`);
        }
        
        const responseText = await response.text();
        let data;
        
        try {
          data = responseText ? JSON.parse(responseText) : null;
        } catch (parseError) {
          console.error('Error parsing response:', parseError);
          console.error('Raw response:', responseText);
          throw new Error('Invalid response format from server');
        }
        
        // Process the data as before
        let groups: PermissionGroup[] = [];
        
        if (Array.isArray(data)) {
          groups = data;
        } else if (data && typeof data === 'object') {
          if (data.data && Array.isArray(data.data)) {
            groups = data.data;
          } else if (data.results && Array.isArray(data.results)) {
            groups = data.results;
          } else if (data.permissions && Array.isArray(data.permissions)) {
            groups = data.permissions;
          } else if (data.permissionGroups && Array.isArray(data.permissionGroups)) {
            groups = data.permissionGroups;
          } else if (data.list && Array.isArray(data.list)) {
            groups = data.list;
          } else {
            groups = [data as PermissionGroup];
          }
        }
        
        // Update the cache
        permissionGroupsCache = {
          data: [...groups],
          timestamp: now
        };
        
        // Also cache in sessionStorage for persistence between refreshes
        if (typeof window !== 'undefined') {
          try {
            sessionStorage.setItem('permissionGroupsCache', JSON.stringify(permissionGroupsCache));
          } catch (error) {
            console.error('Error saving to sessionStorage:', error);
          }
        }
        
        return groups;
      } finally {
        // Clear the in-progress request reference
        inProgressPermissionGroupsRequest = null;
      }
    })();
    
    return inProgressPermissionGroupsRequest;
  } catch (error) {
    console.error('Error in fetchPermissionGroups:', error);
    inProgressPermissionGroupsRequest = null;
    
    // // Only use mock data in development
    // if (process.env.NODE_ENV === 'development') {
    //   return MOCK_PERMISSION_GROUPS;
    // }
    
    throw error;
  }
};

// Fetch a specific permission group
export const fetchPermissionGroup = async (id: string): Promise<PermissionGroup> => {
  try {
    const authToken = getAuthToken();
    if (!authToken) {
      console.warn('Authentication token not found, using mock data');
      // Find the matching permission group from mock data
      const mockGroup = MOCK_PERMISSION_GROUPS.find(group => group.id === id);
      if (mockGroup) {
        return mockGroup;
      }
      throw new Error('Permission group not found');
    }
    
    const baseApiUrl = getApiUrl();
    
    try {
      const response = await fetch(`${baseApiUrl}/admin-permission-group/${id}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`Failed to fetch permission group (${response.status}): ${errorText}`);
        
        // Only use mock data in development
        if (process.env.NODE_ENV === 'development') {
          const mockGroup = MOCK_PERMISSION_GROUPS.find(group => group.id === id);
          if (mockGroup) {
            return mockGroup;
          }
          throw new Error('Permission group not found in mock data');
        }
        
        throw new Error(`Failed to fetch permission group: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      return data;
    } catch (apiError) {
      console.error(`API error when fetching permission group ${id}:`, apiError);
      
      // Only use mock data in development
      if (process.env.NODE_ENV === 'development') {
        const mockGroup = MOCK_PERMISSION_GROUPS.find(group => group.id === id);
        if (mockGroup) {
          return mockGroup;
        }
        throw new Error('Permission group not found in mock data');
      }
      
      throw apiError;
    }
  } catch (error) {
    console.error(`Error in fetchPermissionGroup for ID ${id}:`, error);
    
    // Only use mock data in development
    if (process.env.NODE_ENV === 'development') {
      const mockGroup = MOCK_PERMISSION_GROUPS.find(group => group.id === id);
      if (mockGroup) {
        return mockGroup;
      }
    }
    
    throw error;
  }
};

// Create a new permission group
export const createPermissionGroup = async (data: any): Promise<PermissionGroup> => {
  try {
    const authToken = getAuthToken();
    if (!authToken) {
      console.warn('Authentication token not found, using mock data for permission creation');
      
      // Create a mock permission group for local development
      const mockId = Date.now().toString();
      
      // Ensure status is set to Active
      const newPermissionGroup: PermissionGroup = {
        id: mockId,
        name: data.name,
        description: data.description,
        role: data.role,
        permissionData: data.permissionData,
        status: 'ENABLED', // Always set to Active by default
        updatedAt: new Date().toISOString()
      };
      
      // Add to mock groups (this will be reset when the app refreshes)
      MOCK_PERMISSION_GROUPS.push(newPermissionGroup);
      
      return newPermissionGroup;
    }
    
    const baseApiUrl = getApiUrl();
    
    // Log the request payload for debugging
    
    const response = await fetch(`${baseApiUrl}/admin-permission-group`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to create permission group (${response.status}): ${errorText}`);
    }
    
    const responseData = await response.json();
    return responseData;
    
  } catch (error) {
    console.error('Error creating permission group:', error);
    throw error;
  }
};

// Update a permission group
export const updatePermissionGroup = async (id: string, data: any): Promise<PermissionGroup> => {
  try {
    const authToken = getAuthToken();
    if (!authToken) {
      throw new Error('Authentication token not found');
    }
    
    const baseApiUrl = getApiUrl();
    
    const response = await fetch(`${baseApiUrl}/admin-permission-group/${id}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache'
      },
      body: JSON.stringify(data),
      // Add cache control for fetch
      cache: 'no-store'
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to update permission group (${response.status}): ${errorText}`);
    }
    
    const responseData = await response.json();
    
    // Clear any cached permission group for this ID
    const cacheKey = `permission-group-${id}`;
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(cacheKey);
      sessionStorage.removeItem(`permission-group-${id}-edit`);
    }
    
    return responseData;
    
  } catch (error) {
    console.error(`Error updating permission group ${id}:`, error);
    throw error;
  }
};

// Toggle permission group status (enable/disable)
export const togglePermissionGroupStatus = async (id: string, status: 'ENABLED' | 'DISABLED'): Promise<PermissionGroup> => {
  try {
    const authToken = getAuthToken();
    if (!authToken) {
      console.warn('Authentication token not found, using mock data');
      
      // Mock status toggle for local development
      const mockGroup = MOCK_PERMISSION_GROUPS.find(group => group.id === id);
      if (mockGroup) {
        mockGroup.status = status;
        mockGroup.updatedAt = new Date().toISOString();
        return {...mockGroup};
      }
      throw new Error('Permission group not found');
    }
    
          const baseApiUrl = getApiUrl();
          const apiStatus = status === 'ENABLED' ? 'ENABLED' : 'DISABLED';
    
    const response = await fetch(`${baseApiUrl}/admin-permission-group/${id}/${apiStatus}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      console.error(`Failed to update status: ${response.status} ${response.statusText}`);
      throw new Error(`Failed to update permission group status: ${response.status}`);
    }
    
    const responseData = await response.json();
    
    // Ensure response has the correct internal status format
    if (responseData && responseData.status) {
      // Map from API response status to internal status format if needed
      if (responseData.status === 'ENABLED' || responseData.status === 'Active') {
        responseData.status = 'Active';
      } else if (responseData.status === 'DISABLED' || responseData.status === 'Inactive') {
        responseData.status = 'Inactive';
      }
    }
    
    return responseData;
    
  } catch (error) {
    console.error(`Error toggling permission group ${id} status:`, error);
    throw error;
  }
};

// Fetch available modules
export const fetchModules = async (): Promise<Module[]> => {
  try {
    // Always return mock modules data instead of making an API call
    return MOCK_MODULES;
  } catch (error) {
    console.error('Error fetching modules:', error);
    return MOCK_MODULES;
  }
};

// Fetch modules for a specific role
export const fetchModulesByRole = async (roleName: string, moduleName?: string): Promise<Module[]> => {
  try {
    const authToken = getAuthToken();
    if (!authToken) {
      console.warn('Authentication token not found, using mock data');
      // Filter mock modules based on role if needed
      return MOCK_MODULES;
    }
    
    const baseApiUrl = getApiUrl();
    
    try {
      const payload = {
        roleName: roleName,
        moduleName: moduleName || "string"
      };
      
      const response = await fetch(`${baseApiUrl}/admin-permission-group/modules`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`Failed to fetch modules (${response.status}): ${errorText}`);
        
        // Only use mock data in development
        if (process.env.NODE_ENV === 'development') {
          return MOCK_MODULES;
        }
        throw new Error(`Failed to fetch modules: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // Handle different response formats
      if (Array.isArray(data)) {
        return data;
      } else if (data && typeof data === 'object') {
        if (data.modules && Array.isArray(data.modules)) {
          return data.modules;
        } else if (data.data && Array.isArray(data.data)) {
          return data.data;
        }
      }
      
      return MOCK_MODULES;
    } catch (apiError) {
      console.error('API request failed:', apiError);
      
      // Only use mock data in development
      if (process.env.NODE_ENV === 'development') {
        return MOCK_MODULES;
      }
      
      throw apiError;
    }
  } catch (error) {
    console.error('Error fetching modules by role:', error);
    
    // Only use mock data in development
    if (process.env.NODE_ENV === 'development') {
      return MOCK_MODULES;
    }
    
    throw error;
  }
};

// Format permission data from form to API format
export const formatPermissionData = (data: any): any => {
  // Structure the data according to the required API format
  const permissionData: Array<{moduleName: string, action: string[]}> = [];
  
  // Collect permissions by module
  const moduleActions: Record<string, string[]> = {};
  
  data.permissions.forEach((perm: any) => {
    const parts = perm.id.split('_');
    const action = parts.pop() || '';
    const moduleName = parts.join('_').replace(/_/g, ' ');
    
    if (!moduleActions[moduleName]) {
      moduleActions[moduleName] = [];
    }
    
    if (!moduleActions[moduleName].includes(action)) {
      moduleActions[moduleName].push(action);
    }
  });
  
  // Convert to the required format
  Object.entries(moduleActions).forEach(([moduleName, actions]) => {
    permissionData.push({
      moduleName,
      action: actions
    });
  });
  
  return {
    name: data.name || data.permissionName,
    role: data.role || data.selectedRole,
    description: data.description,
    permissions: data.permissions.map((p: any) => p.id),
    permissionData
  };
}; 