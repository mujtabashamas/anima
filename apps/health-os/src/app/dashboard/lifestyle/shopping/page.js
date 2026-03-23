"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import ModuleLayout from "@/components/ModuleLayout";
import { lifestyleSubpages } from "@/config/subpages";
import {
  RiShoppingCartLine,
  RiAddLine,
  RiCloseLine,
  RiLoader4Line,
  RiCheckboxCircleFill,
  RiCheckboxBlankCircleLine,
  RiShoppingBag3Line,
} from "react-icons/ri";

const PANTRY_CATEGORIES = [
  { value: "fruit_veg", label: "Fruits & Vegetables" },
  { value: "grains_legumes", label: "Grains & Legumes" },
  { value: "fish_meat", label: "Fish & Meat" },
  { value: "eggs_dairy", label: "Eggs & Dairy" },
  { value: "nuts_seeds_oil", label: "Nuts, Seeds & Oil" },
  { value: "seasonings_condiments", label: "Seasonings & Condiments" },
  { value: "herbs_spices", label: "Herbs & Spices" },
  { value: "snacks", label: "Snacks" },
  { value: "beverages", label: "Beverages" },
  { value: "baking", label: "Baking" },
  { value: "non_dairy", label: "Non-Dairy" },
  { value: "other", label: "Other" },
];

const SUPPLIES_CATEGORIES = [
  { value: "bathroom", label: "Bathroom" },
  { value: "kitchen", label: "Kitchen" },
  { value: "cleaning", label: "Cleaning" },
  { value: "first_aid", label: "First Aid" },
  { value: "home_maintenance", label: "Home Maintenance" },
  { value: "office", label: "Office" },
  { value: "laundry", label: "Laundry" },
];

export default function ShoppingPage() {
  const { user, fetchUser } = useAuthStore();
  useEffect(() => {
    if (!user) fetchUser();
  }, [user, fetchUser]);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("pantry");
  const [form, setForm] = useState({
    name: "",
    category: "fruit_veg",
    listType: "pantry",
  });

  const loadItems = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const { data } = await axios.get(`/api/shopping?userId=${user.id}`);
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
      await axios.post("/api/shopping", {
        userId: user.id,
        name: form.name.trim(),
        category: form.category,
        listType: form.listType,
        inStock: true,
      });
      setForm({ name: "", category: form.listType === "pantry" ? "fruit_veg" : "bathroom", listType: form.listType });
      setShowModal(false);
      loadItems();
    } catch {
      // error handled silently
    } finally {
      setSaving(false);
    }
  };

  const toggleStock = (item) => {
    // Optimistic update
    setItems((prev) =>
      prev.map((i) =>
        i.id === item.id ? { ...i, inStock: !i.inStock } : i
      )
    );
  };

  const tabItems = items.filter((i) => i.listType === activeTab);
  const categories = activeTab === "pantry" ? PANTRY_CATEGORIES : SUPPLIES_CATEGORIES;

  const grouped = categories.reduce((acc, cat) => {
    const catItems = tabItems.filter((i) => i.category === cat.value);
    if (catItems.length > 0) {
      acc.push({ ...cat, items: catItems });
    }
    return acc;
  }, []);

  const outOfStockItems = items.filter((i) => !i.inStock);

  const openModalForTab = () => {
    setForm({
      name: "",
      category: activeTab === "pantry" ? "fruit_veg" : "bathroom",
      listType: activeTab,
    });
    setShowModal(true);
  };

  return (
    <ModuleLayout
      title="Shopping List"
      callout="Track pantry and home supplies stock. Items marked as out-of-stock automatically appear on your shopping list."
      subpages={lifestyleSubpages}
      actions={
        <button
          onClick={openModalForTab}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white transition-colors"
          style={{ backgroundColor: "#ff1a1a" }}
        >
          <RiAddLine className="h-4 w-4" />
          Add Item
        </button>
      }
    >
      {/* Tabs */}
      <div className="flex gap-1 bg-[#f5f5f5] rounded-xl p-1">
        {["pantry", "supplies"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 rounded-lg py-2 text-sm font-medium transition-all ${
              activeTab === tab
                ? "bg-white text-[#111] shadow-sm"
                : "text-[#555] hover:text-[#111]"
            }`}
          >
            {tab === "pantry" ? "Pantry" : "Supplies"}
            <span className="ml-1.5 text-xs text-[#999]">
              ({items.filter((i) => i.listType === tab).length})
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <RiLoader4Line className="h-6 w-6 animate-spin text-[#999]" />
        </div>
      ) : tabItems.length === 0 ? (
        <div className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-50">
              <RiShoppingCartLine className="h-6 w-6 text-amber-500" />
            </div>
            <p className="mt-3 text-sm font-medium text-[#111]">
              No {activeTab} items yet
            </p>
            <p className="mt-1 text-xs text-[#999]">
              Add items to track what you have in stock.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {grouped.map((group) => (
            <div
              key={group.value}
              className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all"
            >
              <h3 className="text-sm font-semibold text-[#111] mb-3">
                {group.label}
                <span className="ml-2 text-xs text-[#999]">
                  ({group.items.length})
                </span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => toggleStock(item)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors text-left w-full"
                  >
                    {item.inStock ? (
                      <RiCheckboxCircleFill className="h-4.5 w-4.5 text-emerald-500 flex-shrink-0" />
                    ) : (
                      <RiCheckboxBlankCircleLine className="h-4.5 w-4.5 text-red-400 flex-shrink-0" />
                    )}
                    <span
                      className={`text-sm ${
                        item.inStock ? "text-[#111]" : "text-red-500 font-medium"
                      }`}
                    >
                      {item.name}
                    </span>
                    {!item.inStock && (
                      <span className="ml-auto text-xs bg-red-50 text-red-500 px-1.5 py-0.5 rounded">
                        needed
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Shopping List (auto-generated from out-of-stock) */}
      {outOfStockItems.length > 0 && (
        <div className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2 mb-4">
            <RiShoppingBag3Line className="h-5 w-5 text-amber-500" />
            <h2 className="text-base font-bold text-[#111]">
              Shopping List
            </h2>
            <span className="text-xs text-[#999]">
              ({outOfStockItems.length} items needed)
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {outOfStockItems.map((item) => {
              const allCats = [...PANTRY_CATEGORIES, ...SUPPLIES_CATEGORIES];
              const catLabel =
                allCats.find((c) => c.value === item.category)?.label || item.category;
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between px-3 py-2 rounded-lg bg-red-50/50"
                >
                  <span className="text-sm text-[#111]">{item.name}</span>
                  <span className="text-xs text-[#999]">{catLabel}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-[#111]">Add Item</h2>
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
                  placeholder="e.g. Olive Oil"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#555] mb-1">List Type</label>
                <select
                  value={form.listType}
                  onChange={(e) => {
                    const lt = e.target.value;
                    setForm({
                      ...form,
                      listType: lt,
                      category: lt === "pantry" ? "fruit_veg" : "bathroom",
                    });
                  }}
                  className="w-full rounded-lg border border-[#eee] px-3 py-2 text-sm text-[#111] focus:outline-none focus:border-[#999]"
                >
                  <option value="pantry">Pantry</option>
                  <option value="supplies">Supplies</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#555] mb-1">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-lg border border-[#eee] px-3 py-2 text-sm text-[#111] focus:outline-none focus:border-[#999]"
                >
                  {(form.listType === "pantry"
                    ? PANTRY_CATEGORIES
                    : SUPPLIES_CATEGORIES
                  ).map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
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
