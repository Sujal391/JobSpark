"use client";

import { useState, useEffect, useRef } from "react";
import AddPermissionModal from "./components/AddPermissionModal";
import EditPermissionModal from "./components/EditPermissionModal";
import ViewPermissionModal from "./components/ViewPermissionModal";
import * as permissionApi from "../../lib/permissionApi";
import { ClippingGroup } from "three/webgpu";
import { useRouter } from "next/navigation";
import Pagination from "../../components/Pagination";

// Available roles
const ROLES = ["SUPER_ADMIN", "ADMIN", "INTERVIEWER"];

const PermissionsPage = () => {
  const [permissionGroups, setPermissionGroups] = useState<
    permissionApi.PermissionGroup[]
  >([]);
  const [permissions, setPermissions] = useState<permissionApi.Permission[]>(
    []
  );
  const [availableModules, setAvailableModules] = useState<string[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedPermissionGroupId, setSelectedPermissionGroupId] = useState<
    string | null
  >(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeRole, setActiveRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Add useRef to track ongoing operations
  const isFetchingRef = useRef(false);
  const isUpdatingRef = useRef(false);
  const isTogglingRef = useRef(false);

  // Add a reload state for the reload button
  const [reloading, setReloading] = useState(false);

  const router = useRouter();

  // Helper function to extract permissions from groups
  const extractPermissionsFromGroups = (
    groups: permissionApi.PermissionGroup[]
  ): permissionApi.Permission[] => {
    const extractedPermissions: permissionApi.Permission[] = [];

    if (groups && groups.length > 0) {
      groups.forEach((group) => {
        // Check if permissions data is in permissionData format
        if (group.permissionData) {
          group.permissionData.forEach((permData: any) => {
            const moduleName = permData.moduleName;
            const actions = permData.action || [];

            actions.forEach((action: string) => {
              const permId = `${moduleName
                .toLowerCase()
                .replace(/\s+/g, "_")}_${action.toLowerCase()}`;
              extractedPermissions.push({
                id: permId,
                name: permId,
                description: `${action} ${moduleName}`,
                roles: [group.name || group.role || ""], // Use group name or role as role
              });
            });
          });
        }
        // Check if permissions data is in modules format
        else if (group.modules) {
          Object.entries(group.modules).forEach(([moduleName, actions]) => {
            actions.forEach((action) => {
              const permId = `${moduleName
                .toLowerCase()
                .replace(/\s+/g, "_")}_${action.toLowerCase()}`;
              extractedPermissions.push({
                id: permId,
                name: permId,
                description: `${action} ${moduleName}`,
                roles: [group.name || group.role || ""], // Use group name or role as role
              });
            });
          });
        }
      });
    }

    return extractedPermissions;
  };

  const fetchPermissionGroupsWithCache = async () => {
    setIsLoading(true);
    setError(null);
    let groups = null;
    try {
      groups = await permissionApi.fetchPermissionGroups();
      setPermissionGroups(groups);
      const extractedPermissions = extractPermissionsFromGroups(groups);
      setPermissions(extractedPermissions);
      sessionStorage.setItem("permission-groups", JSON.stringify(groups));
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to load permissions data. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPermissionGroupsWithCache();
  }, []);

  // Handle adding new permission
  const handleAddPermission = async (permissionData: any) => {
    try {
      setIsLoading(true);

      // Data is already formatted correctly from the modal
      // No need to reformat using permissionApi.formatPermissionData

      // Create permission group
      await permissionApi.createPermissionGroup(permissionData);

      // Refresh data by refetching all permission groups and modules
      const groups = await permissionApi.fetchPermissionGroups();
      setPermissionGroups(groups);

      // Extract permissions from groups
      const extractedPermissions = extractPermissionsFromGroups(groups);

      setPermissions(extractedPermissions);

      setSuccessMessage("Permission group created successfully");

      setIsLoading(false);
      return Promise.resolve();
    } catch (error) {
      setIsLoading(false);
      console.error("Error adding permission:", error);
      setError(
        error instanceof Error ? error.message : "Failed to create permission"
      );
      return Promise.reject(error);
    }
  };

  // Handle updating permission
  const handleUpdatePermission = async (id: string, data: any) => {
    // Skip if already updating
    if (isUpdatingRef.current) {
      return Promise.resolve();
    }

    try {
      isUpdatingRef.current = true;
      setIsLoading(true);

      // Update permission group
      await permissionApi.updatePermissionGroup(id, data);

      // Refresh data by refetching permission groups
      const groups = await permissionApi.fetchPermissionGroups();
      setPermissionGroups(groups);

      // Extract permissions (same logic as above, could be refactored to a function)
      const extractedPermissions = extractPermissionsFromGroups(groups);

      setPermissions(extractedPermissions);

      setSuccessMessage("Permission updated successfully");

      setIsLoading(false);
      return Promise.resolve();
    } catch (error) {
      setIsLoading(false);
      console.error("Error updating permission:", error);
      setError(
        error instanceof Error ? error.message : "Failed to update permission"
      );
      return Promise.reject(error);
    } finally {
      isUpdatingRef.current = false;
    }
  };

  // Toggle permission status
  const handleToggleStatus = async (
    id: string,
    currentStatus: "ENABLED" | "DISABLED"
  ) => {
    // Skip if already toggling status
    if (isTogglingRef.current) {
      return;
    }

    isTogglingRef.current = true;
    setIsLoading(true);
    setError(null);

    try {
      // Determine new status
      const newStatus = (
        currentStatus === "ENABLED" ? "DISABLED" : "ENABLED"
      ) as "ENABLED" | "DISABLED";

      // Call API to toggle status
      const updatedPermission = await permissionApi.togglePermissionGroupStatus(
        id,
        newStatus
      );

      // Immediately update UI with the new status
      const updatedGroups = permissionGroups.map((group) =>
        group.id === id ? { ...group, status: newStatus } : group
      );
      setPermissionGroups(updatedGroups);

      // Extract permissions from updated groups
      const extractedPermissions = extractPermissionsFromGroups(updatedGroups);
      setPermissions(extractedPermissions);

      // Re-fetch all permission groups to ensure data is in sync with server
      const groups = await permissionApi.fetchPermissionGroups();

      // Find the updated group in the fetched data
      const updatedGroup = groups.find((g) => g.id === id);

      // If the fetched data doesn't reflect our change, manually update it
      if (updatedGroup && updatedGroup.status !== newStatus) {
        console.warn(
          `Fetched data doesn't reflect the status change. Manual update required.`
        );
        // Create a modified version of the groups with our status change
        const manuallyUpdatedGroups = groups.map((group) =>
          group.id === id ? { ...group, status: newStatus } : group
        );
        setPermissionGroups(manuallyUpdatedGroups);

        // Extract permissions from manually updated groups
        const extractedPermissions = extractPermissionsFromGroups(
          manuallyUpdatedGroups
        );
        setPermissions(extractedPermissions);
      } else {
        // Fetched data correctly reflects our change, use it
        setPermissionGroups(groups);
        const extractedPermissions = extractPermissionsFromGroups(groups);
        setPermissions(extractedPermissions);
      }

      setSuccessMessage(
        `Permission ${
          newStatus === "ENABLED" ? "enabled" : "disabled"
        } successfully`
      );

      setIsLoading(false);
    } catch (error) {
      setIsLoading(false);
      console.error("Error toggling permission status:", error);
      setError(
        error instanceof Error
          ? error.message
          : "Failed to update permission status"
      );
    } finally {
      isTogglingRef.current = false;
    }
  };

  // Find permission group by permission
  const findPermissionGroup = (
    permissionId: string
  ): permissionApi.PermissionGroup | undefined => {
    for (const group of permissionGroups) {
      // Handle permissionData format
      if (group.permissionData) {
        for (const permData of group.permissionData) {
          const moduleName = permData.moduleName;
          const moduleKey = moduleName.toLowerCase().replace(/\s+/g, "_");

          for (const action of permData.action) {
            const permId = `${moduleKey}_${action.toLowerCase()}`;
            if (permId === permissionId) {
              return group;
            }
          }
        }
      }
      // Handle modules format
      else if (group.modules) {
        for (const [moduleName, actions] of Object.entries(group.modules)) {
          const moduleKey = moduleName.toLowerCase().replace(/\s+/g, "_");
          for (const action of actions) {
            const permId = `${moduleKey}_${action.toLowerCase()}`;
            if (permId === permissionId) {
              return group;
            }
          }
        }
      }
    }
    return undefined;
  };

  // Handle edit button click
  const handleEditClick = (id: string) => {
    setSelectedPermissionGroupId(id);
    setIsEditModalOpen(true);
  };

  // Handle view button click
  const handleViewClick = (id: string) => {
    setSelectedPermissionGroupId(id);
    setIsViewModalOpen(true);
  };

  // Filter permissions based on search query and active role
  const filteredPermissions = permissions.filter((permission) => {
    const matchesSearch =
      searchQuery.trim() === "" ||
      permission.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      permission.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesRole =
      activeRole === null ||
      activeRole === "All Roles" ||
      permission.roles.includes(activeRole);

    return matchesSearch && matchesRole;
  });

  // Group permissions by role and permission name for display
  const groupedPermissions = permissionGroups.map((group) => {
    const roleName = group.role || group.name || "Unknown";
    const permissionName = group.name || "Unknown";
    const updatedBy = group.updatedBy || "-";
    const updatedAt = group.updatedAt
      ? new Date(group.updatedAt).toLocaleString()
      : "-";
    const status = group.status || "ENABLED";

    return {
      id: group.id,
      roleName,
      permissionName,
      updatedBy,
      updatedAt,
      status,
    };
  });

  // Filter grouped permissions based on search
  const filteredGroupedPermissions = groupedPermissions.filter((permission) => {
    const term = searchQuery.trim().toLowerCase();
    if (!term) return true;

    // Role Name
    const matchesRoleName = (permission.roleName || "")
      .toLowerCase()
      .includes(term);
    // Permission Name
    const matchesPermissionName = (permission.permissionName || "")
      .toLowerCase()
      .includes(term);
    // Updated By
    const matchesUpdatedBy = (permission.updatedBy || "")
      .toLowerCase()
      .includes(term);
    // Updated Date (allow partial date/time match)
    const matchesUpdatedAt = (permission.updatedAt || "")
      .toLowerCase()
      .includes(term);
    // Status (label match)
    const statusLabel = (permission.status || "").toLowerCase();
    const matchesStatus = statusLabel.includes(term);

    return (
      matchesRoleName ||
      matchesPermissionName ||
      matchesUpdatedBy ||
      matchesUpdatedAt ||
      matchesStatus
    );
  });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const paginatedPermissions = filteredGroupedPermissions.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Calculate role counts
  const getRoleCount = (role: string | null) => {
    if (role === null || role === "All Roles") {
      return permissions.length;
    }

    return permissions.filter((p) => p.roles.includes(role)).length;
  };

  // Fetch modules for a specific role
  const fetchModulesForRole = async (roleName: string) => {
    try {
      setIsLoading(true);
      const modulesByRole = await permissionApi.fetchModulesByRole(roleName);

      if (modulesByRole && modulesByRole.length > 0) {
        setAvailableModules(modulesByRole.map((module) => module.name));
      }
    } catch (error) {
      console.error(`Error fetching modules for role ${roleName}:`, error);
      setError(`Failed to fetch modules for role ${roleName}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle role change in add/edit modals
  const handleRoleChange = (roleName: string) => {
    setActiveRole(roleName);
    if (roleName) {
      fetchModulesForRole(roleName);
    }
  };

  // Add a visible error message in the UI
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <div className="mb-4 text-red-400 font-bold">{error}</div>
        <button
          className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-md"
          onClick={() => window.location.reload()}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 md:p-8 bg-[#12192f]">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-[#00A6FF]">
          Permission Management
        </h1>
        <p className="text-gray-300 mt-1 mb-6">
          Assign roles and permissions to users to perform particular system
          functions.
        </p>
        <div className="flex flex-row items-center gap-4">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <svg
                className="w-5 h-5 text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <input
              type="search"
              className="w-full pl-10 pr-4 py-2 bg-[#1e2a3b] border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button
            className="ml-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer"
            onClick={() => setIsAddModalOpen(true)}
          >
            Add Permission
          </button>
        </div>
      </div>

      {/* Success message */}
      {successMessage && (
        <div className="bg-green-900/30 border border-green-500 text-green-400 px-3 py-2 rounded mb-4">
          {successMessage}
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="bg-red-900/30 border border-red-500 text-red-400 px-3 py-2 rounded mb-4">
          {error}
        </div>
      )}

      {/* Permissions Table */}
      <div className="overflow-x-auto border border-gray-700 rounded-lg mb-8">
        <table className="min-w-full divide-y divide-gray-700">
          <thead className="bg-[#1e2a3b]">
            <tr>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"
              >
                Role Name
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"
              >
                Permission Name
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"
              >
                Updated By
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"
              >
                Updated Date
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"
              >
                Status
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-[#1e2a3b] divide-y divide-gray-700">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="px-6 py-4 text-center">
                  <div className="flex justify-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
                  </div>
                </td>
              </tr>
            ) : paginatedPermissions.length > 0 ? (
              paginatedPermissions.map((permission) => (
                <tr key={permission.id} className="hover:bg-[#2a3a56]">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-white">
                      {permission.roleName}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-white">
                      {permission.permissionName}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-400">
                      {permission.updatedBy}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-400">
                      {permission.updatedAt}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        permission.status === "ENABLED"
                          ? "bg-green-900/30 text-green-500 border border-green-600"
                          : "bg-red-900/30 text-red-500 border border-red-600"
                      }`}
                    >
                      {permission.status === "ENABLED" ? "ENABLED" : "DISABLED"}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                    <div className="flex space-x-3">
                      {/* View button */}
                      <button
                        type="button"
                        className="text-gray-400 hover:text-blue-400 transition-colors cursor-pointer"
                        title="View permission"
                        onClick={() => handleViewClick(permission.id)}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                      </button>

                      {/* Edit button */}
                      <button
                        type="button"
                        className="text-gray-400 hover:text-blue-400 transition-colors cursor-pointer"
                        title="Edit permission"
                        onClick={() => handleEditClick(permission.id)}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                          />
                        </svg>
                      </button>

                      {/* Toggle status button */}
                      <button
                        className={`transition-colors cursor-pointer ${
                          permission.status === "ENABLED"
                            ? "text-gray-400 hover:text-red-400"
                            : "text-gray-400 hover:text-green-400"
                        }`}
                        onClick={() =>
                          handleToggleStatus(
                            permission.id,
                            permission.status as "ENABLED" | "DISABLED"
                          )
                        }
                        title={
                          permission.status === "ENABLED"
                            ? "Disable permission"
                            : "Enable permission"
                        }
                      >
                        {permission.status === "ENABLED" ? (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
                            />
                          </svg>
                        ) : (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="px-6 py-4 text-center text-gray-400">
                  No permissions found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <Pagination
        totalItems={filteredGroupedPermissions.length}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        pageSize={pageSize}
      />

      {/* Add Permission Modal */}
      <AddPermissionModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleAddPermission}
        availableRoles={ROLES}
        availableModules={availableModules}
        onRoleChange={handleRoleChange}
      />

      {/* Edit Permission Modal */}
      {isEditModalOpen && selectedPermissionGroupId && (
        <EditPermissionModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSave={handleUpdatePermission}
          availableRoles={ROLES}
          availableModules={availableModules}
          permissionGroupId={selectedPermissionGroupId}
          onRoleChange={handleRoleChange}
        />
      )}

      {/* View Permission Modal */}
      {isViewModalOpen && selectedPermissionGroupId && (
        <ViewPermissionModal
          isOpen={isViewModalOpen}
          onClose={() => setIsViewModalOpen(false)}
          permissionGroupId={selectedPermissionGroupId}
        />
      )}
    </div>
  );
};

export default PermissionsPage;
