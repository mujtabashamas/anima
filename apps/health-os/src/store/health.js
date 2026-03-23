import { create } from "zustand";
import axios from "axios";

const api = axios.create({ baseURL: "/api" });

export const useHealthStore = create((set, get) => ({
  // State
  biomarkers: [],
  vitals: [],
  sleepLogs: [],
  workouts: [],
  supplements: [],
  bodyLogs: [],
  loading: false,
  error: null,

  // Actions
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  fetchBiomarkers: async (userId) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.get(`/biomarkers?userId=${userId}`);
      set({ biomarkers: data.data, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  fetchVitals: async (userId, type) => {
    set({ loading: true, error: null });
    try {
      const params = new URLSearchParams({ userId });
      if (type) params.set("type", type);
      const { data } = await api.get(`/vitals?${params}`);
      set({ vitals: data.data, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  fetchSleepLogs: async (userId) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.get(`/sleep?userId=${userId}`);
      set({ sleepLogs: data.data, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  fetchWorkouts: async (userId) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.get(`/training?userId=${userId}`);
      set({ workouts: data.data, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  fetchSupplements: async (userId) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.get(`/supplements?userId=${userId}`);
      set({ supplements: data.data, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  fetchBodyLogs: async (userId) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.get(`/body?userId=${userId}`);
      set({ bodyLogs: data.data, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },
}));
