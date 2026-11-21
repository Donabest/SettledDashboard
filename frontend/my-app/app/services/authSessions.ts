type AuthUser = {
  id: string;
  name: string;
};
const TOKEN_KEY = "settled-token-key";
const USER_KEY = "settled-user-key";
const AUTH_EVENT = "auth-change";

export function saveAuthSession(token: string, user: AuthUser) {
  if (typeof window === "undefined") return;
  const storage = window.sessionStorage;
  clearAuthSession();

  storage.setItem(TOKEN_KEY, token);
  storage.setItem(USER_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event(AUTH_EVENT));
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

  window.dispatchEvent(new Event(AUTH_EVENT));
}

export function subscribeToAuth(callback: () => void) {
  window.addEventListener("storage", callback); // other tabs
  window.addEventListener(AUTH_EVENT, callback); // this tab
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(AUTH_EVENT, callback);
  };
}
