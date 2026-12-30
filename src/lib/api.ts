const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const TOKEN_KEY = "hasiru_auth_token";

export interface AppUser {
  user_id?: number;
  id: string;
  name?: string;
  email: string;
  phone?: string;
  role?: "Farmer" | "Equipment Owner" | "Admin";
  address?: string;
  chc_id?: number | null;
  user_metadata: {
    name?: string;
    full_name?: string;
    phone?: string;
    address?: string;
    village?: string;
    role?: string;
    chc_location?: string;
  };
  created_at?: string;
}

type AuthListener = (user: AppUser | null) => void;
const authListeners = new Set<AuthListener>();

function notifyAuthChange(user: AppUser | null) {
  authListeners.forEach((cb) => cb(user));
}

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export async function apiRequest<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<{ data: T | null; error: string | null }> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  try {
    const res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { data: null, error: json.error || `Request failed (${res.status})` };
    }
    return { data: json as T, error: null };
  } catch (err: any) {
    return { data: null, error: err?.message || "Network error" };
  }
}

export const authApi = {
  async getSession(): Promise<{ user: AppUser | null }> {
    const token = getAuthToken();
    if (!token) return { user: null };
    const { data, error } = await apiRequest<{ user: AppUser }>("/api/auth/me");
    if (error || !data?.user) {
      setAuthToken(null);
      return { user: null };
    }
    return { user: data.user };
  },

  onAuthStateChange(callback: AuthListener): { unsubscribe: () => void } {
    authListeners.add(callback);
    return {
      unsubscribe: () => {
        authListeners.delete(callback);
      },
    };
  },

  async signUp(payload: {
    email: string;
    password: string;
    options?: { data?: AppUser["user_metadata"] };
  }): Promise<{ user: AppUser | null; error: string | null }> {
    const meta = payload.options?.data || {};
    const { data, error } = await apiRequest<{ user: AppUser; token: string }>(
      "/api/auth/register",
      {
        method: "POST",
        body: JSON.stringify({
          email: payload.email,
          password: payload.password,
          name: meta.name,
          phone: meta.phone,
          address: meta.address || meta.village,
          data: meta,
        }),
      }
    );
    if (error || !data) {
      return { user: null, error: error || "Sign up failed" };
    }
    setAuthToken(data.token);
    notifyAuthChange(data.user);
    return { user: data.user, error: null };
  },

  async signInWithPassword(payload: {
    email: string;
    password: string;
  }): Promise<{ user: AppUser | null; error: string | null }> {
    const { data, error } = await apiRequest<{ user: AppUser; token: string }>(
      "/api/auth/login",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
    if (error || !data) {
      return { user: null, error: error || "Login failed" };
    }
    setAuthToken(data.token);
    notifyAuthChange(data.user);
    return { user: data.user, error: null };
  },

  async updateUser(payload: {
    data: AppUser["user_metadata"];
  }): Promise<{ user: AppUser | null; error: string | null }> {
    const { data, error } = await apiRequest<{ user: AppUser }>(
      "/api/users/profile",
      {
        method: "PUT",
        body: JSON.stringify(payload.data),
      }
    );
    if (error || !data) {
      return { user: null, error: error || "Update failed" };
    }
    notifyAuthChange(data.user);
    return { user: data.user, error: null };
  },

  async signOut(): Promise<void> {
    await apiRequest("/api/auth/logout", { method: "POST" }).catch(() => {});
    setAuthToken(null);
    notifyAuthChange(null);
  },
};

export async function uploadFile(
  file: File
): Promise<{ url: string | null; error: string | null }> {
  const formData = new FormData();
  formData.append("file", file);
  const { data, error } = await apiRequest<{ url: string }>("/api/upload", {
    method: "POST",
    body: formData,
  });
  if (error || !data?.url) {
    return { url: null, error: error || "Upload failed" };
  }
  return { url: data.url, error: null };
}
