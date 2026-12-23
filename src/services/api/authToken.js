const AUTH_TOKEN_KEY = "pos_auth_token";

function getStorage() {
  return typeof window === "undefined" ? null : window.localStorage;
}

export function getAuthToken() {
  return getStorage()?.getItem(AUTH_TOKEN_KEY) ?? null;
}

export function setAuthToken(token) {
  getStorage()?.setItem(AUTH_TOKEN_KEY, token);
}

export function clearAuthToken() {
  getStorage()?.removeItem(AUTH_TOKEN_KEY);
}
