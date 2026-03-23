"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import ModuleLayout from "@/components/ModuleLayout";
import { lifestyleSubpages } from "@/config/subpages";
import {
  RiSparklingLine,
  RiAddLine,
  RiCloseLine,
  RiLoader4Line,
  RiStarFill,
  RiStarLine,
  RiSunLine,
  RiMoonLine,
} from "react-icons/ri";

const CATEGORIES = ["All", "Skincare", "Makeup", "Fragrance", "Haircare", "Nail Care", "Bath & Body"];
const FREQUENCIES = ["daily", "weekly", "as_needed"];
const ROUTINE_TIMES = ["am", "pm", "both"];

export default function BeautyPage() {
  const { user, fetchUser } = useAuthStore();
  useEffect(() => {
    if (!user) fetchUser();
  }, [user, fetchUser]);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("All");
  const [form, setForm] = useState({
    name: "",
    brand: "",
    frequency: "daily",
    routineTime: "am",
    price: "",
    rating: 3,
  });

  const loadProducts = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const { data } = await axios.get(`/api/beauty?userId=${user.id}`);
      setProducts(data.data || []);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      await axios.post("/api/beauty", {
        userId: user.id,
        name: form.name.trim(),
        brand: form.brand.trim() || null,
        frequency: form.frequency,
        routineTime: form.routineTime,
        price: form.price ? parseFloat(form.price) : null,
        rating: form.rating,
      });
      setForm({ name: "", brand: "", frequency: "daily", routineTime: "am", price: "", rating: 3 });
      setShowModal(false);
      loadProducts();
    } catch {
      // error handled silently
    } finally {
      setSaving(false);
    }
  };

  const filtered = filter === "All"
    ? products
    : products.filter((p) => {
        const cat = (p.categoryName || p.category || "").toLowerCase();
        return cat.includes(filter.toLowerCase());
      });

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) =>
      i < (rating || 0) ? (
        <RiStarFill key={i} className="h-3.5 w-3.5 text-amber-400" />
      ) : (
        <RiStarLine key={i} className="h-3.5 w-3.5 text-[#ccc]" />
      )
    );
  };

  const routineIcon = (time) => {
    if (time === "am") return <RiSunLine className="h-3.5 w-3.5 text-amber-500" />;
    if (time === "pm") return <RiMoonLine className="h-3.5 w-3.5 text-indigo-500" />;
    return (
      <span className="flex gap-0.5">
        <RiSunLine className="h-3.5 w-3.5 text-amber-500" />
        <RiMoonLine className="h-3.5 w-3.5 text-indigo-500" />
      </span>
    );
  };

  return (
    <ModuleLayout
      title="Beauty Routine"
      callout="Track your skincare, makeup, and beauty products. Add expiry dates and organize by routine time (AM/PM)."
      subpages={lifestyleSubpages}
      actions={
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white transition-colors"
          style={{ backgroundColor: "#ff1a1a" }}
        >
          <RiAddLine className="h-4 w-4" />
          Add Product
        </button>
      }
    >
      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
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

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <RiLoader4Line className="h-6 w-6 animate-spin text-[#999]" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-pink-50">
              <RiSparklingLine className="h-6 w-6 text-pink-500" />
            </div>
            <p className="mt-3 text-sm font-medium text-[#111]">
              No beauty products yet
            </p>
            <p className="mt-1 text-xs text-[#999]">
              Add your skincare, makeup, and beauty products to track your routine.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <div
              key={p.id}
              className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-[#111]">{p.name}</h3>
                  {p.brand && (
                    <p className="text-xs text-[#999] mt-0.5">{p.brand}</p>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {routineIcon(p.routineTime)}
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1">
                {renderStars(p.rating)}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {p.frequency && (
                  <span className="inline-flex items-center rounded-full bg-pink-50 px-2 py-0.5 text-xs font-medium text-pink-600">
                    {p.frequency.replace("_", " ")}
                  </span>
                )}
                {p.routineTime && (
                  <span className="inline-flex items-center rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-600">
                    {p.routineTime.toUpperCase()}
                  </span>
                )}
              </div>
              {p.price && (
                <p className="mt-3 text-sm font-semibold text-[#111]">
                  ${parseFloat(p.price).toFixed(2)}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Quick Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-[#111]">Add Beauty Product</h2>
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
                  placeholder="e.g. CeraVe Moisturizer"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#555] mb-1">Brand</label>
                <input
                  type="text"
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  className="w-full rounded-lg border border-[#eee] px-3 py-2 text-sm text-[#111] focus:outline-none focus:border-[#999]"
                  placeholder="e.g. CeraVe"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#555] mb-1">Frequency</label>
                  <select
                    value={form.frequency}
                    onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                    className="w-full rounded-lg border border-[#eee] px-3 py-2 text-sm text-[#111] focus:outline-none focus:border-[#999]"
                  >
                    {FREQUENCIES.map((f) => (
                      <option key={f} value={f}>
                        {f.replace("_", " ")}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#555] mb-1">Routine Time</label>
                  <select
                    value={form.routineTime}
                    onChange={(e) => setForm({ ...form, routineTime: e.target.value })}
                    className="w-full rounded-lg border border-[#eee] px-3 py-2 text-sm text-[#111] focus:outline-none focus:border-[#999]"
                  >
                    {ROUTINE_TIMES.map((t) => (
                      <option key={t} value={t}>
                        {t.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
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
                <div>
                  <label className="block text-xs font-medium text-[#555] mb-1">Rating (1-5)</label>
                  <div className="flex items-center gap-1 pt-1.5">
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
                  </div>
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
                  "Add Product"
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </ModuleLayout>
  );
}
