"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import ModuleLayout from "@/components/ModuleLayout";
import { lifestyleSubpages } from "@/config/subpages";
import {
  RiFilmLine,
  RiAddLine,
  RiCloseLine,
  RiLoader4Line,
  RiStarFill,
  RiStarLine,
  RiTvLine,
  RiMovieLine,
} from "react-icons/ri";

const STATUS_TABS = [
  { value: "all", label: "All" },
  { value: "want_to_watch", label: "Want to Watch" },
  { value: "currently_watching", label: "Currently Watching" },
  { value: "watched", label: "Watched" },
];

const PLATFORMS = [
  "Netflix",
  "Amazon Prime",
  "Disney+",
  "HBO Max",
  "Apple TV+",
  "Hulu",
  "Paramount+",
  "Peacock",
  "Crunchyroll",
  "YouTube",
  "Theater",
  "Other",
];

const GENRE_OPTIONS = [
  "Action",
  "Adventure",
  "Animation",
  "Comedy",
  "Crime",
  "Documentary",
  "Drama",
  "Fantasy",
  "Horror",
  "Mystery",
  "Romance",
  "Sci-Fi",
  "Thriller",
  "Western",
];

const STATUS_BADGE = {
  want_to_watch: { bg: "bg-blue-50", text: "text-blue-600", label: "Want to Watch" },
  currently_watching: { bg: "bg-amber-50", text: "text-amber-600", label: "Watching" },
  watched: { bg: "bg-emerald-50", text: "text-emerald-600", label: "Watched" },
};

