export function normalizeApiUrl(value) {
  let url;
  try {
    url = new URL(value.trim());
  } catch {
    throw new Error("Enter a valid API URL, such as http://localhost:4000.");
  }
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      "Use an HTTP or HTTPS API origin without a path or credentials.",
    );
  }
  return url.origin;
}

export function createApiClient(baseUrl, fetchImpl = fetch) {
  const origin = normalizeApiUrl(baseUrl);

  async function request(path, options = {}) {
    let response;
    try {
      response = await fetchImpl(`${origin}${path}`, {
        ...options,
        credentials: "include",
        headers: {
          ...(options.body ? { "Content-Type": "application/json" } : {}),
          ...options.headers,
        },
      });
    } catch {
      throw new Error(
        "Cannot reach the API. Check that it is running and allows this frontend origin.",
      );
    }

    const contentType = response.headers.get("content-type") || "";
    const body = contentType.includes("application/json")
      ? await response.json().catch(() => null)
      : null;

    if (!response.ok || body?.success === false) {
      const message = Array.isArray(body?.message)
        ? body.message.join("; ")
        : body?.message ||
          `HTTP ${response.status} ${response.statusText}`.trim();
      throw new Error(message);
    }
    return body?.data !== undefined ? body.data : body;
  }

  return {
    health: () => request("/health"),
    profile: () => request("/api/auth/profile"),
    login: (email, password) =>
      request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    logout: () => request("/api/auth/logout", { method: "POST" }),
    collections: () => request("/api/metadata/collections?page=1&limit=20"),
    records: (slug) =>
      request(`/api/content/${encodeURIComponent(slug)}?page=1&limit=10`),
  };
}
