"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import * as permissionApi from "../../lib/permissionApi";
import Pagination from "../../components/Pagination";
import { debounce } from "lodash";
import AddUserModal from "./AddUserModal";
import EditUserModal from "./EditUserModal";
import Table, { TableColumn } from "../../components/Table";
import { SortingState } from "@tanstack/react-table";
import { Pencil, Send } from "lucide-react";
import Cookies from "js-cookie";

// Define interfaces
export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  permissionName: string;
  permissionGroupId?: string;
  contactNumber?: string;
  createdBy: string;
  lastLoggedOn: string;
  status: "Active" | "Invited" | "De-active";
  calendarUrl?: string;
}

// Add new interface for permission mapping
export interface PermissionOption {
  displayName: string;
  value: string;
  originalData?: any; // Optional original data for reference
}

export interface UserRequestData {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  permissionGroupName: string;
  permissionGroupId?: string;
  code: string;
  calendarUrl?: string;
}

// Helper function to convert permission name to role name for display
const formatPermissionToRoleName = (permissionName: string): string => {
  if (!permissionName) return "";

  // Remove _PERMISSION_GROUP suffix if present
  const roleName = permissionName.replace(/_PERMISSION_GROUP$/, "");

  // Replace underscores with spaces
  return roleName.replace(/_/g, " ");
};

