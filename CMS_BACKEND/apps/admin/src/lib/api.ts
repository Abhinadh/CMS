const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

/**
 * Safely parses the response payload, gracefully handling non-JSON (HTML 502/504 errors).
 */
async function parseResponseBody(response: Response): Promise<any> {
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }
  const text = await response.text().catch(() => "");
  return {
    message: text
      ? `Server error: ${text.slice(0, 200)}`
      : `HTTP error ${response.status}: ${response.statusText || "Request failed"}`,
  };
}

/**
 * Extracts a friendly error message from the response payload.
 */
function extractErrorMessage(json: any, response: Response): string {
  if (json) {
    if (Array.isArray(json.message)) {
      return json.message.join("; ");
    }
    if (typeof json.message === "string" && json.message.trim()) {
      return json.message;
    }
    if (typeof json.error === "string" && json.error.trim()) {
      return json.error;
    }
  }
  return `HTTP error ${response.status}: ${response.statusText || "Request failed"}`;
}

/**
 * Fetches data from the API and attaches the authorization token if it exists.
 * @param path The API endpoint path, e.g., `/api/users`
 * @param options Fetch options
 * @returns The `data` payload from the JSON response
 */
export async function apiFetch(path: string, options: RequestInit = {}): Promise<any> {
  clearLegacyTokens();
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      credentials: "include",
    });
  } catch (error: any) {
    throw new Error(
      error?.message?.includes("Failed to fetch")
        ? "Unable to connect to the CMS API server. Please ensure the backend is running."
        : error?.message || "Network error occurred."
    );
  }

  const json = await parseResponseBody(response);

  if (!response.ok) {
    throw new Error(extractErrorMessage(json, response));
  }

  return json?.data !== undefined ? json.data : json;
}

/**
 * Fetches data from the API and returns both 'data' and 'meta' objects for pagination.
 */
export async function apiFetchPaginated(
  path: string,
  options: RequestInit = {}
): Promise<{ data: any; meta?: any }> {
  clearLegacyTokens();
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      credentials: "include",
    });
  } catch (error: any) {
    throw new Error(
      error?.message?.includes("Failed to fetch")
        ? "Unable to connect to the CMS API server. Please ensure the backend is running."
        : error?.message || "Network error occurred."
    );
  }

  const json = await parseResponseBody(response);

  if (!response.ok) {
    throw new Error(extractErrorMessage(json, response));
  }

  return {
    data: json?.data !== undefined ? json.data : json,
    meta: json?.meta,
  };
}

/**
 * Recursively fetches all pages of a paginated API endpoint.
 * Assumes the API returns an array (or an object containing an items array) in json.data.
 */
export async function apiFetchAll(
  path: string,
  limit = 20,
  options: RequestInit = {}
): Promise<any[]> {
  let page = 1;
  let allItems: any[] = [];
  let hasMore = true;

  while (hasMore) {
    const separator = path.includes("?") ? "&" : "?";
    const paginatedPath = `${path}${separator}page=${page}&limit=${limit}`;
    const data = await apiFetch(paginatedPath, options);

    const items = Array.isArray(data) ? data : data?.items || data || [];
    if (!Array.isArray(items)) {
      break;
    }

    allItems = [...allItems, ...items];

    if (items.length < limit) {
      hasMore = false;
    } else {
      page++;
    }
  }

  return allItems;
}

export async function logout(): Promise<void> {
  clearLegacyTokens();
  try {
    await apiFetch("/api/auth/logout", { method: "POST" });
  } catch {
    // Clear the browser-side session by returning to login, even if the API is unavailable.
  }
}

function clearLegacyTokens(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem("jj_cms_token");
    localStorage.removeItem("vista_token");
  }
}
