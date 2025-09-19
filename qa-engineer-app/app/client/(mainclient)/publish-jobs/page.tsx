"use client";
import React, { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import TableComponent, { TableColumn } from "@/components/tableComponent";
import JobForm from "./jobForm";
import { fetchApi } from "@/lib/fetchApi";
import { LoaderCircle } from "lucide-react";
import { DURATION_OPTIONS, PAGE_SIZE } from "@/lib/constant";
import { SortingState } from "@tanstack/react-table";
import { buildQueryParams } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { debounce } from "lodash";
import { toast } from "sonner";

const Page = () => {
  const [jobs, setJobs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<any | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [jobToDelete, setJobToDelete] = useState<any | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [pagination, setPagination] = useState({
    total: 0,
    hasMany: false,
    currentCount: 0,
    page: 1,
    pageSize: PAGE_SIZE,
  });
  const [sorting, setSorting] = useState<SortingState>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");

  const handleAdd = () => {
    setSelectedJob(null);
    setAddOpen(true);
  };

  const handleGetJobs = async (page = 1) => {
    setIsLoading(true);
    try {
      const skip = (page - 1) * PAGE_SIZE;
      const params = buildQueryParams({
        skip,
        take: PAGE_SIZE,
        sorting,
        search: debouncedSearchTerm,
        search_column: "title",
      });
      const res = await fetchApi(`/jobs?${params.toString()}`, {
        method: "GET",
      });
      if (res?.list) {
        setJobs(res?.list);
        setPagination({
          ...pagination,
          total: res?.total,
          hasMany: res?.hasMany,
          page,
        });
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteJob = async () => {
    setIsDeleting(true);
    try {
      if (jobToDelete) {
        const res = await fetchApi(`/jobs/${jobToDelete.id}`, {
          method: "DELETE",
        });
        if (res) {
          toast.success("Job deleted successfully");
          handleGetJobs();
          setDeleteOpen(false);
        }
      }
    } catch (err) {
      console.log(err, "err");
      toast.error("Something went wrong, please try again later.");
    } finally {
      setIsDeleting(false);
    }
  };

  const tableColumns: TableColumn<any>[] = [
    {
      key: "title",
      label: "Title",
    },
    {
      key: "personCount",
      label: "Person Count",
    },
    {
      key: "budget",
      label: "Budget",
    },
    {
      key: "duration",
      label: "Duration",
      render: (row) => {
        return (
          <p>{DURATION_OPTIONS.find((o) => o.value === row.duration)?.label}</p>
        );
      },
    },
    {
      key: "location",
      label: "Location",
      render: (row) => {
        return <p>{row.location?.name}</p>;
      },
    },
    {
      key: "status",
      label: "Status",
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => {
        return (
          <div className="flex gap-2">
            <Button
              onClick={() => {
                setSelectedJob(row);
                setAddOpen(true);
              }}
              className="cursor-pointer"
            >
              Edit
            </Button>
            <Button
              onClick={() => {
                setJobToDelete(row);
                setDeleteOpen(true);
              }}
              className="cursor-pointer"
            >
              Delete
            </Button>
          </div>
        );
      },
    },
  ];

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

  useEffect(() => {
    return () => {
      debouncedSetSearchTerm.cancel();
    };
  }, [debouncedSetSearchTerm]);

  useEffect(() => {
    handleGetJobs(pagination.page);
  }, [pagination.page, debouncedSearchTerm]);

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-white">Jobs Listing</h1>
        <div className="flex gap-2">
          <Input
            placeholder="Search"
            className="text-white"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              debouncedSetSearchTerm(e.target.value);
            }}
          />
          <Button
            onClick={handleAdd}
            className="bg-yellow-500 hover:bg-yellow-600 cursor-pointer"
          >
            Add Job
          </Button>
        </div>
      </div>
      <TableComponent
        columns={tableColumns}
        data={jobs || []}
        loading={isLoading}
        loadingContent={
          <div className="flex justify-center">
            <LoaderCircle className="animate-spin" />
          </div>
        }
        pagination={{
          page: pagination.page,
          pageSize: pagination.pageSize,
          total: pagination.total,
          onPageChange: (page) => {
            setPagination((prev) => ({ ...prev, page }));
          },
        }}
        sorting={sorting}
        onSortingChange={(updater) => {
          setSorting((prev) => {
            const next =
              typeof updater === "function" ? updater(prev) : updater;
            setPagination((prev) => ({ ...prev, page: 1 }));
            return next;
          });
        }}
      />

      {/* Add and Edit Job Dialog */}
      {addOpen && (
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogContent
            className="bg-gray-800"
            closeButtonClassName="text-white"
          >
            <DialogHeader>
              <DialogTitle className="text-white">
                {selectedJob ? "Edit Job" : "Add Job"}
              </DialogTitle>
            </DialogHeader>
            <JobForm
              handleCancel={() => {
                setAddOpen(false);
                setSelectedJob(null);
              }}
              handleOnSave={() => {
                handleGetJobs();
              }}
              selectedJob={selectedJob}
            />
          </DialogContent>
        </Dialog>
      )}

      {/* Confirm Delete Dialog */}
      {deleteOpen && (
        <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <DialogContent
            className="bg-gray-800"
            closeButtonClassName="text-white"
          >
            <DialogHeader>
              <DialogTitle className="text-white">Confirm Delete</DialogTitle>
            </DialogHeader>
            <div className="text-white mb-4">
              Are you sure you want to delete this job?
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setDeleteOpen(false);
                  setJobToDelete(null);
                }}
                className="bg-gray-700 text-white border-gray-600"
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDeleteJob}
                disabled={isDeleting}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                {isDeleting ? (
                  <div>
                    <LoaderCircle className="animate-spin" />
                  </div>
                ) : (
                  "Delete"
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default Page;
