import Cookies from "js-cookie";
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

export interface ApiFetchOptions extends RequestInit {
  // Optionally extend for custom options in the future
}

function normalizeHeaders(
  headers: HeadersInit | undefined
): Record<string, string> {
  if (!headers) return {};
  if (headers instanceof Headers) {
    const result: Record<string, string> = {};
    headers.forEach((value, key) => {
      result[key] = value;
    });
    return result;
  }
  if (Array.isArray(headers)) {
    return headers.reduce((acc, [key, value]) => {
      acc[key] = value;
      return acc;
    }, {} as Record<string, string>);
  }
  return headers as Record<string, string>;
}

export async function apiFetch<T = any>(
  url: string,
  options: ApiFetchOptions = {}
): Promise<T | undefined> {
  try {
    // Prepend base URL if url is relative
    const fullUrl = url.startsWith("http") ? url : `${BASE_URL}${url}`;

    // Get auth token from localStorage if in browser
    let authToken = undefined;
    if (typeof window !== "undefined") {
      authToken = Cookies.get("authToken");
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...normalizeHeaders(options.headers),
    };
    if (authToken) {
      headers["Authorization"] = `Bearer ${authToken}`;
    }

    const response = await fetch(fullUrl, {
      ...options,
      headers,
    });

    const contentType = response.headers.get("content-type");
    let data: any = null;
    if (contentType && contentType.includes("application/json")) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    if (response.status === 401) {
      // Optional: clear token
      Cookies.remove("authToken");

      // Redirect to login
      window.location.href = "/"; // or use Next.js router
      return;
    }

    if (!response.ok) {
      throw new Error(
        data?.message || response.statusText || "Something went wrong"
      );
    }

    return data as T;
  } catch (error: any) {
    // Optionally log or transform error here
    throw error;
  }
}
