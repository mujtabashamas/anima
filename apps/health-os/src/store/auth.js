import { create } from "zustand";
import axios from "axios";

const api = axios.create({ baseURL: "/api" });

export const useAuthStore = create((set) => ({
  user: null,
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.post("/auth", {
        action: "login",
        email,
        password,
      });
      set({ user: data.data.user, isLoading: false });
      return data.data;
    } catch (err) {
      const msg =
        err.response?.data?.error || "Login failed. Please try again.";
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  register: async (name, email, password) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.post("/auth", {
        action: "register",
        name,
        email,
        password,
      });
      set({ user: data.data.user, isLoading: false });
      return data.data;
    } catch (err) {
      const msg =
        err.response?.data?.error || "Registration failed. Please try again.";
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  fetchUser: async () => {
    try {
      const { data } = await api.get("/auth");
      set({ user: data.data.user });
    } catch {
      set({ user: null });
    }
  },

  logout: async () => {
    try {
      await api.delete("/auth");
    } catch {
      // ignore
    }
    set({ user: null });
  },

  clearError: () => set({ error: null }),
}));
