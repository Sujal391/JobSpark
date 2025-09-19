"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import Table, { TableColumn, TablePagination } from "../../components/Table";
import { Button } from "../../../src/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../src/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../../src/components/ui/alert-dialog";
import { apiFetch } from "../../../lib/fetch";
import { debounce } from "lodash";
import Cookies from "js-cookie";
import { toast } from "sonner";

// Payment Tier Interface
interface PaymentTier {
  id: string;
  pricing: number;
  tierName: string;
  type: "FREELANCER" | "CLIENT";
  createdAt: string;
  updatedAt: string;
  actions?: React.ReactNode;
}

export default function PaymentMethodsPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(5);
  const [sorting, setSorting] = useState<any[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingTier, setEditingTier] = useState<PaymentTier | null>(null);
  const [deletingTier, setDeletingTier] = useState<PaymentTier | null>(null);
  const [paymentTiers, setPaymentTiers] = useState<PaymentTier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<"FREELANCER" | "CLIENT">("CLIENT");
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [newPaymentTier, setNewPaymentTier] = useState({
    pricing: 0,
    tierName: "",
    type: "CLIENT" as "FREELANCER" | "CLIENT",
  });

  // Debounced search function
  const debouncedSetSearchTerm = useCallback(
    debounce((value: string) => {
      setDebouncedSearchTerm(value);
      setCurrentPage(1); // Reset to first page when searching
    }, 1000),
    []
  );

  // Fetch data from API - memoized to prevent recreation on every render
  const fetchPaymentTiers = useCallback(
    async (searchTerm?: string) => {
      try {
        setLoading(true);
        setError(null);

        // Build query parameters
        const params = new URLSearchParams();
        if (searchTerm) {
          params.append("search", searchTerm);
        }
        params.append("type", activeTab);

        const url = `/payment-tier?${params.toString()}`;

        const data = await apiFetch(url, {
          method: "GET",
        });
        
        // Extract the list array from the response
        const tiers = data?.list || data;
        setPaymentTiers(Array.isArray(tiers) ? tiers : []);
      } catch (err) {
        setError("Unable to load payment tiers. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    [activeTab]
  ); // Add activeTab as dependency

  // Single effect to handle both initial load and search
  useEffect(() => {
    fetchPaymentTiers(debouncedSearchTerm || undefined);
  }, [debouncedSearchTerm, fetchPaymentTiers, activeTab]);

  // Cleanup debounced function
  useEffect(() => {
    return () => {
      debouncedSetSearchTerm.cancel();
    };
  }, [debouncedSetSearchTerm]);

  // Client-side search filtering as fallback
  const filteredTiers = useMemo(() => {
    if (!debouncedSearchTerm) {
      return paymentTiers;
    }
    
    const searchLower = debouncedSearchTerm.toLowerCase();
    return paymentTiers.filter((tier) => 
      tier.tierName.toLowerCase().includes(searchLower) ||
      tier.pricing.toString().includes(searchLower) ||
      tier.type.toLowerCase().includes(searchLower)
    );
  }, [paymentTiers, debouncedSearchTerm]);

  // Calculate pagination
  const totalItems = filteredTiers.length;
  const totalPages = Math.ceil(totalItems / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedData = filteredTiers.slice(startIndex, endIndex);

  // Format currency helper
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  // Table columns configuration
  const columns: TableColumn<PaymentTier>[] = useMemo(
    () => [
      {
        key: "tierName",
        label: "Tier Name",
        sortable: true,
        render: (row) => (
          <span className="text-sm font-medium text-white">{row.tierName}</span>
        ),
      },
      {
        key: "pricing",
        label: "Pricing",
        sortable: true,
        render: (row) => (
          <span className="text-sm font-medium text-green-400">
            {formatCurrency(row.pricing)}
          </span>
        ),
      },
      {
        key: "actions",
        label: "Actions",
        render: (row) => {
          return (
          <div className="flex gap-2 justify-center">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleEditWithRow(row);
                }}
                className="px-3 py-1 text-xs bg-blue-600 hover:bg-blue-700 text-white rounded border border-transparent cursor-pointer"
            >
              Edit
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setDeletingTier(row);
                }}
                className="px-3 py-1 text-xs bg-red-600 hover:bg-red-700 text-white rounded border border-transparent cursor-pointer"
            >
              Delete
              </button>
          </div>
          );
        },
      },
    ],
    []
  );

  // Pagination configuration
  const pagination: TablePagination = {
    page: currentPage,
    pageSize,
    total: totalItems,
    onPageChange: setCurrentPage,
  };

  // Action handlers
  const handleEdit = (id: string) => {
    const tierToEdit = paymentTiers.find((tier) => tier.id === id);
    if (tierToEdit) {
      setEditingTier(tierToEdit);
      setIsEditDialogOpen(true);
    }
  };

  const handleEditWithRow = (row: PaymentTier) => {
    setEditingTier(row);
    setIsEditDialogOpen(true);
  };

  const handleAddNew = () => {
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setNewPaymentTier({
      pricing: 0,
      tierName: "",
      type: activeTab,
    });
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setIsCreating(true);
      // Use a more direct approach to avoid potential apiFetch issues
      const authToken = typeof window !== "undefined" ? Cookies.get("authToken") : null;
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || "";
      
      const directResponse = await fetch(`${baseUrl}/payment-tier`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(authToken && { Authorization: `Bearer ${authToken}` }),
        },
        body: JSON.stringify(newPaymentTier),
      });

      if (directResponse.ok) {
        // Close dialog first, then show toast and refresh data simultaneously
        handleDialogClose();
        toast.success("Payment tier created successfully!");
        await fetchPaymentTiers(debouncedSearchTerm);
      } else {
        const errorText = await directResponse.text();
        throw new Error(`Failed to create payment tier: ${errorText}`);
      }
    } catch (err) {
      setError("Unable to create payment tier. Please check your input and try again.");
    } finally {
      setIsCreating(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setNewPaymentTier((prev) => ({
      ...prev,
      [field]: field === "pricing" ? parseFloat(value) || 0 : value,
    }));
  };

  const handleEditInputChange = (field: string, value: string) => {
    if (editingTier) {
      setEditingTier((prev) =>
        prev
          ? {
              ...prev,
              [field]: field === "pricing" ? parseFloat(value) || 0 : value,
            }
          : null
      );
    }
  };

  const handleEditDialogClose = () => {
    setIsEditDialogOpen(false);
    setEditingTier(null);
  };

  const handleEditFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!editingTier) return;

    try {
      setIsUpdating(true);
      const authToken = typeof window !== "undefined" ? Cookies.get("authToken") : null;
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || "";
      
      const directResponse = await fetch(`${baseUrl}/payment-tier/${editingTier.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(authToken && { Authorization: `Bearer ${authToken}` }),
        },
        body: JSON.stringify({
          pricing: editingTier.pricing,
          tierName: editingTier.tierName,
        }),
      });

      if (directResponse.ok) {
        // Close dialog first, then show toast and refresh data simultaneously
        handleEditDialogClose();
        toast.success("Payment tier updated successfully!");
        await fetchPaymentTiers(debouncedSearchTerm);
      } else {
        const errorText = await directResponse.text();
        throw new Error(`Failed to update payment tier: ${errorText}`);
      }
    } catch (err) {
      setError("Unable to update payment tier. Please check your changes and try again.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingTier) return;

    try {
      setIsDeleting(true);
      const authToken = typeof window !== "undefined" ? Cookies.get("authToken") : null;
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || "";
      
      const directResponse = await fetch(`${baseUrl}/payment-tier/${deletingTier.id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...(authToken && { Authorization: `Bearer ${authToken}` }),
        },
      });

      if (directResponse.ok) {
        // Close dialog first, then show toast and refresh data simultaneously
        setDeletingTier(null);
        toast.success("Payment tier deleted successfully!");
        await fetchPaymentTiers(debouncedSearchTerm);
      } else {
        const errorText = await directResponse.text();
        throw new Error(`Failed to delete payment tier: ${errorText}`);
      }
    } catch (err) {
      setError("Unable to delete payment tier. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-semibold text-white mb-2">
            Payment Tiers
          </h2>
          <p className="text-gray-400">Manage pricing tiers and rates</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="flex space-x-4 mb-4">
          <button
            className={`px-4 py-2 rounded-t font-medium focus:outline-none cursor-pointer transition-colors ${
              activeTab === "CLIENT"
                ? "bg-gray-800 text-white border-b-2 border-blue-500"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
            onClick={() => setActiveTab("CLIENT")}
          >
            Client Pricing
          </button>
          <button
            className={`px-4 py-2 rounded-t font-medium focus:outline-none cursor-pointer transition-colors ${
              activeTab === "FREELANCER"
                ? "bg-gray-800 text-white border-b-2 border-blue-500"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
            onClick={() => setActiveTab("FREELANCER")}
          >
            Freelancer Payment
          </button>
        </div>

        {/* Search Bar and Buttons */}
        <div className="flex items-center justify-between w-full">
        {/* Search Bar */}
          <div className="relative w-full max-w-md">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <svg
                className="w-4 h-4 text-gray-500"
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
              className="block w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-md text-gray-200 text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder={`Search ${activeTab} payment tiers...`}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                debouncedSetSearchTerm(e.target.value);
              }}
              aria-label={`Search ${activeTab} payment tiers`}
            />
          </div>
          
          {/* Buttons */}
          <div className="flex gap-2">
          <Button
            onClick={handleAddNew}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-md cursor-pointer"
          >
            Add Payment Tier
          </Button>
          <Button
            onClick={() => {
              setSearch("");
              setDebouncedSearchTerm("");
              fetchPaymentTiers();
            }}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-md cursor-pointer"
            title="Reload payment tiers"
          >
            <img src="/reload.svg" alt="Reload" className="w-4 h-4" />
          </Button>
          </div>
        </div>
      </div>

      <div className="bg-gray-800 rounded-lg p-6">
        {error ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-red-400">Error: {error}</div>
          </div>
        ) : (
          <Table
            columns={columns}
            data={paginatedData}
            pagination={pagination}
            sorting={sorting}
            onSortingChange={setSorting}
            className="w-full"
            loading={loading}
            loadingContent={
              <div className="flex justify-center">
                <div className="animate-spin rounded-full h-5 w-5 sm:h-6 sm:w-6 border-b-2 border-blue-500"></div>
              </div>
            }
            headerCellClassName="text-center"
            bodyCellClassName="text-center"
          />
        )}
      </div>
      {/* Add Payment Tier Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-gray-800 border-gray-700 text-white">
          <DialogHeader>
            <DialogTitle>Add New Payment Tier</DialogTitle>
            <DialogDescription className="text-gray-400">
              Enter the details for the new {activeTab} payment tier
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="pricing"
                className="block text-sm font-medium mb-2"
              >
                Pricing ($)
              </label>
              <input
                type="number"
                id="pricing"
                value={newPaymentTier.pricing}
                onChange={(e) => handleInputChange("pricing", e.target.value)}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 [appearance:none] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                placeholder="0"
                min="0"
                step="0.01"
                required
              />
            </div>

            <div>
              <label
                htmlFor="tierName"
                className="block text-sm font-medium mb-2"
              >
                Tier Name
              </label>
              <input
                type="text"
                id="tierName"
                value={newPaymentTier.tierName}
                onChange={(e) => handleInputChange("tierName", e.target.value)}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Tier 1, Tier 2, Tier 3"
                required
              />
            </div>

            <div>
              <label htmlFor="type" className="block text-sm font-medium mb-2">
                Type
              </label>
              <select
                id="type"
                value={newPaymentTier.type}
                onChange={(e) => handleInputChange("type", e.target.value)}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 [appearance:none]"
                required
              >
                <option value="FREELANCER">Freelancer</option>
                <option value="CLIENT">Client</option>
              </select>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={handleDialogClose}
                className="bg-gray-700 border-gray-600 text-white hover:bg-gray-600 cursor-pointer"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="bg-blue-600 hover:bg-blue-700 cursor-pointer"
                disabled={isCreating}
              >
                {isCreating ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Creating...</span>
                  </div>
                ) : (
                  "Save"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      {/* Edit Payment Tier Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="bg-gray-800 border-gray-700 text-white">
          <DialogHeader>
            <DialogTitle>Edit Payment Tier</DialogTitle>
            <DialogDescription className="text-gray-400">
              Update the details for this payment tier
            </DialogDescription>
          </DialogHeader>

          {editingTier && (
            <form onSubmit={handleEditFormSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="edit-pricing"
                  className="block text-sm font-medium mb-2"
                >
                  Pricing ($)
                </label>
                <input
                  type="number"
                  id="edit-pricing"
                  value={editingTier.pricing}
                  onChange={(e) =>
                    handleEditInputChange("pricing", e.target.value)
                  }
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 [appearance:none] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  placeholder="0"
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="edit-tierName"
                  className="block text-sm font-medium mb-2"
                >
                  Tier Name
                </label>
                <input
                  type="text"
                  id="edit-tierName"
                  value={editingTier.tierName}
                  onChange={(e) =>
                    handleEditInputChange("tierName", e.target.value)
                  }
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Tier 1, Tier 2, Tier 3"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="edit-type"
                  className="block text-sm font-medium mb-2"
                >
                  Type
                </label>
                <select
                  id="edit-type"
                  value={editingTier.type}
                  onChange={(e) =>
                    handleEditInputChange("type", e.target.value)
                  }
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 [appearance:none]"
                  required
                >
                  <option value="FREELANCER">Freelancer</option>
                  <option value="CLIENT">Client</option>
                </select>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleEditDialogClose}
                  className="bg-gray-700 border-gray-600 text-white hover:bg-gray-600 cursor-pointer"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="bg-blue-600 hover:bg-blue-700 cursor-pointer"
                  disabled={isUpdating}
                >
                  {isUpdating ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Updating...</span>
                    </div>
                  ) : (
                    "Update"
                  )}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Payment Tier Alert Dialog */}
      <AlertDialog open={!!deletingTier} onOpenChange={(open) => !open && setDeletingTier(null)}>
        <AlertDialogContent className="bg-gray-800 border-gray-700 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete Payment Tier</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              Are you sure you want to delete this payment tier? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {deletingTier && (
            <div className="bg-gray-700 p-4 rounded-md mb-4">
                <p className="text-sm text-gray-300 mb-2">
                  Payment Tier Details:
                </p>
                <p className="text-white font-medium">
                  Tier Name: {deletingTier.tierName}
                </p>
                <p className="text-white font-medium">
                  Pricing: {formatCurrency(deletingTier.pricing)}
                </p>
                <p className="text-white font-medium">
                  Type:{" "}
                  {deletingTier.type.charAt(0).toUpperCase() +
                    deletingTier.type.slice(1)}
                </p>
              </div>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel className="bg-gray-700 border-gray-600 text-white hover:bg-gray-600 cursor-pointer">
                  Cancel
            </AlertDialogCancel>
            <AlertDialogAction
                  onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700 text-white cursor-pointer"
              disabled={isDeleting}
            >
              {isDeleting ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Deleting...</span>
            </div>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
