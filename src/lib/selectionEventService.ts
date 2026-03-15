import { getApiBaseUrl } from "./env";
import { useAuthStore } from "@/stores/authStore";

export interface SelectionEvent {
  id: number;
  title: string;
  description: string | null;
  type: string;
  start_date: string;
  end_date: string;
  color: string;
  products?: {
    id: number;
    name: string;
    price: number;
    category_id?: number;
    category?: {
        id: number;
        name: string;
        type: string;
    };
  }[];
  product_ids?: number[];
  created_at: string;
  updated_at: string;
}

const getHeaders = () => {
  const token = useAuthStore.getState().token;
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

export const selectionEventService = {
  getAll: async (): Promise<{ success: boolean; data: SelectionEvent[] }> => {
    const response = await fetch(`${getApiBaseUrl()}/selection-events`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch events");
    return response.json();
  },

  getAdminEvents: async (): Promise<{ success: boolean; data: SelectionEvent[] }> => {
    const response = await fetch(`${getApiBaseUrl()}/admin/selection-events`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch admin events");
    return response.json();
  },

  getById: async (id: number): Promise<{ success: boolean; data: SelectionEvent }> => {
    const response = await fetch(`${getApiBaseUrl()}/selection-events/${id}`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch event detail");
    return response.json();
  },

  create: async (data: Partial<SelectionEvent>): Promise<{ success: boolean; data: SelectionEvent }> => {
    const response = await fetch(`${getApiBaseUrl()}/admin/selection-events`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error("Failed to create event");
    return response.json();
  },

  update: async (id: number, data: Partial<SelectionEvent>): Promise<{ success: boolean; data: SelectionEvent }> => {
    const response = await fetch(`${getApiBaseUrl()}/admin/selection-events/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error("Failed to update event");
    return response.json();
  },

  delete: async (id: number): Promise<{ success: boolean; message: string }> => {
    const response = await fetch(`${getApiBaseUrl()}/admin/selection-events/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to delete event");
    return response.json();
  },
};
