import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { api, ApiError } from "./api";

// Not "refresh": on 127.0.0.1 the staff app has a cookie with that name, and ports share their cookies.
const COOKIE = "shop_refresh";
const LIFETIME = 24 * 60 * 60; // seconds, as long as the backend accepts a refresh token

/** A new access token for each request, because pages can't store one. The browser never sees it. */
const accessToken = cache(async () => {
  const refresh = (await cookies()).get(COOKIE)?.value;
  if (!refresh) return null;
  return api<{ access: string }>("auth/refresh/", { body: { refresh } }).then(
    ({ access }) => access,
    (error) => {
      if (error instanceof ApiError && [401, 403].includes(error.status)) return null;
      throw error;
    },
  );
});

/** Only for what the header shows. Pages for customers call userApi, which checks the login. */
export const hasSession = async () => (await cookies()).has(COOKIE);

/** Calls the backend as the logged in customer, or sends the visitor to the login page. */
export async function userApi<T>(path: string, { next, ...options }: Parameters<typeof api>[1] & { next?: "checkout" } = {}) {
  const token = await accessToken();
  const toLogin = () => redirect(next ? `/login?next=${next}` : "/login");
  if (!token) return toLogin();
  return api<T>(path, { ...options, token }).catch((error) => {
    // The password was changed on another device.
    if (error instanceof ApiError && error.status === 401) toLogin();
    throw error;
  });
}

export async function startSession(username: string, password: string) {
  await saveSession(await api<{ refresh: string }>("auth/login/", { body: { username, password } }));
}

export async function saveSession({ refresh }: { refresh: string }) {
  (await cookies()).set(COOKIE, refresh, {
    httpOnly: true,
    sameSite: "lax",
    // Off on plain http://127.0.0.1, where some browsers would drop the cookie.
    secure: (await headers()).get("x-forwarded-proto") === "https",
    maxAge: LIFETIME,
    path: "/",
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}
