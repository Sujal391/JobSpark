"use client"

import React, { useEffect, useState } from 'react';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { fetchApi } from '@/lib/fetchApi';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
} from '@/components/ui/pagination';

interface JobApplication {
  id: string;
  title: string;
  description: string;
  jobStatus: string;
  [key: string]: any;
}

const PAGE_SIZE = 5;

const JobApplicationsPage = () => {
  const [jobs, setJobs] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalJobs, setTotalJobs] = useState(0);

  useEffect(() => {
    const fetchActiveJobsForPage = async () => {
      setLoading(true);
      let activeJobs: JobApplication[] = [];
      let skip = 0;
      let fetched = 0;
      let total = 0;
      const take = PAGE_SIZE;
      // Calculate how many ACTIVE jobs to skip for previous pages
      const activeJobsToSkip = (page - 1) * PAGE_SIZE;
      let skippedActive = 0;
      let done = false;
      while (!done) {
        // For now, we fetch only ACTIVE jobs. In the future, make 'status' dynamic for filtering by HIRED, DEPRECATED, etc.
        const res = await fetchApi(`/jobs?skip=${skip}&take=${take}&status=ACTIVE&orderBy=createdAt|desc`, { method: 'GET' });
        let batch: JobApplication[] = [];
        if (res?.list) {
          batch = res.list;
          total = res.total || total;
        } else if (Array.isArray(res)) {
          batch = res;
          total = batch.length;
        }
        if (batch.length === 0) break;
        // Filter ACTIVE jobs and skip those for previous pages
        for (const job of batch) {
          if (job.status === 'ACTIVE') {
            if (skippedActive < activeJobsToSkip) {
              skippedActive++;
            } else if (activeJobs.length < PAGE_SIZE) {
              activeJobs.push(job);
            } else {
              done = true;
              break;
            }
          }
        }
        skip += take;
        // If we have enough ACTIVE jobs for the page, or no more jobs to fetch
        if (activeJobs.length === PAGE_SIZE || batch.length < take) {
          done = true;
        }
      }
      setJobs(activeJobs);
      setTotalJobs(total); // This is still the total jobs, not just ACTIVE
      setLoading(false);
    };
    fetchActiveJobsForPage();
  }, [page]);

  const totalPages = Math.ceil(totalJobs / PAGE_SIZE);

  function getPaginationItems(current: number, total: number) {
    const items: (number | 'ellipsis')[] = [];
    if (total <= 5) {
      for (let i = 1; i <= total; i++) items.push(i);
      return items;
    }
    items.push(1);
    if (current > 3) items.push('ellipsis');
    if (current > 2) items.push(current - 1);
    if (current !== 1 && current !== total) items.push(current);
    if (current < total - 1) items.push(current + 1);
    if (current < total - 2) items.push('ellipsis');
    items.push(total);
    // Remove duplicates and sort
    return Array.from(new Set(items)).filter(i => typeof i === 'number' ? i >= 1 && i <= total : true);
  }

  // Add a helper function to calculate days ago
  function getDaysAgo(dateString: string) {
    const now = new Date();
    const created = new Date(dateString);
    const diffTime = now.getTime() - created.getTime();
    const diffSeconds = Math.floor(diffTime / 1000);
    const diffMinutes = Math.floor(diffTime / (1000 * 60));
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    if (diffSeconds < 60) return `${diffSeconds} second${diffSeconds === 1 ? '' : 's'} ago`;
    if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes === 1 ? '' : 's'} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
    if (diffDays === 1) return '1 day ago';
    return `${diffDays} days ago`;
  }

  return (
    <div className="bg-gray-800 min-h-screen">
      <div className="p-6 w-2/3 mx-auto grid grid-cols-1 gap-6">
        {loading ? (
          Array.from({ length: 3 }).map((_, idx) => (
            <Card key={idx} className="bg-slate-900 border border-slate-700 text-slate-200">
              <CardHeader>
                <CardTitle><Skeleton className="h-6 w-3/4 mb-2" /></CardTitle>
                <CardDescription><Skeleton className="h-4 w-1/2 mb-2" /></CardDescription>
                <CardAction>
                  <Skeleton className="h-4 w-16 inline-block" />
                </CardAction>
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-1/3 mb-2" />
              </CardContent>
              <CardFooter>
                <Skeleton className="h-4 w-1/4" />
              </CardFooter>
            </Card>
          ))
        ) : jobs.length === 0 ? (
          <div className="col-span-full text-center text-slate-400 text-lg py-12">No applications published yet.</div>
        ) : (
          jobs.map(job => (
            <Card key={job.id} className="bg-slate-900 border border-slate-700 text-slate-200">
              <CardHeader className="flex flex-row justify-between items-start">
                <div>
                  <CardTitle className="text-yellow-400 mb-2">{job.title}</CardTitle>
                  <CardDescription className="text-slate-400">
                    <div className="mb-3">Job Description: {job.description}</div>
                    <div className='mb-1'>Openings: <span className="text-slate-200">{job.personCount}</span></div>
                    <div className='mb-1'>Budget: <span className="text-slate-200">{job.budget}</span></div>
                    <div>Duration: <span className="text-slate-200">{job.duration}</span></div>
                  </CardDescription>
                </div>
                <div className="text-xs text-gray-400 whitespace-nowrap ml-4 mt-1">{getDaysAgo(job.createdAt)}</div>
              </CardHeader>
              <CardContent>
                <div>
                  <div>Posted by:</div>
                  {job.userProfile ? (
                    <ul className="ml-4 list-disc text-sm text-gray-400">
                      <li>Name: {job.userProfile.firstName} {job.userProfile.lastName}</li>
                      <li>Email: {job.userProfile.email}</li>
                      <li>Contact No: {job.userProfile.phoneCode} {job.userProfile.phoneNumber}</li>
                    </ul>
                  ) : (
                    <div>Unknown</div>
                  )}
                </div>
              </CardContent>
              <CardFooter>
                <p>Location: {job.location?.name || job.locationId || "N/A"}</p>
              </CardFooter>
            </Card>
          ))
        )}
      </div>
      {/* Pagination Controls */}
      {!loading && totalJobs > PAGE_SIZE && (
        <Pagination className="mt-6">
          <PaginationContent>
            {/* Only show Previous if not on first page */}
            {page > 1 && (
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={e => { e.preventDefault(); setPage(p => Math.max(1, p - 1)); }}
                  aria-disabled={page === 1}
                />
              </PaginationItem>
            )}
            {getPaginationItems(page, totalPages).map((item, idx) =>
              item === 'ellipsis' ? (
                <PaginationItem key={`ellipsis-${idx}`}>
                  <PaginationEllipsis />
                </PaginationItem>
              ) : (
                <PaginationItem key={item}>
                  <PaginationLink
                    href="#"
                    isActive={page === item}
                    className={page === item ? 'text-black bg-white' : ''}
                    onClick={e => { e.preventDefault(); setPage(item as number); }}
                  >
                    {item}
                  </PaginationLink>
                </PaginationItem>
              )
            )}
            {/* Only show Next if not on last page */}
            {page < totalPages && (
              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={e => { e.preventDefault(); setPage(p => Math.min(totalPages, p + 1)); }}
                  aria-disabled={page === totalPages}
                />
              </PaginationItem>
            )}
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
};

export default JobApplicationsPage;