export default function WatchlistPage() {
  const { user, fetchUser } = useAuthStore();
  useEffect(() => {
    if (!user) fetchUser();
  }, [user, fetchUser]);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [form, setForm] = useState({
    name: "",
    type: "movie",
    platform: "",
    status: "want_to_watch",
    rating: 0,
    releaseDate: "",
    genres: "",
  });

  const loadItems = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const { data } = await axios.get(`/api/watchlist?userId=${user.id}`);
      setItems(data.data || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      await axios.post("/api/watchlist", {
        userId: user.id,
        name: form.name.trim(),
        type: form.type,
        platform: form.platform || null,
        status: form.status,
        rating: form.rating || null,
        releaseDate: form.releaseDate || null,
        genres: form.genres || null,
      });
      setForm({
        name: "",
        type: "movie",
        platform: "",
        status: "want_to_watch",
        rating: 0,
        releaseDate: "",
        genres: "",
      });
      setShowModal(false);
      loadItems();
    } catch {
      // error handled silently
    } finally {
      setSaving(false);
    }
  };

  const filtered =
    activeTab === "all"
      ? items
      : items.filter((i) => i.status === activeTab);

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) =>
      i < (rating || 0) ? (
        <RiStarFill key={i} className="h-3.5 w-3.5 text-amber-400" />
      ) : (
        <RiStarLine key={i} className="h-3.5 w-3.5 text-[#ccc]" />
      )
    );
  };

  const tabCounts = {
    all: items.length,
    want_to_watch: items.filter((i) => i.status === "want_to_watch").length,
    currently_watching: items.filter((i) => i.status === "currently_watching").length,
    watched: items.filter((i) => i.status === "watched").length,
  };

  return (
    <ModuleLayout
      title="Watchlist"
      callout="Track movies and TV shows you want to watch, are watching, or have watched. Rate and review."
      subpages={lifestyleSubpages}
      actions={
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white transition-colors"
          style={{ backgroundColor: "#ff1a1a" }}
        >
          <RiAddLine className="h-4 w-4" />
          Add Title
        </button>
      }
    >
      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setActiveTab(tab.value)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
              activeTab === tab.value
                ? "bg-[#111] text-white"
                : "bg-white border border-[#eee] text-[#555] hover:border-[#ccc]"
            }`}
          >
            {tab.label}
            <span className="ml-1.5 opacity-70">({tabCounts[tab.value]})</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <RiLoader4Line className="h-6 w-6 animate-spin text-[#999]" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
              <RiFilmLine className="h-6 w-6 text-red-500" />
            </div>
            <p className="mt-3 text-sm font-medium text-[#111]">
              {activeTab === "all"
                ? "No titles in your watchlist"
                : `No ${STATUS_TABS.find((t) => t.value === activeTab)?.label.toLowerCase()} titles`}
            </p>
            <p className="mt-1 text-xs text-[#999]">
              Add movies and TV shows you want to watch, are watching, or have watched.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const badge = STATUS_BADGE[item.status] || STATUS_BADGE.want_to_watch;
            const genres = item.genres
              ? item.genres.split(",").map((g) => g.trim())
              : [];
            return (
              <div
                key={item.id}
                className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    {item.type === "movie" ? (
                      <RiMovieLine className="h-4 w-4 text-red-400 flex-shrink-0" />
                    ) : (
                      <RiTvLine className="h-4 w-4 text-indigo-400 flex-shrink-0" />
                    )}
                    <h3 className="text-sm font-semibold text-[#111] truncate">
                      {item.name}
                    </h3>
                  </div>
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium flex-shrink-0 ml-2 ${badge.bg} ${badge.text}`}
                  >
                    {badge.label}
                  </span>
                </div>

                <div className="mt-2 flex items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      item.type === "movie"
                        ? "bg-red-50 text-red-500"
                        : "bg-indigo-50 text-indigo-500"
                    }`}
                  >
                    {item.type === "movie" ? "Movie" : "TV Show"}
                  </span>
                  {item.platform && (
                    <span className="text-xs text-[#999]">{item.platform}</span>
                  )}
                </div>

                {item.rating > 0 && (
                  <div className="mt-2 flex items-center gap-0.5">
                    {renderStars(item.rating)}
                  </div>
                )}

                {genres.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {genres.map((g) => (
                      <span
                        key={g}
                        className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-[#555]"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                )}

                {item.releaseDate && (
                  <p className="mt-2 text-xs text-[#999]">
                    Released:{" "}
                    {new Date(item.releaseDate).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Quick Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-[#111]">Add to Watchlist</h2>
              <button onClick={() => setShowModal(false)} className="text-[#999] hover:text-[#555]">
                <RiCloseLine className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#555] mb-1">Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-lg border border-[#eee] px-3 py-2 text-sm text-[#111] focus:outline-none focus:border-[#999]"
                  placeholder="e.g. Inception"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#555] mb-1">Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full rounded-lg border border-[#eee] px-3 py-2 text-sm text-[#111] focus:outline-none focus:border-[#999]"
                  >
                    <option value="movie">Movie</option>
                    <option value="tv_show">TV Show</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#555] mb-1">Platform</label>
                  <select
                    value={form.platform}
                    onChange={(e) => setForm({ ...form, platform: e.target.value })}
                    className="w-full rounded-lg border border-[#eee] px-3 py-2 text-sm text-[#111] focus:outline-none focus:border-[#999]"
                  >
                    <option value="">Select</option>
                    {PLATFORMS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#555] mb-1">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full rounded-lg border border-[#eee] px-3 py-2 text-sm text-[#111] focus:outline-none focus:border-[#999]"
                >
                  <option value="want_to_watch">Want to Watch</option>
                  <option value="currently_watching">Currently Watching</option>
                  <option value="watched">Watched</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#555] mb-1">Rating (1-5)</label>
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }, (_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setForm({ ...form, rating: i + 1 })}
                    >
                      {i < form.rating ? (
                        <RiStarFill className="h-5 w-5 text-amber-400" />
                      ) : (
                        <RiStarLine className="h-5 w-5 text-[#ccc]" />
                      )}
                    </button>
                  ))}
                  {form.rating > 0 && (
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, rating: 0 })}
                      className="ml-2 text-xs text-[#999] hover:text-[#555]"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#555] mb-1">Release Date</label>
                <input
                  type="date"
                  value={form.releaseDate}
                  onChange={(e) => setForm({ ...form, releaseDate: e.target.value })}
                  className="w-full rounded-lg border border-[#eee] px-3 py-2 text-sm text-[#111] focus:outline-none focus:border-[#999]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#555] mb-1">
                  Genres
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {GENRE_OPTIONS.map((genre) => {
                    const selected = form.genres
                      .split(",")
                      .map((g) => g.trim())
                      .filter(Boolean)
                      .includes(genre);
                    return (
                      <button
                        key={genre}
                        type="button"
                        onClick={() => {
                          const current = form.genres
                            .split(",")
                            .map((g) => g.trim())
                            .filter(Boolean);
                          const updated = selected
                            ? current.filter((g) => g !== genre)
                            : [...current, genre];
                          setForm({ ...form, genres: updated.join(", ") });
                        }}
                        className={`rounded-full px-2.5 py-1 text-xs font-medium transition-all ${
                          selected
                            ? "bg-[#111] text-white"
                            : "bg-gray-100 text-[#555] hover:bg-gray-200"
                        }`}
                      >
                        {genre}
                      </button>
                    );
                  })}
                </div>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl py-2.5 text-sm font-medium text-white transition-colors disabled:opacity-50"
                style={{ backgroundColor: "#ff1a1a" }}
              >
                {saving ? (
                  <RiLoader4Line className="h-4 w-4 animate-spin mx-auto" />
                ) : (
                  "Add to Watchlist"
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </ModuleLayout>
  );
}
