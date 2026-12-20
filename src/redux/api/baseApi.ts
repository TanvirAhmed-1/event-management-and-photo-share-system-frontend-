import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { RootState } from "../store";
import { logout, setToken } from "../features/auth/authSlice";
import { removeTokenCookie, setTokenCookie } from "../server/storeCookies";

let refreshPromise: Promise<string | null> | null = null;

function getRequestUrl(args: unknown): string {
  if (typeof args === "string") return args;
  if (args && typeof args === "object" && "url" in args) {
    return String((args as { url?: unknown }).url || "");
  }
  return "";
}

async function refreshAccessTokenSilently(baseUrl: string): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${baseUrl}/auth/refresh`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) return null;
      const json = (await response.json()) as {
        success?: boolean;
        data?: { accessToken?: string };
      };
      return json?.success && json?.data?.accessToken
        ? json.data.accessToken
        : null;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const dynamicBaseQuery = async (args: any, api: any, extraOptions: any) => {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
    const rawBaseQuery = fetchBaseQuery({
      baseUrl,
      credentials: "include",
      prepareHeaders: (headers, { getState }) => {
        const token = (getState() as RootState).auth.token;
        if (token) {
          headers.set("Authorization", `Bearer ${token}`);
        }
        return headers;
      },
    });

    let result = await rawBaseQuery(args, api, extraOptions);
    const reqUrl = getRequestUrl(args);
    const isAuthAttempt =
      reqUrl.includes("/auth/login") ||
      reqUrl.includes("/auth/register") ||
      reqUrl.includes("/auth/refresh");

    if (result?.error && result.error.status === 401 && !isAuthAttempt) {
      const newToken = await refreshAccessTokenSilently(baseUrl);
      if (newToken) {
        api.dispatch(setToken(newToken));
        await setTokenCookie(newToken);
        result = await rawBaseQuery(args, api, extraOptions);
      } else {
        api.dispatch(logout());
        await removeTokenCookie();
      }
    }

    return result;
  } catch (error) {
    console.error("Unexpected API Error:", error);
    return {
      error: { status: "FETCH_ERROR", data: "Unexpected error occurred" },
    };
  }
};

export const baseApi = createApi({
  reducerPath: "baseApi",
  baseQuery: dynamicBaseQuery,
  tagTypes: ["user", "package", "eventPackage", "event", "photo", "ai", "review", "eventType", "service", "food", "settings", "blog", "operations", "payment", "cms", "notification", "inquiry", "guest"],
  endpoints: () => ({}),
});
