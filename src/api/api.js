const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
const TOKEN_KEY = "hallucination_auth_token";

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY) || "";
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  }
}

export function clearAuthToken() {
  localStorage.removeItem(TOKEN_KEY);
}

function buildUrl(path, query) {
  const url = new URL(`${API_BASE_URL}${path}`);

  if (query && typeof query === "object") {
    Object.entries(query).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "") return;
      url.searchParams.set(key, String(value));
    });
  }

  return url.toString();
}

function parseBackendError(parsed, rawText, status) {
  const detail = parsed?.detail || parsed?.message || rawText || `HTTP ${status}`;

  if (Array.isArray(detail)) {
    return detail
      .map((item) => item?.msg || item?.message || JSON.stringify(item))
      .join("; ");
  }

  if (typeof detail === "object") {
    return JSON.stringify(detail);
  }

  return String(detail);
}

export async function apiRequest(path, options = {}) {
  const {
    method = "GET",
    body,
    query,
    auth = true,
    headers = {},
  } = options;

  const token = getAuthToken();
  const requestHeaders = {
    Accept: "application/json",
    ...headers,
  };

  if (body !== undefined) {
    requestHeaders["Content-Type"] = "application/json";
  }

  if (auth && token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(buildUrl(path, query), {
    method,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const rawText = await response.text();
  let parsed = null;

  try {
    parsed = rawText ? JSON.parse(rawText) : null;
  } catch {
    parsed = null;
  }

  if (!response.ok) {
    if (response.status === 401 && auth) {
      clearAuthToken();
    }
    throw new Error(parseBackendError(parsed, rawText, response.status));
  }

  return parsed;
}

export async function analyzePrompt(model, prompt) {
  return apiRequest("/analyze", {
    method: "POST",
    body: { model, prompt },
    auth: true,
  });
}

export async function registerUser(payload) {
  const data = await apiRequest("/auth/register", {
    method: "POST",
    body: payload,
    auth: false,
  });

  if (data?.access_token) {
    setAuthToken(data.access_token);
  }

  return data;
}

export async function loginUser(payload) {
  const data = await apiRequest("/auth/login", {
    method: "POST",
    body: payload,
    auth: false,
  });

  if (data?.access_token) {
    setAuthToken(data.access_token);
  }

  return data;
}

export async function fetchMe() {
  return apiRequest("/auth/me", { auth: true });
}

export async function updateMe(payload) {
  return apiRequest("/auth/me", {
    method: "PATCH",
    body: payload,
    auth: true,
  });
}

export async function deleteProfile(password) {
  return apiRequest("/auth/me", {
    method: "DELETE",
    body: { password },
    auth: true,
  });
}

export async function fetchChecks(query = {}) {
  return apiRequest("/analyses", { query, auth: true });
}

export async function fetchCheckById(id) {
  return apiRequest(`/analyses/${id}`, { auth: true });
}

export async function deleteCheck(id) {
  return apiRequest(`/analyses/${id}`, {
    method: "DELETE",
    auth: true,
  });
}

export async function fetchCheckStats() {
  return apiRequest("/analyses/stats/overview", { auth: true });
}

export async function deleteChecksByIds(ids = []) {
  const uniqueIds = Array.from(new Set(ids)).filter(Boolean);
  for (const id of uniqueIds) {
    await deleteCheck(id);
  }
  return { deleted: uniqueIds.length };
}

// Backward compatible names for old imports.
export const fetchAnalyses = fetchChecks;
export const fetchAnalysisById = fetchCheckById;
export const deleteAnalysis = deleteCheck;
export const fetchAnalysisStats = fetchCheckStats;
