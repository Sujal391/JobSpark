import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function buildQueryParams(options: {
  skip?: number;
  take?: number;
  status?: string;
  search?: string;
  search_column?: string;
  sorting?: { id: string; desc: boolean }[];
}): URLSearchParams {
  const params = new URLSearchParams();
  if (typeof options.skip === "number")
    params.append("skip", options.skip.toString());
  if (typeof options.take === "number")
    params.append("take", options.take.toString());
  if (options.status && options.status !== "all")
    params.append("status", options.status);
  if (options.search) params.append("search", options.search);
  if (options.search_column)
    params.append("search_column", options.search_column);
  if (options.sorting && options.sorting.length > 0) {
    params.append(
      "orderBy",
      `${options.sorting[0].id}|${options.sorting[0].desc ? "desc" : "asc"}`
    );
  } else {
    // Default sorting: createdAt desc
    params.append("orderBy", "createdAt|desc");
  }
  return params;
}
