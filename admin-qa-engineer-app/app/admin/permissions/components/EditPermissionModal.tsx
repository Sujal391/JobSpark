"use client";

import { useState, useEffect, useRef } from "react";
import * as permissionApi from "../../../lib/permissionApi";

interface Permission {
  id: string;
  name: string;
  description: string;
  roles: string[];
}

interface EditPermissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (id: string, permissionData: any) => Promise<void>;
  availableRoles: string[];
  availableModules: string[];
  permissionGroupId: string;
  onRoleChange?: (roleName: string) => void;
}

const EditPermissionModal = ({
  isOpen,
  onClose,
  onSave,
  availableRoles,
  availableModules,
  permissionGroupId,
  onRoleChange,
}: EditPermissionModalProps) => {
  const [permissionName, setPermissionName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [search, setSearch] = useState("");
  const [selectedModules, setSelectedModules] = useState<
    Record<string, boolean>
  >({});
  const [selectedActions, setSelectedActions] = useState<
    Record<string, string[]>
  >({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [dataLoaded, setDataLoaded] = useState(false);

  // Add useRef to prevent duplicate API calls
  const isFetchingRef = useRef(false);
  const permissionGroupIdRef = useRef<string | null>(null);

  // Fetch permission group data when modal opens
  useEffect(() => {
    if (
      isOpen &&
      permissionGroupId &&
      !dataLoaded &&
      permissionGroupId !== permissionGroupIdRef.current
    ) {
      fetchPermissionGroup();
    }
  }, [isOpen, permissionGroupId, dataLoaded]);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setDataLoaded(false);
      permissionGroupIdRef.current = null;
    }
  }, [isOpen]);

  // Fetch permission group by ID
  const fetchPermissionGroup = async () => {
    if (!permissionGroupId || isFetchingRef.current) return;

    isFetchingRef.current = true;
    setIsLoading(true);
    setError("");

    try {
      // Store the current ID being fetched
      permissionGroupIdRef.current = permissionGroupId;

      // Add cache control to the fetch response
      const cacheKey = `permission-group-${permissionGroupId}-edit`;
      const cachedData = sessionStorage.getItem(cacheKey);

      let permissionGroup;
      if (cachedData) {
        // Use cached data if available
        permissionGroup = JSON.parse(cachedData);
      } else {
        // Get permission group details
        permissionGroup = await permissionApi.fetchPermissionGroup(
          permissionGroupId
        );

        // Cache the result
        sessionStorage.setItem(cacheKey, JSON.stringify(permissionGroup));
      }

      // Set form data
      setPermissionName(permissionGroup.name || "");
      setDescription(permissionGroup.description || "");
      setSelectedRole(permissionGroup.role || "");

      // Initialize selected modules and actions
      const moduleSelections: Record<string, boolean> = {};
      const actionSelections: Record<string, string[]> = {};

      // Handle permissionData format
      if (permissionGroup.permissionData) {
        permissionGroup.permissionData.forEach((permData: any) => {
          const moduleName = permData.moduleName;
          const actions = permData.action || [];

          moduleSelections[moduleName] = true;
          actionSelections[moduleName] = actions;
        });
      }
      // Handle modules format
      else if (permissionGroup.modules) {
        Object.entries(permissionGroup.modules).forEach(
          ([moduleName, actions]) => {
            moduleSelections[moduleName] = true;
            actionSelections[moduleName] = actions as string[];
          }
        );
      }

      setSelectedModules(moduleSelections);
      setSelectedActions(actionSelections);
      setDataLoaded(true);
      setIsLoading(false);
    } catch (error) {
      console.error(
        `Error fetching permission group ${permissionGroupId}:`,
        error
      );
      setError(
        error instanceof Error
          ? error.message
          : "Failed to load permission group"
      );
      setIsLoading(false);
    } finally {
      isFetchingRef.current = false;
    }
  };

  // Filter modules based on search and role
  const filteredModules = availableModules.filter((module) => {
    // Filter by search text
    const matchesSearch = module.toLowerCase().includes(search.toLowerCase());

    // Filter by role - only show relevant modules for Interviewer role
    if (selectedRole === "INTERVIEWER") {
      return matchesSearch && module === "Interviewer";
    }

    // For other roles, show all modules
    return matchesSearch;
  });

  // Get actions for a module
  const getActionsForModule = (module: string) => {
    return ["create", "view", "update", "delete"];
  };

  // Toggle module selection
  const toggleModule = (moduleName: string) => {
    const isCurrentlySelected = selectedModules[moduleName] || false;
    const newSelectedState = !isCurrentlySelected;

    setSelectedModules((prev) => ({
      ...prev,
      [moduleName]: newSelectedState,
    }));

    // When selecting a module, select all its actions
    const actions = getActionsForModule(moduleName);

    if (newSelectedState) {
      // Module is being selected, add all actions
      setSelectedActions((prev) => ({
        ...prev,
        [moduleName]: actions,
      }));
    } else {
      // Module is being deselected, remove all actions
      setSelectedActions((prev) => {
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
      newActions = currentActions.filter((a) => a !== action);
    } else {
      // Add the action
      newActions = [...currentActions, action];
    }

    // Update selected actions
    setSelectedActions((prev) => ({
      ...prev,
      [module]: newActions,
    }));

    // If all actions are removed, deselect the module
    if (newActions.length === 0) {
      setSelectedModules((prev) => ({
        ...prev,
        [module]: false,
      }));
    } else if (!selectedModules[module]) {
      // If any action is selected but module is not, select the module
      setSelectedModules((prev) => ({
        ...prev,
        [module]: true,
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
      if (actions.length > 0) {
        // Format permissions as module_action (e.g., user_management_create)
        const moduleKey = module.toLowerCase().replace(/\s+/g, "_");

        // Add each selected action
        actions.forEach((action) => {
          permissions.push(`${moduleKey}_${action}`);
        });
      }
    });

    setSelectedPermissions(permissions);
  }, [selectedModules, selectedActions]);

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRole = e.target.value;
    setSelectedRole(newRole);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Prevent duplicate submissions
    if (isSubmitting) {
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      // Validate form
      if (!permissionName.trim()) {
        throw new Error("Permission name is required");
      }

      if (!selectedRole) {
        throw new Error("Role is required");
      }

      if (!description.trim()) {
        throw new Error("Description is required");
      }

      if (selectedPermissions.length === 0) {
        throw new Error("At least one permission must be selected");
      }

      // Collect permissions by module for API format
      const moduleActions: Record<string, string[]> = {};

      selectedPermissions.forEach((perm) => {
        const parts = perm.split("_");
        const action = parts.pop() || "";
        const moduleName = parts.join("_").replace(/_/g, " ");

        if (!moduleActions[moduleName]) {
          moduleActions[moduleName] = [];
        }

        if (!moduleActions[moduleName].includes(action)) {
          moduleActions[moduleName].push(action);
        }
      });

      // Format data for API
      const permissionData = {
        name: permissionName,
        role: selectedRole,
        description,
        permissions: selectedPermissions,
        permissionData: Object.entries(moduleActions).map(
          ([moduleName, actions]) => ({
            moduleName,
            action: actions,
          })
        ),
      };

      // Call onSave with permission group ID and data
      await onSave(permissionGroupId, permissionData);
      onClose();
    } catch (error) {
      console.error("Error updating permission:", error);
      setError(
        error instanceof Error ? error.message : "Failed to update permission"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  useEffect(() => {
    if (onRoleChange && selectedRole) {
      onRoleChange(selectedRole);
    }
  }, [selectedRole]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-[#1e2a3b] rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-4 sm:p-6 border-b border-gray-700">
          <h2 className="text-xl sm:text-2xl font-bold text-blue-400">
            Edit Permission
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-blue-400 cursor-pointer"
            aria-label="Close"
          >
            <svg
              className="h-5 w-5 sm:h-6 sm:w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {isLoading ? (
          <div className="p-4 sm:p-6 flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="p-4 sm:p-6 space-y-4 sm:space-y-6"
          >
            {error && (
              <div className="bg-red-900/30 border border-red-500 text-red-400 px-4 py-3 rounded text-sm">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
              <div className="col-span-3">
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Permission Name
                </label>
                <input
                  type="text"
                  value={permissionName}
                  onChange={(e) => setPermissionName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#2d3748] border border-gray-700 rounded-md text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter permission name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Role
                </label>
                <select
                  value={selectedRole}
                  onChange={handleRoleChange}
                  className="w-full px-3 py-2 bg-[#2d3748] border border-gray-700 rounded-md text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                >
                  <option value="">Select Role</option>
                  {availableRoles.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-[#2d3748] border border-gray-700 rounded-md text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter permission description"
                />
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Modules & Permissions
              </label>

              <div className="mb-4">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search modules..."
                  className="w-full px-3 py-2 bg-[#2d3748] border border-gray-700 rounded-md text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {filteredModules.length > 0 ? (
                <div className="bg-[#2d3748] rounded-lg border border-gray-700 overflow-hidden">
                  {filteredModules.map((module) => (
                    <div
                      key={module}
                      className="border-b border-gray-700 last:border-b-0"
                    >
                      <div
                        className="px-4 py-3 cursor-pointer hover:bg-gray-700"
                        onClick={() => toggleModule(module)}
                      >
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            checked={selectedModules[module] || false}
                            onChange={() => toggleModule(module)}
                            className="h-4 w-4 text-blue-600 bg-gray-700 border-gray-500 rounded focus:ring-blue-500 focus:ring-offset-gray-800"
                          />
                          <span className="ml-2 text-white font-medium">
                            {module}
                          </span>
                        </div>
                      </div>

                      {selectedModules[module] && (
                        <div className="px-4 py-2 pl-10 bg-[#374151]">
                          <div className="text-xs text-gray-400 mb-2">
                            Select permissions for this module:
                          </div>
                          <div className="flex flex-wrap gap-4">
                            {getActionsForModule(module).map((action) => (
                              <label
                                key={action}
                                className="inline-flex items-center block"
                              >
                                <input
                                  type="checkbox"
                                  checked={isActionSelected(module, action)}
                                  onChange={() => toggleAction(module, action)}
                                  className="h-3 w-3 text-blue-600 bg-gray-700 border-gray-500 rounded focus:ring-blue-500 focus:ring-offset-gray-800"
                                />
                                <span className="ml-2 text-xs text-gray-400">
                                  {action.charAt(0).toUpperCase() +
                                    action.slice(1)}
                                </span>
                              </label>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-4 text-center text-gray-500">
                  No modules found
                </div>
              )}
            </div>

            <div className="pt-4 flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white text-sm hover:bg-gray-600 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 rounded-md text-white text-sm hover:bg-blue-700 transition-colors flex items-center cursor-pointer"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Updating...
                  </>
                ) : (
                  "Update Permission"
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default EditPermissionModal;
