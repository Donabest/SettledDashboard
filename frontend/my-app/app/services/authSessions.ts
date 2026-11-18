type AuthUser = {
  id: string;
  name: string;
};
const TOKEN_KEY = "settled-token-key";
const USER_KEY = "settled-user-key";

export function saveAuthSession(token: string, user: AuthUser) {
  if (typeof window === "undefined") return;
  const storage = window.sessionStorage;
  clearAuthSession();

  storage.setItem(TOKEN_KEY, token);
  storage.setItem(USER_KEY, JSON.stringify(user));
}

export function getAuthSession() {
  if (typeof window === "undefined") return;
  const getSession = window.sessionStorage.getItem(TOKEN_KEY);
  return getSession;
}

export function getAuthUser() {
  if (typeof window === "undefined") return;
  const serialized = window.sessionStorage.getItem(USER_KEY);
  if (!serialized) return null;
  try {
    return JSON.parse(serialized) as AuthUser;
  } catch {
    return null;
  }
}

export function clearAuthSession() {
  if (typeof window === "undefined") return;
  const storage = window.sessionStorage;
  storage.removeItem(TOKEN_KEY);
  storage.removeItem(USER_KEY);
}
