import { getApiBaseUrl } from "@/lib/env";
import { useAuthStore } from "@/stores/authStore";

const getApiUrl = () => getApiBaseUrl();

export interface DatabaseNotification {
  id: string;
  type: string;
  notifiable_type: string;
  notifiable_id: number;
  data: {
    title: string;
    message: string;
    data?: any;
  };
  read_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaginatedNotifications {
  data: DatabaseNotification[];
  current_page: number;
  last_page: number;
  total: number;
}

const getAuthHeader = () => {
  const token = useAuthStore.getState().token;
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
};

export const notificationService = {
  // User methods
  getNotifications: async (page = 1): Promise<PaginatedNotifications> => {
    const response = await fetch(`${getApiUrl()}/notifications?page=${page}`, {
      method: "GET",
      headers: getAuthHeader(),
    });
    if (!response.ok) throw new Error("Failed to fetch notifications");
    return await response.json();
  },

  markAsRead: async (id: string) => {
    const response = await fetch(`${getApiUrl()}/notifications/${id}/read`, {
      method: "POST",
      headers: getAuthHeader(),
    });
    if (!response.ok) throw new Error("Failed to mark notification as read");
    return await response.json();
  },

  markAllAsRead: async () => {
    const response = await fetch(`${getApiUrl()}/notifications/read-all`, {
      method: "POST",
      headers: getAuthHeader(),
    });
    if (!response.ok) throw new Error("Failed to mark all notifications as read");
    return await response.json();
  },

  deleteNotification: async (id: string) => {
    const response = await fetch(`${getApiUrl()}/notifications/${id}`, {
      method: "DELETE",
      headers: getAuthHeader(),
    });
    if (!response.ok) throw new Error("Failed to delete notification");
    return await response.json();
  },

  // Admin methods
  sendNotification: async (payload: {
    target: "all" | "specific";
    user_ids?: number[];
    title: string;
    message: string;
  }) => {
    const response = await fetch(`${getApiUrl()}/admin/notifications/send`, {
      method: "POST",
      headers: getAuthHeader(),
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to send notification");
    }
    return await response.json();
  },
};
