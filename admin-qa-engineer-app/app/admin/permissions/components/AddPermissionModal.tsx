'use client';

import { useState, useEffect } from 'react';

interface Permission {
  id: string;
  name: string;
  description: string;
  roles: string[];
}

interface AddPermissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (permissionData: any) => Promise<void>;
  availableRoles: string[];
  availableModules: string[];
  onRoleChange?: (roleName: string) => void;
}

const AddPermissionModal = ({ isOpen, onClose, onSave, availableRoles, availableModules, onRoleChange }: AddPermissionModalProps) => {
  const [permissionName, setPermissionName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [search, setSearch] = useState('');
  const [selectedModules, setSelectedModules] = useState<Record<string, boolean>>({});
  const [selectedActions, setSelectedActions] = useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setPermissionName('');
      setDescription('');
      setSelectedRole('');
      setSearch('');
      setSelectedModules({});
      setSelectedActions({});
      setSelectedPermissions([]);
      setError('');
    }
  }, [isOpen]);

  // Filter modules based on search and role
  const filteredModules = availableModules
    .filter(module => {
      // Filter by search text
      const matchesSearch = module.toLowerCase().includes(search.toLowerCase());
      
      // Filter by role - only show relevant modules for Interviewer role
      if (selectedRole === 'INTERVIEWER') {
        return matchesSearch && module === 'Interviewer';
      }
      
      // For other roles, show all modules
      return matchesSearch;
    });

  // Get actions for a module
  const getActionsForModule = (module: string) => {
    return ['create', 'view', 'update', 'delete'];
  };

  // Toggle module selection
  const toggleModule = (moduleName: string) => {
    const isCurrentlySelected = selectedModules[moduleName] || false;
    const newSelectedState = !isCurrentlySelected;
    
    setSelectedModules(prev => ({
      ...prev,
      [moduleName]: newSelectedState
    }));

    // When selecting a module, select all its actions
    const actions = getActionsForModule(moduleName);
    
    if (newSelectedState) {
      // Module is being selected, add all actions
      setSelectedActions(prev => ({
        ...prev,
        [moduleName]: actions
      }));
    } else {
      // Module is being deselected, remove all actions
      setSelectedActions(prev => {
        const newActions = { ...prev };
        delete newActions[moduleName];
        return newActions;
      });
    }
  };

  // Toggle action selection
  const toggleAction = (module: string, action: string) => {
    const currentActions = selectedActions[module] || [];
    const actionExists = currentActions.includes(action);
    
    let newActions;
    if (actionExists) {
      // Remove the action
      newActions = currentActions.filter(a => a !== action);
    } else {
      // Add the action
      newActions = [...currentActions, action];
    }
    
    // Update selected actions
    setSelectedActions(prev => ({
      ...prev,
      [module]: newActions
    }));
    
    // If all actions are removed, deselect the module
    if (newActions.length === 0) {
      setSelectedModules(prev => ({
        ...prev,
        [module]: false
      }));
    } else if (!selectedModules[module]) {
      // If any action is selected but module is not, select the module
      setSelectedModules(prev => ({
        ...prev,
        [module]: true
      }));
    }
  };

  // Check if an action is selected
  const isActionSelected = (module: string, action: string) => {
    const actions = selectedActions[module] || [];
    return actions.includes(action);
  };

  // Update selected permissions when modules change
  useEffect(() => {
    const permissions: string[] = [];
    
    Object.entries(selectedActions).forEach(([module, actions]) => {
      if (module !== 'All' && actions.length > 0) {
        // Format permissions as module_action (e.g., user_management_create)
        const moduleKey = module.toLowerCase().replace(/\s+/g, '_');
        
        // Add each selected action
        actions.forEach(action => {
          permissions.push(`${moduleKey}_${action}`);
        });
      }
    });
    
    setSelectedPermissions(permissions);
  }, [selectedModules, selectedActions]);

  // Update to call onRoleChange when role selection changes
  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRole = e.target.value;
    setSelectedRole(newRole);
    
    // Call the parent's onRoleChange handler if provided
    if (onRoleChange && newRole) {
      onRoleChange(newRole);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    
    try {
      // Validate form
      if (!permissionName.trim()) {
        throw new Error('Permission name is required');
      }
      
      if (!selectedRole) {
        throw new Error('Role is required');
      }
      
      if (!description.trim()) {
        throw new Error('Description is required');
      }
      
      if (selectedPermissions.length === 0) {
        throw new Error('At least one permission must be selected');
      }
      
      // Collect permissions by module for API format
      const moduleActions: Record<string, string[]> = {};
      
      selectedPermissions.forEach(perm => {
        const parts = perm.split('_');
        const action = parts.pop() || '';
        const moduleName = parts.join('_').replace(/_/g, ' ');
        
        if (!moduleActions[moduleName]) {
          moduleActions[moduleName] = [];
        }
        
        if (!moduleActions[moduleName].includes(action)) {
          moduleActions[moduleName].push(action);
        }
      });
      
      // Convert to the required permissionData format
      const permissionData = Object.entries(moduleActions).map(([moduleName, actions]) => ({
        moduleName,
        action: actions
      }));
      
      // Create permission data
      const formattedData = {
        name: permissionName.trim(),
        role: selectedRole,
        description: description.trim(),
        permissions: selectedPermissions,
        permissionData,
        status: 'Active' // Explicitly set status to Active by default
      };
      
      await onSave(formattedData);
      onClose();
    } catch (error) {
      console.error('Error saving permission:', error);
      setError(error instanceof Error ? error.message : 'Failed to save permission');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] 
      overflow-y-auto">
        <div className="flex justify-between items-center p-4 sm:p-6 border-b border-gray-700">
          <h2 className="text-xl sm:text-2xl font-bold text-blue-400">Add Permission</h2>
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
        
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 sm:space-y-6">
          {error && (
            <div className="bg-red-900/30 border border-red-500 text-red-400 px-3 py-2 sm:px-4 sm:py-3 rounded text-xs sm:text-sm">
              {error}
            </div>
          )}
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            {/* Left column */}
            <div className="space-y-4">
              <div>
                <label htmlFor="permissionName" className="block text-xs sm:text-sm font-medium text-gray-300">
                  Permission Name<span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="permissionName"
                  value={permissionName}
                  onChange={(e) => setPermissionName(e.target.value)}
                  placeholder="Add Permission Name"
                  className="mt-1 block w-full px-3 py-2 sm:px-4 sm:py-3 bg-[#2d3748] border border-gray-600 rounded-md text-white text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
              
              <div>
                <label htmlFor="role" className="block text-xs sm:text-sm font-medium text-gray-300">
                  Role<span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    id="role"
                    value={selectedRole}
                    onChange={handleRoleChange}
                    className="w-full px-3 py-2 bg-[#2d3748] border border-gray-700 rounded-md text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer"
                  >
                    <option value="">Select Role</option>
                    {availableRoles.map((role) => (
                      <option key={role} value={role}>{role}</option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                    <svg className="h-4 w-4 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
                <p className="mt-1 text-xs text-gray-400">
                  Permissions will be assigned to this role
                </p>
              </div>
              
              <div>
                <label htmlFor="description" className="block text-xs sm:text-sm font-medium text-gray-300">
                  Description<span className="text-red-500">*</span>
                </label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter Description"
                  rows={3}
                  className="mt-1 block w-full px-3 py-2 sm:px-4 sm:py-3 bg-[#2d3748] border border-gray-600 rounded-md text-white text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
            </div>
            
            {/* Right column - Configure section */}
            <div className="border-t pt-4 sm:border-t-0 sm:border-l sm:pl-6 sm:pt-0 border-gray-700">
              <h3 className="text-xs sm:text-sm font-medium text-gray-300 mb-3">Module Selection</h3>
              
              <div className="relative mb-4">
                <input
                  type="search"
                  placeholder="Search modules"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pr-10 block w-full px-3 py-2 sm:px-4 sm:py-3 bg-[#2d3748] border border-gray-600 rounded-md text-white text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <svg className="h-4 w-4 sm:h-5 sm:w-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
              
              <div className="border border-gray-700 rounded-md h-64 overflow-y-auto p-2 bg-[#2d3748]">
                {filteredModules.map((module) => (
                  <div key={module} className="mb-4">
                    <label className="inline-flex items-center">
                      <input
                        type="checkbox"
                        checked={selectedModules[module] || false}
                        onChange={() => toggleModule(module)}
                        className="h-4 w-4 text-blue-600 bg-gray-700 border-gray-500 rounded focus:ring-blue-500 focus:ring-offset-gray-800"
                      />
                      <span className="ml-2 text-xs sm:text-sm text-gray-300 font-medium">{module}</span>
                    </label>
                    
                    {selectedModules[module] && (
                      <div className="ml-6 mt-2 space-y-2">
                            <label className="inline-flex items-center block">
                              <input
                                type="checkbox"
                                checked={isActionSelected(module, 'create')}
                                onChange={() => toggleAction(module, 'create')}
                                className="h-3 w-3 text-blue-600 bg-gray-700 border-gray-500 rounded focus:ring-blue-500 focus:ring-offset-gray-800"
                              />
                              <span className="ml-2 text-xs text-gray-400">Create</span>
                            </label>
                            <label className="inline-flex items-center block">
                              <input
                                type="checkbox"
                                checked={isActionSelected(module, 'view')}
                                onChange={() => toggleAction(module, 'view')}
                                className="h-3 w-3 text-blue-600 bg-gray-700 border-gray-500 rounded focus:ring-blue-500 focus:ring-offset-gray-800"
                              />
                              <span className="ml-2 text-xs text-gray-400">View</span>
                            </label>
                            <label className="inline-flex items-center block">
                              <input
                                type="checkbox"
                                checked={isActionSelected(module, 'update')}
                                onChange={() => toggleAction(module, 'update')}
                                className="h-3 w-3 text-blue-600 bg-gray-700 border-gray-500 rounded focus:ring-blue-500 focus:ring-offset-gray-800"
                              />
                              <span className="ml-2 text-xs text-gray-400">Update</span>
                            </label>
                            <label className="inline-flex items-center block">
                              <input
                                type="checkbox"
                                checked={isActionSelected(module, 'delete')}
                                onChange={() => toggleAction(module, 'delete')}
                                className="h-3 w-3 text-blue-600 bg-gray-700 border-gray-500 rounded focus:ring-blue-500 focus:ring-offset-gray-800"
                              />
                              <span className="ml-2 text-xs text-gray-400">Delete</span>
                            </label>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* Selected permissions */}
          <div className="mt-6">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-xs sm:text-sm font-medium text-gray-300">Selected Permissions</h3>
              <span className="text-xs text-gray-400">{selectedPermissions.length} permissions selected</span>
            </div>
            <div className="border border-gray-700 rounded-md p-3 min-h-10 text-xs sm:text-sm text-gray-400 bg-[#2d3748]">
              {selectedPermissions.length > 0 ? (
                <ul className="list-disc pl-5 space-y-1">
                  {selectedPermissions.map(permission => (
                    <li key={permission}>
                      <span className="text-blue-400">
                        {permission}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No permissions selected</p>
              )}
            </div>
          </div>
          
          <div className="mt-8 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-600 text-gray-300 rounded-md hover:bg-gray-700 font-medium text-sm cursor-pointer"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium flex items-center justify-center text-sm cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </>
              ) : (
                'Save'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddPermissionModal; 