// Main User Management Page Component
export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingPermissions, setLoadingPermissions] = useState(true);
  const [search, setSearch] = useState("");
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  // Update permissions to use permission group names instead of roles
  const [permissions, setPermissions] = useState<PermissionOption[]>([
    // Empty initial state - will be populated from the API
  ]);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState({
    total: 0,
    hasMany: false,
    currentCount: 0,
    page: 1,
    pageSize: 10,
  });

  const debouncedSetSearchTerm = useCallback(
    debounce((value: string) => {
      setDebouncedSearchTerm(value);
      setPagination((prev) => ({
        ...prev,
        page: 1,
      }));
    }, 1000),
    []
  );

  const [isEditUserModalOpen, setIsEditUserModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [tooltipId, setTooltipId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const tableColumns: TableColumn<any>[] = [
    {
      key: "name",
      label: "Name",
      render: (row) => (
        <div className="flex items-center space-x-2">
          <span>{row.firstName}</span>
          <span>{row.lastName}</span>
        </div>
      ),
    },
    {
      key: "email",
      label: "Email",
    },
    {
      key: "role",
      label: "Permission",
      render: (row) => {
        const roleName = formatPermissionToRoleName(row?.permissionName);
        return (
          <span
            className="cursor-pointer"
            onClick={() => {
              setTooltipId(row?.permissionName);
            }}
          >
            {roleName}
          </span>
        );
      },
    },
    {
      key: "createdBy",
      label: "Created By",
    },
    {
      key: "lastLoggedOn",
      label: "Last Logged On",
    },
    {
      key: "status",
      label: "Status",
      render: (row) => {
        return (
          <div>
            <span
              className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                row.status === "Active"
                  ? "bg-green-900/30 text-green-400 border border-green-500"
                  : row.status === "Invited"
                  ? "bg-blue-900/30 text-blue-400 border border-blue-500"
                  : "bg-red-900/30 text-red-400 border border-red-500"
              }`}
            >
              {row.status}
            </span>
          </div>
        );
      },
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="flex items-center space-x-2 sm:space-x-4">
          {/* Edit action - for all users */}
          <div className="relative">
            <button
              className="text-gray-400 hover:text-blue-400 transition-colors cursor-pointer"
              onClick={() => handleEditButtonClick(row.id)}
              onMouseEnter={() => setTooltipId(`edit-${row.id}`)}
              onMouseLeave={() => setTooltipId(null)}
              aria-label={`Edit ${row.firstName} ${row.lastName}`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 sm:h-5 sm:w-5"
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
            {tooltipId === `edit-${row.id}` && (
              <div className="absolute z-10 bg-gray-800 text-white text-xs rounded py-1 px-2 right-0 bottom-full mb-2 whitespace-nowrap">
                Edit
              </div>
            )}
          </div>

          {/* Invited user actions */}
          {row.status === "Invited" && (
            <>
              {/* Resend invite action */}
              <div className="relative">
                <button
                  className="text-gray-400 hover:text-blue-400 transition-colors cursor-pointer"
                  onClick={() => handleResendInvite(row.id)}
                  onMouseEnter={() => setTooltipId(`resend-${row.id}`)}
                  onMouseLeave={() => setTooltipId(null)}
                  aria-label={`Resend invitation to ${row.firstName} ${row.lastName}`}
                >
                  <Send className="w-5 h-5" />
                </button>
                {tooltipId === `resend-${row.id}` && (
                  <div className="absolute z-10 bg-gray-800 text-white text-xs rounded py-1 px-2 right-0 bottom-full mb-2 whitespace-nowrap">
                    Resend Invite
                  </div>
                )}
              </div>

              {/* Withdraw invite action */}
              <div className="relative">
                <button
                  className="text-gray-400 hover:text-red-400 transition-colors cursor-pointer"
                  onClick={() => handleWithdrawInvite(row.id)}
                  onMouseEnter={() => setTooltipId(`withdraw-${row.id}`)}
                  onMouseLeave={() => setTooltipId(null)}
                  aria-label={`Withdraw invitation for ${row.firstName} ${row.lastName}`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 sm:h-5 sm:w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 13h6m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414A6 6 0 1121 9z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 13h6"
                    />
                  </svg>
                </button>
                {tooltipId === `withdraw-${row.id}` && (
                  <div className="absolute z-10 bg-gray-800 text-white text-xs rounded py-1 px-2 right-0 bottom-full mb-2 whitespace-nowrap">
                    Withdraw Invitation
                  </div>
                )}
              </div>
            </>
          )}

          {/* Status toggle action */}
          <div className="relative">
            <button
              className={`text-gray-400 hover:${
                row.status === "Active" ? "text-red-400" : "text-green-400"
              } transition-colors cursor-pointer`}
              onClick={() => handleStatusToggle(row.id, row.status)}
              onMouseEnter={() => setTooltipId(`status-${row.id}`)}
              onMouseLeave={() => setTooltipId(null)}
              disabled={row.status === "Invited"}
              title={
                row.status === "Invited"
                  ? "Cannot change status of invited users"
                  : ""
              }
              aria-label={
                row.status === "Active"
                  ? `Deactivate ${row.firstName} ${row.lastName}`
                  : `Activate ${row.firstName} ${row.lastName}`
              }
            >
              {row.status === "Active" ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 sm:h-5 sm:w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20 12H4"
                  />
                </svg>
              ) : row.status === "Invited" ? (
                <span></span>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 sm:h-5 sm:w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                  />
                </svg>
              )}
            </button>
            {tooltipId === `status-${row.id}` && (
              <div className="absolute z-10 bg-gray-800 text-white text-xs rounded py-1 px-2 right-0 bottom-full mb-2 whitespace-nowrap">
                {row.status === "Active"
                  ? "Deactivate User"
                  : row.status === "Invited"
                  ? "Cannot Change Status"
                  : "Activate User"}
              </div>
            )}
          </div>
        </div>
      ),
    },
  ];

  // Fetch permission groups from API
  const fetchPermissionGroups = async () => {
    try {
      setLoadingPermissions(true);
      setError(null); // Clear any previous errors

      // Get permission groups from the API instead of hardcoded values
      const permissionGroups = await permissionApi.fetchPermissionGroups();

      // Save the raw permission groups for reference
      const rawPermissionGroups = [...permissionGroups];

      // Map permission groups to dropdown options, including groups from Permission Management page
      const permissionOptions: PermissionOption[] = permissionGroups
        .filter((group) => group.name || group.id) // Include groups with either names or IDs
        .map((group) => {
          // For display name, prioritize:
          // 1. The 'name' field from API (what users should see)
          // 2. The 'role' field if available
          // 3. Finally use ID as fallback
          const displayName =
            group.name || (group.role ? `${group.role}` : group.id);

          // Always use ID as the value when available, otherwise use name
          const value = group.id || group.name;

          return {
            displayName,
            value,
            // Store the original group data for reference when needed
            originalData: group,
          };
        });

      if (permissionOptions.length === 0) {
        console.warn("No permission groups found, using default values");
      } else {
        setPermissions(permissionOptions);
      }

      return rawPermissionGroups; // Return raw data for optional use elsewhere
    } catch (error) {
      console.error("Error fetching permission groups:", error);

      return null; // Return null to indicate error
    } finally {
      setLoadingPermissions(false);
    }
  };

  // Separate function to fetch users
  const fetchUsers = async (page = 1, pageSize = 10): Promise<void> => {
    try {
      setLoading(true);
      setError("");

      // Get auth token
      const authToken = Cookies.get("authToken");
      if (!authToken) {
        throw new Error("Authentication token not found");
      }

      const baseApiUrl = process.env.NEXT_PUBLIC_API_URL || "";
      if (!baseApiUrl) {
        throw new Error("API URL not configured");
      }

      const skip = (page - 1) * pageSize;
      const params = new URLSearchParams();
      params.append("skip", skip.toString());
      params.append("take", pageSize.toString());
      if (debouncedSearchTerm) {
        params.append("search", debouncedSearchTerm);
      }
      // Fetch users from API
      const response = await fetch(
        `${baseApiUrl}/admin/admin-user?${params.toString()}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${authToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      // Handle response
      if (!response.ok) {
        throw new Error(
          `Failed to fetch users: ${response.status} ${response.statusText}`
        );
      }

      // Parse response data
      const responseText = await response.text();

      let responseData;

      try {
        responseData = responseText ? JSON.parse(responseText) : {};

        if (!responseData) {
          console.warn("API returned empty data");
          setUsers([]);
          return;
        }

        // Extract the user list from the response structure
        // The API returns { total, list, hasMany, count } where 'list' contains the actual users
        let userData = [];

        if (responseData.list && Array.isArray(responseData.list)) {
          userData = responseData.list;
        } else if (Array.isArray(responseData)) {
          userData = responseData;
        } else if (responseData.data && Array.isArray(responseData.data)) {
          userData = responseData.data;
        } else {
          console.warn(
            "Could not find users array in response. Response structure:",
            Object.keys(responseData)
          );
          setUsers([]);
          return;
        }

        // Map API response to the User interface
        const formattedUsers: User[] = userData.map((user: any) => {
          // Format permission name - make it consistent with Permission Management page
          let permissionNameDisplay = "";
          if (user.permissionGroupName) {
            // Use permissionGroupName directly if available
            permissionNameDisplay = user.permissionGroupName;
          } else if (user.permissionGroup) {
            // If we have a permissionGroup object, use its name
            if (user.permissionGroup.name) {
              permissionNameDisplay = user.permissionGroup.name;
            } else if (user.permissionGroup.id) {
              // For permission groups with no name but with an ID
              const roleId = user.permissionGroup.id;
              const roleName = user.role || "UNKNOWN";
              // Add _PERMISSION_GROUP suffix to match Permission Management page format
              permissionNameDisplay = `${roleName}_PERMISSION_GROUP`;
            }
          } else if (user.role) {
            // For users with just a role, add _PERMISSION_GROUP suffix to match Permission Management page format
            const role = typeof user.role === "string" ? user.role : "UNKNOWN";
            if (!role.includes("_PERMISSION_GROUP")) {
              permissionNameDisplay = `${role}_PERMISSION_GROUP`;
            } else {
              permissionNameDisplay = role;
            }
          } else if (user.permissionId || user.permissionGroupId) {
            // If we have a permissionId or permissionGroupId, use that directly
            // This is important to preserve custom permission IDs like "qwertghjhgfszxcbnvm,j.k_PERMISSION_GROUP"
            const permId = user.permissionId || user.permissionGroupId;
            permissionNameDisplay = permId;
          } else {
            // Fallback: format ID to be more readable if we have to use it
            const id = user.permissionGroupId || user.roleId || "";
            permissionNameDisplay =
              id.length > 8
                ? `${id.substring(0, 8)}..._PERMISSION_GROUP`
                : `${id}_PERMISSION_GROUP`;
          }

          // Check permissions list to make sure we're using consistent naming
          for (const permission of permissions) {
            if (
              permission.value.toLowerCase() === user.role?.toLowerCase() ||
              permission.value.toLowerCase() ===
                user.permissionGroupName?.toLowerCase() ||
              permission.value === permissionNameDisplay
            ) {
              permissionNameDisplay = permission.value;
              break;
            }
          }

          // Format creator name
          let creatorDisplay = "-";
          if (user.createdBy) {
            if (typeof user.createdBy === "string") {
              creatorDisplay = user.createdBy;
            } else if (user.createdBy.firstName && user.createdBy.lastName) {
              creatorDisplay = `${user.createdBy.firstName} ${user.createdBy.lastName}`;
            } else if (user.createdBy.name) {
              creatorDisplay = user.createdBy.name;
            } else if (user.createdBy.email) {
              creatorDisplay = user.createdBy.email;
            }
          } else if (user.createdByName) {
            creatorDisplay = user.createdByName;
          } else if (user.createdById) {
            // Shorten ID if we have to display it
            const id = user.createdById;
            creatorDisplay = id.length > 8 ? `${id.substring(0, 8)}...` : id;
          }

          return {
            id: user.id || "",
            firstName: user.firstName || "",
            lastName: user.lastName || "",
            email: user.email || "",
            permissionName: permissionNameDisplay,
            contactNumber:
              user.code && user.phoneNumber
                ? `${user.code}${user.phoneNumber}`
                : undefined,
            createdBy: creatorDisplay,
            lastLoggedOn: user.lastLogin || user.lastLoginAt || "-",
            status: (() => {
              // Map API status to UI status
              if (user.status === "INVITED") return "Invited";
              if (user.status === "ACTIVE") return "Active";
              if (user.status === "DE-ACTIVE") return "De-active";
              if (user.status === "ENABLED") return "Active";
              if (user.status === "DISABLED") return "De-active";

              // If we have an unmapped status, log it and fall back to 'Active'
              // console.warn(`Unknown user status: "${user.status}", defaulting to 'Active'`); // Removed redundant log
              return user.status || "Active";
            })(),
            calendarUrl: user.calendarUrl || undefined,
          };
        });

        setUsers(formattedUsers);
        setPagination({
          total: responseData.total,
          hasMany: responseData.hasMany || false,
          currentCount: responseData.list.length,
          page,
          pageSize,
        });
      } catch (parseError) {
        console.error("Error parsing users response:", parseError);
        throw new Error(`Failed to parse users response: ${responseText}`);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      setError(
        error instanceof Error ? error.message : "Failed to fetch users"
      );
    } finally {
      setLoading(false);
    }
  };

  // Handle adding new user
  const handleAddUser = async (userData: UserRequestData) => {
    try {
      // Get auth token
      const authToken = Cookies.get("authToken");
      if (!authToken) {
        throw new Error("Authentication token not found");
      }

      // Get API URL
      const baseApiUrl = process.env.NEXT_PUBLIC_API_URL || "";
      if (!baseApiUrl) {
        throw new Error("API URL not configured");
      }

      // Find the permission option that matches the selected value to get the display name
      const selectedPermission = permissions.find(
        (p) => p.value === userData.permissionGroupName
      );

      // Determine the correct permission group name format for the API
      let permissionGroupName = userData.permissionGroupName;

      if (selectedPermission) {
        if (selectedPermission.originalData) {
          // If we have the original data, use the best available value
          const originalData = selectedPermission.originalData;

          permissionGroupName = originalData.name;
        }
      }

      // Prepare the request payload
      const requestPayload = {
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        code: userData.code,
        phoneNumber: userData.phoneNumber,
        permissionGroupName: permissionGroupName,
        calendarUrl: userData.calendarUrl || undefined,
      };

      const response = await fetch(`${baseApiUrl}/admin/admin-user`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(requestPayload),
      });

      const responseText = await response.text();

      if (!response.ok) {
        let errorMessage = `Failed to add user: ${response.status}`;

        // Try to parse error message from response
        try {
          const errorData = responseText ? JSON.parse(responseText) : {};
          errorMessage = errorData.message || errorMessage;
        } catch {}

        throw new Error(errorMessage);
      }

      // Parse response data
      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : null;
      } catch {
        console.warn("Failed to parse response as JSON, using default values");
        responseData = null;
      }

      // Get the new user data
      const newUser: User = {
        id: responseData?.id || `temp-${Date.now()}`,
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        permissionName: selectedPermission?.displayName || permissionGroupName,
        contactNumber: userData.phoneNumber
          ? `+${userData.code}${userData.phoneNumber}`
          : undefined,
        createdBy: "Current Admin", // This should ideally come from the response
        lastLoggedOn: "Never", // For new users
        status: "Invited", // Assume new users start as invited
        calendarUrl: userData.calendarUrl || undefined,
      };

      // Update state
      setUsers((prevUsers) => [newUser, ...prevUsers]);

      // Refresh user list to ensure we have the latest data
      await fetchUsers();
      setSuccessMessage(
        `User ${userData.firstName} ${userData.lastName} added successfully`
      );
    } catch (error) {
      console.error("Error adding user:", error);
      setError(error instanceof Error ? error.message : "Failed to add user");
    }
  };

  // Handle editing user
  const handleEditUser = async (userId: string, userData: UserRequestData) => {
    try {
      const authToken = Cookies.get("authToken");
      if (!authToken) {
        throw new Error("Authentication token not found");
      }
      const baseApiUrl = process.env.NEXT_PUBLIC_API_URL || "";
      if (!baseApiUrl) {
        throw new Error("API URL not configured");
      }
      // Find the permission option that matches the selected value
      const selectedPermission = permissions.find(
        (p) => p.value === userData.permissionGroupName
      );
      // Always use the backend's group name or ID for the API
      let permissionGroupName = userData.permissionGroupName;
      if (selectedPermission) {
        if (
          selectedPermission.originalData &&
          selectedPermission.originalData.name
        ) {
          permissionGroupName = selectedPermission.originalData.name;
        } else if (selectedPermission.value) {
          permissionGroupName = selectedPermission.value;
        }
      }
      // Format the request payload
      const requestPayload = {
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        code: userData.code,
        phoneNumber: userData.phoneNumber,
        permissionGroupName: permissionGroupName, // Use the backend name/ID
        calendarUrl: userData.calendarUrl || undefined,
      };
      const response = await fetch(`${baseApiUrl}/admin/admin-user/${userId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(requestPayload),
      });
      if (!response.ok) {
        const responseText = await response.text();
        let errorMessage = `Failed to update user: ${response.status} ${response.statusText}`;
        try {
          const errorData = JSON.parse(responseText);
          if (errorData.message) {
            errorMessage = errorData.message;
          }
        } catch (e) {
          console.warn("Error response is not valid JSON");
        }
        throw new Error(errorMessage);
      }
      // Find the permission display name from the permissions list to show the proper name
      const foundPermission = permissions.find(
        (p) => p.value === userData.permissionGroupName
      );
      // Use the exact permission name from the user input (don't modify it)
      let permissionNameToDisplay = userData.permissionGroupName;
      setUsers((prev) =>
        prev.map((user) =>
          user.id === userId
            ? {
                ...user,
                firstName: userData.firstName,
                lastName: userData.lastName,
                email: userData.email,
                permissionName: permissionNameToDisplay,
                contactNumber: userData.phoneNumber
                  ? `+91${userData.phoneNumber}`
                  : undefined,
                calendarUrl: userData.calendarUrl || undefined,
              }
            : user
        )
      );
      setIsEditUserModalOpen(false);
      // Refresh user list to ensure we have the latest data
      await fetchUsers();
      setSuccessMessage(
        `User ${userData.firstName} ${userData.lastName} updated successfully`
      );
    } catch (error) {
      console.error("Error updating user:", error);
      setError(
        error instanceof Error ? error.message : "Failed to update user"
      );
    }
  };

  // Handle user status toggle
  const handleStatusToggle = async (
    userId: string,
    currentStatus: "Active" | "Invited" | "De-active"
  ) => {
    try {
      // Don't allow toggling invited users
      if (currentStatus === "Invited") {
        setError(
          "Cannot change status of invited users. They must accept the invitation first."
        );
        return;
      }

      const authToken = Cookies.get("authToken");
      if (!authToken) {
        throw new Error("Authentication token not found");
      }

      const baseApiUrl = process.env.NEXT_PUBLIC_API_URL || "";
      if (!baseApiUrl) {
        throw new Error("API URL not configured");
      }

      // Determine the new status based on the current UI status
      // If the user is currently Active, we want to disable them and vice versa
      const newApiStatus = currentStatus === "Active" ? "DISABLED" : "ENABLED";
      const newUiStatus = currentStatus === "Active" ? "De-active" : "Active";

      // Update the UI immediately for better user experience
      setUsers((prev) =>
        prev.map((user) =>
          user.id === userId ? { ...user, status: newUiStatus } : user
        )
      );

      // Use exactly the format specified in the API docs:
      // PUT /admin/admin-user/{adminUserId}/{status}/status
      const apiEndpoint = `${baseApiUrl}/admin/admin-user/${userId}/${newApiStatus}/status`;

      const response = await fetch(apiEndpoint, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "application/json",
        },
      });

      const responseText = await response.text();

      if (!response.ok) {
        // Revert the UI state if the API call failed
        setUsers((prev) =>
          prev.map((user) =>
            user.id === userId ? { ...user, status: currentStatus } : user
          )
        );
        throw new Error(
          `Failed to update status: ${response.status} - ${responseText}`
        );
      }

      // Refresh the user list to ensure we have the most up-to-date data
      await fetchUsers();
      setSuccessMessage(`User status updated successfully`);
    } catch (error) {
      console.error("Error toggling user status:", error);
      setError(
        error instanceof Error ? error.message : "Failed to toggle user status"
      );
    }
  };

  // Handle resend invitation
  const handleResendInvite = async (userId: string) => {
    try {
      const authToken = Cookies.get("authToken");
      if (!authToken) {
        throw new Error("Authentication token not found");
      }

      const baseApiUrl = process.env.NEXT_PUBLIC_API_URL || "";
      if (!baseApiUrl) {
        throw new Error("API URL not configured");
      }

      // Based on API documentation, use the correct endpoint
      const apiEndpoint = `${baseApiUrl}/admin/admin-user/${userId}/resend-invitation`;

      const response = await fetch(apiEndpoint, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Error response text:", errorText);
        throw new Error(
          `Failed to resend invitation: ${response.status} ${response.statusText}`
        );
      }

      // Refresh user data
      await fetchUsers();
      setSuccessMessage("Invitation has been resent successfully");
    } catch (error) {
      console.error("Error resending invitation:", error);
      setError(
        error instanceof Error ? error.message : "Failed to resend invitation"
      );
    }
  };

  // Handle withdraw invitation
  const handleWithdrawInvite = async (userId: string) => {
    try {
      const authToken = Cookies.get("authToken");
      if (!authToken) {
        throw new Error("Authentication token not found");
      }

      const baseApiUrl = process.env.NEXT_PUBLIC_API_URL || "";
      if (!baseApiUrl) {
        throw new Error("API URL not configured");
      }

      // Use the exact API endpoint as specified in the documentation
      const apiEndpoint = `${baseApiUrl}/admin/admin-user/${userId}/withdraw-invitation`;

      const response = await fetch(apiEndpoint, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Error response text:", errorText);
        throw new Error(
          `Failed to withdraw invitation: ${response.status} ${response.statusText}`
        );
      }

      // Remove the user from state
      setUsers((prev) => prev.filter((user) => user.id !== userId));

      // Refresh user data
      await fetchUsers();
      setSuccessMessage("Invitation has been withdrawn successfully");
    } catch (error) {
      console.error("Error withdrawing invitation:", error);
      setError(
        error instanceof Error ? error.message : "Failed to withdraw invitation"
      );
    }
  };

  // Get a single user by ID
  const getUserById = async (userId: string): Promise<User | null> => {
    try {
      const authToken = Cookies.get("authToken");
      if (!authToken) {
        throw new Error("Authentication token not found");
      }

      const baseApiUrl = process.env.NEXT_PUBLIC_API_URL || "";
      if (!baseApiUrl) {
        throw new Error("API URL not configured");
      }

      const response = await fetch(`${baseApiUrl}/admin/admin-user/${userId}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        console.error(
          `Failed to fetch user with ID ${userId}. Status: ${response.status}`
        );
        return null;
      }

      const responseText = await response.text();
      try {
        const userData = responseText ? JSON.parse(responseText) : null;

        if (!userData) {
          return null;
        }

        // Map API response to User interface
        const user: User = {
          id: userData.id || userId,
          firstName: userData.firstName || "",
          lastName: userData.lastName || "",
          email: userData.email || "",
          permissionName:
            userData.permissionGroupName || userData.permissionName || "",
          permissionGroupId: userData?.permissionGroupId,
          contactNumber: userData.phoneNumber || userData.contactNumber,
          createdBy: userData.createdBy || "-",
          lastLoggedOn: userData.lastLoginAt || userData.lastLoggedOn || "-",
          status: userData.status || "Active",
          calendarUrl: userData.calendarLink || undefined,
        };

        return user;
      } catch (parseError) {
        console.error("Error parsing user response:", parseError);
        return null;
      }
    } catch (error) {
      console.error(`Error fetching user ${userId}:`, error);
      return null;
    }
  };

  // Set up selected user for editing
  const handleEditButtonClick = async (userId: string) => {
    try {
      setLoading(true);

      // Get latest user data from API
      const userData = await getUserById(userId);

      if (userData) {
        setSelectedUser(userData);
        setIsEditUserModalOpen(true);
      } else {
        // If API call fails, fall back to data in state
        const existingUser = users.find((u) => u.id === userId);
        if (existingUser) {
          setSelectedUser(existingUser);
          setIsEditUserModalOpen(true);
        } else {
          throw new Error("User not found");
        }
      }
    } catch (error) {
      console.error("Error setting up user for editing:", error);
      setError("Failed to load user details for editing");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPermissionGroups();
  }, []);

  useEffect(() => {
    if (pagination.page && pagination.pageSize) {
      fetchUsers(pagination.page, pagination.pageSize);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination.page, pagination.pageSize, debouncedSearchTerm]);

  useEffect(() => {
    return () => {
      debouncedSetSearchTerm.cancel();
    };
  }, [debouncedSetSearchTerm]);

  return (
    <div className="bg-gray-900 rounded-lg p-4 sm:p-6">
      {/* Header */}
      <div className="mb-4 sm:mb-6">
        <h1 className="text-2xl sm:text-3xl font-semibold text-blue-500 mb-1 sm:mb-2">
          User Management
        </h1>
        <p className="text-sm sm:text-base text-gray-300">
          View, add and edit all the users.
        </p>
      </div>

      {/* Error message if API calls fail */}
      {error && (
        <div className="bg-red-900/30 border border-red-500 text-red-400 px-3 py-2 sm:px-4 sm:py-3 rounded text-xs sm:text-sm mb-4 sm:mb-6">
          {error}
        </div>
      )}

      {/* Success message */}
      {successMessage && (
        <div className="bg-green-900/30 border border-green-500 text-green-400 px-3 py-2 sm:px-4 sm:py-3 rounded text-xs sm:text-sm mb-4 sm:mb-6">
          {successMessage}
        </div>
      )}

      {/* Search and Add User */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4 sm:mb-6 gap-3 sm:gap-0">
        <div className="relative w-full sm:max-w-md">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500"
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
            className="block w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-md text-gray-200 text-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
            placeholder="Search users"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              debouncedSetSearchTerm(e.target.value);
            }}
            aria-label="Search users"
          />
        </div>
        <button
          onClick={() => setIsAddUserModalOpen(true)}
          className="w-full sm:w-auto sm:ml-4 px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-900 text-sm whitespace-nowrap cursor-pointer"
          disabled={loadingPermissions}
          aria-label="Add new user"
        >
          {loadingPermissions ? (
            <>
              <svg
                className="animate-spin -ml-1 mr-2 h-4 w-4 inline-block"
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
              Loading...
            </>
          ) : (
            "Add New User"
          )}
        </button>
      </div>

      {/* Users Table - with responsive design */}
      <div className="overflow-x-auto">
        <Table
          columns={tableColumns}
          data={users}
          className="border border-gray-600 rounded-md"
          loading={loading}
          loadingContent={
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-5 w-5 sm:h-6 sm:w-6 border-b-2 border-purple-500"></div>
            </div>
          }
          pagination={{
            page: pagination.page,
            pageSize: pagination.pageSize,
            total: pagination.total,
            onPageChange: (page) => {
              setPagination((prev) => ({ ...prev, page }));
              setCurrentPage(page);
            },
          }}
          sorting={sorting}
          onSortingChange={(updater) => {
            setSorting((prev) => {
              const next =
                typeof updater === "function" ? updater(prev) : updater;
              setCurrentPage(1);
              setPagination((prev) => ({ ...prev, page: 1 }));
              return next;
            });
          }}
        />
      </div>

      {/* Add User Modal */}
      <AddUserModal
        isOpen={isAddUserModalOpen}
        onClose={() => setIsAddUserModalOpen(false)}
        onSave={handleAddUser}
        permissions={permissions}
      />

      {/* Edit User Modal */}
      {selectedUser && (
        <EditUserModal
          isOpen={isEditUserModalOpen}
          onClose={() => {
            setIsEditUserModalOpen(false);
            setSelectedUser(null);
          }}
          onSave={handleEditUser}
          permissions={permissions}
          user={selectedUser}
        />
      )}
    </div>
  );
}
