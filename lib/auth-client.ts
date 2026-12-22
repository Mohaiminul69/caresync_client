import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

// No baseURL: auth calls go to /api/auth on this site, which proxies to the API server.
export const authClient = createAuthClient({
  plugins: [
    jwtClient(),
    inferAdditionalFields({
      user: { role: { type: "string", required: false, input: true } },
    }),
  ],
});

export const { useSession, signIn, signUp, signOut } = authClient;

export type Role = "admin" | "operator" | "user";

export function dashboardPath(role?: string | null) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "operator") return "/dashboard/operator";
  return "/dashboard/patient";
}

/** Only allow same-site paths after login, never full URLs. */
export function safeRedirect(path?: string | null) {
  return path && path.startsWith("/") && !path.startsWith("//") ? path : null;
}
