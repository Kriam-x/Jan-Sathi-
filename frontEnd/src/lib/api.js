import { getDeviceId } from "./deviceId";
import { mockFallback } from "./mockApi";

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1"
).replace(/\/$/, "");

export const TOKEN_KEY = "ct_jwt";

export function getToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export class ApiError extends Error {
  constructor(message, status, payload) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

/**
 * Thin fetch wrapper: attaches the JWT and the x-device-id fingerprint,
 * mirrors the axiosClient contract from the frontend plan.
 */
export async function apiRequest(path, { method = "GET", body, headers = {}, auth = true } = {}) {
  const finalHeaders = { Accept: "application/json", ...headers };

  if (body !== undefined) finalHeaders["Content-Type"] = "application/json";

  if (typeof window !== "undefined") {
    finalHeaders["x-device-id"] = getDeviceId();
    const token = getToken();
    if (auth && token) finalHeaders["Authorization"] = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: finalHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    // Backend unreachable: serve the demo dataset when this path is mocked.
    const mocked = mockFallback(path, { method, body });
    if (mocked !== undefined) return mocked;
    throw new ApiError("Could not reach the Civic Tracker API. Is the backend running?", 0);
  }

  const text = await res.text();
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }

  if (!res.ok) {
    // Backend is up but broken (5xx): the demo dataset keeps the UI usable.
    if (res.status >= 500) {
      const mocked = mockFallback(path, { method, body });
      if (mocked !== undefined) return mocked;
    }
    const message =
      (payload && (payload.message || payload.error)) || `Request failed (${res.status})`;
    throw new ApiError(message, res.status, payload);
  }

  // If response matches ApiResponse { statusCode, data, message }, unwrap data while preserving meta
  if (payload && typeof payload === "object" && payload.data !== undefined) {
    if (typeof payload.data === "object" && payload.data !== null && !Array.isArray(payload.data)) {
      return {
        ...payload.data,
        message: payload.message,
        statusCode: payload.statusCode,
        rawPayload: payload
      };
    }
    return payload.data;
  }

  return payload;
}
