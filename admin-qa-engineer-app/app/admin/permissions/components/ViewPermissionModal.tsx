'use client';

import { useState, useEffect, useRef } from 'react';
import * as permissionApi from '../../../lib/permissionApi';

interface ViewPermissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  permissionGroupId: string;
}

const ViewPermissionModal = ({ 
  isOpen, 
  onClose,
  permissionGroupId 
}: ViewPermissionModalProps) => {
  const [permissionGroup, setPermissionGroup] = useState<permissionApi.PermissionGroup | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  // Add useRef to prevent duplicate API calls
  const isFetchingRef = useRef(false);
  const permissionGroupIdRef = useRef<string | null>(null);

  // Fetch permission group data when modal opens
  useEffect(() => {
    // Only fetch when the modal is open and we have a valid ID
    if (isOpen && permissionGroupId && 
        (!permissionGroup || permissionGroupId !== permissionGroupIdRef.current)) {
      fetchPermissionGroup();
    }
  }, [isOpen, permissionGroupId]);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setPermissionGroup(null);
      permissionGroupIdRef.current = null;
    }
  }, [isOpen]);

  // Fetch permission group by ID
  const fetchPermissionGroup = async () => {
    if (!permissionGroupId || isFetchingRef.current) return;
    
    isFetchingRef.current = true;
    setIsLoading(true);
    setError('');
    
    try {
      // Store the current ID being fetched
      permissionGroupIdRef.current = permissionGroupId;
      
      // Add cache control to the fetch response
      const cacheKey = `permission-group-${permissionGroupId}`;
      const cachedData = sessionStorage.getItem(cacheKey);
      
      let group;
      if (cachedData) {
        // Use cached data if available
        group = JSON.parse(cachedData);
      } else {
        // Get permission group details from API
        group = await permissionApi.fetchPermissionGroup(permissionGroupId);
        
        // Cache the result
        sessionStorage.setItem(cacheKey, JSON.stringify(group));
      }
      
      setPermissionGroup(group);
      setIsLoading(false);
    } catch (error) {
      console.error(`Error fetching permission group ${permissionGroupId}:`, error);
      setError(error instanceof Error ? error.message : 'Failed to load permission group');
      setIsLoading(false);
    } finally {
      isFetchingRef.current = false;
    }
  };

  // Helper function to determine if status is enabled
  const isStatusEnabled = (status: string): boolean => {
    return status === 'Active' || status === 'ENABLED';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-[#1e2a3b] rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-4 sm:p-6 border-b border-gray-700">
          <h2 className="text-xl sm:text-2xl font-bold text-blue-400">View Permission</h2>
          <button 
            onClick={onClose} 
            className="text-gray-400 hover:text-blue-400 cursor-pointer"
            aria-label="Close"
          >
            <svg className="h-5 w-5 sm:h-6 sm:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {isLoading ? (
          <div className="p-4 sm:p-6 flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        ) : error ? (
          <div className="p-4 sm:p-6">
            <div className="bg-red-900/30 border border-red-500 text-red-400 px-4 py-3 rounded text-sm">
              {error}
            </div>
          </div>
        ) : permissionGroup ? (
          <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
              <div className="col-span-3">
                <label className="block text-sm font-medium text-gray-300 mb-1">Permission Name</label>
                <div className="w-full px-3 py-2 bg-[#2d3748] border border-gray-700 rounded-md text-white text-sm">
                  {permissionGroup.name}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Role</label>
                <div className="w-full px-3 py-2 bg-[#2d3748] border border-gray-700 rounded-md text-white text-sm">
                  {permissionGroup.role || '-'}
                </div>
              </div>
              
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
                <div className="w-full px-3 py-2 bg-[#2d3748] border border-gray-700 rounded-md text-white text-sm">
                  {permissionGroup.description}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Status</label>
                <div className="w-full px-3 py-2">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    isStatusEnabled(permissionGroup.status)
                      ? 'bg-green-900/30 text-green-500 border border-green-600' 
                      : 'bg-red-900/30 text-red-500 border border-red-600'
                  }`}>
                    {isStatusEnabled(permissionGroup.status) ? 'ENABLED' : 'DISABLED'}
                  </span>
                </div>
              </div>
              
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-1">Last Updated</label>
                <div className="w-full px-3 py-2 bg-[#2d3748] border border-gray-700 rounded-md text-white text-sm">
                  {permissionGroup.updatedAt ? new Date(permissionGroup.updatedAt).toLocaleString() : '-'}
                  {permissionGroup.updatedBy ? ` by ${permissionGroup.updatedBy}` : ''}
                </div>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Modules & Permissions</label>
              <div className="bg-[#2d3748] rounded-lg border border-gray-700 overflow-hidden">
                {permissionGroup.permissionData ? (
                  permissionGroup.permissionData.map((permData, index) => (
                    <div key={index} className="border-b border-gray-700 last:border-b-0">
                      <div className="px-4 py-3">
                        <div className="font-medium text-white">{permData.moduleName}</div>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {permData.action.map(action => (
                            <span key={action} className="px-2 py-1 bg-[#374151] text-xs text-gray-300 rounded">
                              {action.charAt(0).toUpperCase() + action.slice(1)}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))
                ) : permissionGroup.modules ? (
                  Object.entries(permissionGroup.modules).map(([moduleName, actions], index) => (
                    <div key={index} className="border-b border-gray-700 last:border-b-0">
                      <div className="px-4 py-3">
                        <div className="font-medium text-white">{moduleName}</div>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {(actions as string[]).map(action => (
                            <span key={action} className="px-2 py-1 bg-[#374151] text-xs text-gray-300 rounded">
                              {action.charAt(0).toUpperCase() + action.slice(1)}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-4 text-center text-gray-500">No permission data available</div>
                )}
              </div>
            </div>
            
            <div className="pt-4 flex justify-end">
              <button
                type="button"
                className="px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white text-sm hover:bg-gray-600 transition-colors cursor-pointer"
                onClick={onClose}
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <div className="p-4 sm:p-6 text-center text-gray-400">
            Permission group not found
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewPermissionModal; 