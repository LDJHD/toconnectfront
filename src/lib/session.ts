/** Sessions client / admin stockées dans le navigateur. */

export type UserSession = {
  email: string;
  token: string;
  utilisateur?: { id: number; nom?: string; email?: string; telephone?: string; points?: number; statut?: string };
  [k: string]: any;
};

const isBrowser = () => typeof window !== "undefined";

export function getUserSession(): UserSession | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem("login_user");
    const token = localStorage.getItem("auth_token");
    if (!raw || !token) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setUserSession(data: UserSession) {
  localStorage.setItem("login_user", JSON.stringify(data));
  localStorage.setItem("auth_token", data.token);
  window.dispatchEvent(new Event("tc-session"));
}

export function updateStoredUser(patch: Record<string, any>) {
  const s = getUserSession();
  if (!s) return;
  s.utilisateur = { ...(s.utilisateur || ({} as any)), ...patch };
  localStorage.setItem("login_user", JSON.stringify(s));
  window.dispatchEvent(new Event("tc-session"));
}

export function clearUserSession() {
  if (!isBrowser()) return;
  localStorage.removeItem("login_user");
  localStorage.removeItem("auth_token");
  window.dispatchEvent(new Event("tc-session"));
}

export function getAdminSession(): { token: string; admin: any } | null {
  if (!isBrowser()) return null;
  try {
    const token = localStorage.getItem("admin_token");
    const admin = localStorage.getItem("admin_data");
    if (!token || !admin) return null;
    return { token, admin: JSON.parse(admin) };
  } catch {
    return null;
  }
}

export function clearAdminSession() {
  if (!isBrowser()) return;
  localStorage.removeItem("admin_token");
  localStorage.removeItem("admin_data");
}
