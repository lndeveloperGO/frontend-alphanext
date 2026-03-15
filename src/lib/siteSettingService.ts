import { getApiBaseUrl } from "@/lib/env";
import { useAuthStore } from "@/stores/authStore";

export interface SiteSetting {
  id: number;
  key: string;
  value: string;
  type: string;
  label: string;
}

export interface SiteSettingsMap {
  [key: string]: string;
}

const getApiUrl = () => getApiBaseUrl();

const getAuthHeader = () => {
  const token = useAuthStore.getState().token;
  return {
    Authorization: `Bearer ${token}`,
  };
};

export const siteSettingService = {
  // Public
  getPublicSettings: async () => {
    const response = await fetch(`${getApiUrl()}/public/site-settings?t=${Date.now()}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response.ok) throw new Error("Failed to fetch public settings");
    return await response.json();
  },

  // Admin
  getAdminSettings: async () => {
    const response = await fetch(`${getApiUrl()}/admin/site-settings?t=${Date.now()}`, {
      method: "GET",
      headers: getAuthHeader(),
    });
    if (!response.ok) throw new Error("Failed to fetch admin settings");
    return await response.json();
  },

  updateSetting: async (id: number, data: { value?: string; image?: File }) => {
    const formData = new FormData();
    if (data.value !== undefined) formData.append("value", data.value);
    if (data.image) formData.append("image", data.image);

    const response = await fetch(`${getApiUrl()}/admin/site-settings/${id}`, {
      method: "POST",
      headers: getAuthHeader(),
      body: formData,
    });
    
    if (!response.ok) throw new Error("Failed to update setting");
    return await response.json();
  },
};

export const getImageUrl = (path: string) => {
  if (!path) return "";
  if (path.startsWith("http") || path.startsWith("blob:") || path.startsWith("/")) {
    // If it's an external URL, we don't necessarily want to cache-bust it unless it's managed by us
    return path;
  }
  const apiBaseUrl = getApiBaseUrl();
  const baseUrl = apiBaseUrl.replace(/\/api$/, "");
  return `${baseUrl}/storage/${path}?t=${Date.now()}`;
};
