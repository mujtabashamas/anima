"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import ModuleLayout from "@/components/ModuleLayout";
import { lifestyleSubpages } from "@/config/subpages";
import {
  RiTShirtLine,
  RiAddLine,
  RiCloseLine,
  RiLoader4Line,
  RiHeartFill,
  RiHeartLine,
} from "react-icons/ri";

const CLOTHING_CATEGORIES = [
  "All",
  "Top",
  "Bottom",
  "Outwear",
  "One Piece",
  "Shoes",
  "Bag",
  "Accessory",
  "Jewelry",
  "Sport",
  "Swim",
  "Other",
];

const CATEGORY_MAP = {
  Top: "top",
  Bottom: "bottom",
  Outwear: "outwear",
  "One Piece": "one_piece",
  Shoes: "shoes",
  Bag: "bag",
  Accessory: "accessory",
  Jewelry: "jewelry",
  Sport: "sport",
  Swim: "swim",
  Other: "other",
};

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function StylePage() {
  const { user, fetchUser } = useAuthStore();
  useEffect(() => {
    if (!user) fetchUser();
  }, [user, fetchUser]);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("All");
  const [view, setView] = useState("wardrobe");
  const [form, setForm] = useState({
    name: "",
    brand: "",
    color: "",
    size: "",
    price: "",
    dayOfWeek: "",
  });

  const loadItems = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const { data } = await axios.get(`/api/clothing?userId=${user.id}`);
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
      await axios.post("/api/clothing", {
        userId: user.id,
        name: form.name.trim(),
        brand: form.brand.trim() || null,
        color: form.color.trim() || null,
        size: form.size.trim() || null,
        price: form.price ? parseFloat(form.price) : null,
        dayOfWeek: form.dayOfWeek || null,
        isFavorite: false,
      });
      setForm({ name: "", brand: "", color: "", size: "", price: "", dayOfWeek: "" });
      setShowModal(false);
      loadItems();
    } catch {
      // error handled silently
    } finally {
      setSaving(false);
    }
  };

  const toggleFavorite = (item) => {
    setItems((prev) =>
      prev.map((i) =>
        i.id === item.id ? { ...i, isFavorite: !i.isFavorite } : i
      )
    );
  };

  const filtered = filter === "All"
    ? items
    : items.filter((i) => {
        const catKey = CATEGORY_MAP[filter];
        return (i.categoryName || i.category || "").toLowerCase() === catKey ||
          i.name?.toLowerCase().includes(filter.toLowerCase());
      });

  const outfitsByDay = DAYS.reduce((acc, day) => {
    acc[day] = items.filter(
      (i) => i.dayOfWeek && i.dayOfWeek.toLowerCase() === day.toLowerCase()
    );
    return acc;
  }, {});

  const COLOR_DOT = {
    black: "bg-black",
    white: "bg-white border border-[#ccc]",
    red: "bg-red-500",
    blue: "bg-blue-500",
    green: "bg-green-500",
    yellow: "bg-yellow-400",
    pink: "bg-pink-400",
    purple: "bg-purple-500",
    orange: "bg-orange-500",
    gray: "bg-gray-400",
    grey: "bg-gray-400",
    brown: "bg-amber-700",
    navy: "bg-indigo-900",
    beige: "bg-amber-100",
  };

  return (
    <ModuleLayout
      title="Style & Outfits"
      callout="Manage your wardrobe and plan weekly outfits. Assign clothing items to days of the week."
      subpages={lifestyleSubpages}
      actions={
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white transition-colors"
          style={{ backgroundColor: "#ff1a1a" }}
        >
          <RiAddLine className="h-4 w-4" />
          Add Item
        </button>
      }
    >
      {/* View Toggle */}
      <div className="flex gap-1 bg-[#f5f5f5] rounded-xl p-1">
        {["wardrobe", "outfits"].map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`flex-1 rounded-lg py-2 text-sm font-medium transition-all capitalize ${
              view === v
                ? "bg-white text-[#111] shadow-sm"
                : "text-[#555] hover:text-[#111]"
            }`}
          >
            {v === "wardrobe" ? "Wardrobe" : "This Week"}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <RiLoader4Line className="h-6 w-6 animate-spin text-[#999]" />
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-50">
              <RiTShirtLine className="h-6 w-6 text-violet-500" />
            </div>
            <p className="mt-3 text-sm font-medium text-[#111]">
              No wardrobe items yet
            </p>
            <p className="mt-1 text-xs text-[#999]">
              Add clothing items to your wardrobe and plan your weekly outfits.
            </p>
          </div>
        </div>
      ) : view === "wardrobe" ? (
        <>
          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            {CLOTHING_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                  filter === cat
                    ? "bg-[#111] text-white"
                    : "bg-white border border-[#eee] text-[#555] hover:border-[#ccc]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-[#111] truncate">{item.name}</h3>
                    {item.brand && (
                      <p className="text-xs text-[#999] mt-0.5">{item.brand}</p>
                    )}
                  </div>
                  <button onClick={() => toggleFavorite(item)} className="ml-2 flex-shrink-0">
                    {item.isFavorite ? (
                      <RiHeartFill className="h-4.5 w-4.5 text-red-500" />
                    ) : (
                      <RiHeartLine className="h-4.5 w-4.5 text-[#ccc]" />
                    )}
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {item.color && (
                    <span className="flex items-center gap-1.5 text-xs text-[#555]">
                      <span
                        className={`h-3 w-3 rounded-full ${
                          COLOR_DOT[item.color?.toLowerCase()] || "bg-gray-300"
                        }`}
                      />
                      {item.color}
                    </span>
                  )}
                  {item.size && (
                    <span className="inline-flex items-center rounded-full bg-violet-50 px-2 py-0.5 text-xs font-medium text-violet-600">
                      {item.size}
                    </span>
                  )}
                </div>
                {item.price && (
                  <p className="mt-2 text-sm font-semibold text-[#111]">
                    ${parseFloat(item.price).toFixed(2)}
                  </p>
                )}
                {item.dayOfWeek && (
                  <p className="mt-2 text-xs text-[#999]">
                    Outfit: {item.dayOfWeek}
                  </p>
                )}
              </div>
            ))}
          </div>
        </>
      ) : (
        /* This Week Outfits View */
        <div className="space-y-3">
          {DAYS.map((day) => {
            const dayItems = outfitsByDay[day] || [];
            return (
              <div
                key={day}
                className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all"
              >
                <h3 className="text-sm font-semibold text-[#111] mb-2">{day}</h3>
                {dayItems.length === 0 ? (
                  <p className="text-xs text-[#999]">No outfit planned</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {dayItems.map((item) => (
                      <span
                        key={item.id}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-medium text-violet-700"
                      >
                        {item.color && (
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${
                              COLOR_DOT[item.color?.toLowerCase()] || "bg-gray-300"
                            }`}
                          />
                        )}
                        {item.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Quick Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-[#111]">Add Wardrobe Item</h2>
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
                  placeholder="e.g. Black T-Shirt"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#555] mb-1">Brand</label>
                  <input
                    type="text"
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    className="w-full rounded-lg border border-[#eee] px-3 py-2 text-sm text-[#111] focus:outline-none focus:border-[#999]"
                    placeholder="e.g. Nike"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#555] mb-1">Color</label>
                  <input
                    type="text"
                    value={form.color}
                    onChange={(e) => setForm({ ...form, color: e.target.value })}
                    className="w-full rounded-lg border border-[#eee] px-3 py-2 text-sm text-[#111] focus:outline-none focus:border-[#999]"
                    placeholder="e.g. Black"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#555] mb-1">Size</label>
                  <input
                    type="text"
                    value={form.size}
                    onChange={(e) => setForm({ ...form, size: e.target.value })}
                    className="w-full rounded-lg border border-[#eee] px-3 py-2 text-sm text-[#111] focus:outline-none focus:border-[#999]"
                    placeholder="e.g. M, 42, 10"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#555] mb-1">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full rounded-lg border border-[#eee] px-3 py-2 text-sm text-[#111] focus:outline-none focus:border-[#999]"
                    placeholder="0.00"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#555] mb-1">Day of Week (for outfit)</label>
                <select
                  value={form.dayOfWeek}
                  onChange={(e) => setForm({ ...form, dayOfWeek: e.target.value })}
                  className="w-full rounded-lg border border-[#eee] px-3 py-2 text-sm text-[#111] focus:outline-none focus:border-[#999]"
                >
                  <option value="">None</option>
                  {DAYS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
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
                  "Add Item"
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </ModuleLayout>
  );
}
