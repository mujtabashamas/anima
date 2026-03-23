"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import ModuleLayout from "@/components/ModuleLayout";
import { productivitySubpages } from "@/config/subpages";
import {
  RiLightbulbLine, RiAddLine, RiCloseLine,
} from "react-icons/ri";

const CATEGORIES = [
  { value: "todo", label: "To-Do", bg: "bg-blue-50", text: "text-blue-600", border: "border-blue-200" },
  { value: "random_thoughts", label: "Random Thoughts", bg: "bg-purple-50", text: "text-purple-600", border: "border-purple-200" },
  { value: "new_ideas", label: "New Ideas", bg: "bg-amber-50", text: "text-amber-600", border: "border-amber-200" },
  { value: "research", label: "Research", bg: "bg-green-50", text: "text-green-600", border: "border-green-200" },
  { value: "to_call", label: "To Call", bg: "bg-red-50", text: "text-red-500", border: "border-red-200" },
  { value: "to_text", label: "To Text", bg: "bg-pink-50", text: "text-pink-600", border: "border-pink-200" },
  { value: "to_email", label: "To Email", bg: "bg-indigo-50", text: "text-indigo-600", border: "border-indigo-200" },
  { value: "to_buy", label: "To Buy", bg: "bg-emerald-50", text: "text-emerald-600", border: "border-emerald-200" },
  { value: "decisions", label: "Decisions", bg: "bg-orange-50", text: "text-orange-600", border: "border-orange-200" },
];

const getCategoryConfig = (value) => CATEGORIES.find(c => c.value === value) || CATEGORIES[0];

export default function BrainDumpPage() {
  const { user, fetchUser } = useAuthStore();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [filterCat, setFilterCat] = useState("all");
  const [addForm, setAddForm] = useState({ content: "", category: "random_thoughts" });

  useEffect(() => { if (!user) fetchUser(); }, [user, fetchUser]);

  const fetchEntries = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const res = await axios.get(`/api/brain-dump?userId=${user.id}`);
      setEntries(res.data.data || []);
    } catch (e) { console.error(e); }
    setLoading(false);
  }, [user?.id]);

  useEffect(() => { fetchEntries(); }, [fetchEntries]);

  const handleAdd = async () => {
    if (!addForm.content) return;
    setSaving(true);
    try {
      await axios.post("/api/brain-dump", {
        userId: user.id,
        content: addForm.content,
        category: addForm.category,
      });
      setShowAdd(false);
      setAddForm({ content: "", category: "random_thoughts" });
      fetchEntries();
    } catch (e) { console.error(e); }
    setSaving(false);
  };

  const filtered = filterCat === "all" ? entries : entries.filter(e => e.category === filterCat);

  // Group by category
  const grouped = {};
  filtered.forEach((entry) => {
    if (!grouped[entry.category]) grouped[entry.category] = [];
    grouped[entry.category].push(entry);
  });

  const categoriesWithEntries = CATEGORIES.filter(c => grouped[c.value] && grouped[c.value].length > 0);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-[#ff1a1a] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <ModuleLayout
      title="Brain Dump"
      callout="Capture thoughts, ideas, and random to-dos before they slip away. Organize by category later."
      subpages={productivitySubpages}
      actions={
        <button onClick={() => setShowAdd(true)} className="inline-flex items-center gap-2 text-sm font-semibold text-white px-5 py-2.5 rounded-xl" style={{ backgroundColor: "#ff1a1a" }}>
          <RiAddLine className="text-lg" /> Add Entry
        </button>
      }
    >
    <div className="space-y-6">
      {/* Category Filter */}
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setFilterCat("all")} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${filterCat === "all" ? "bg-[#111] text-white" : "bg-[#f5f5f5] text-[#777] hover:bg-[#eee]"}`}>
          All ({entries.length})
        </button>
        {CATEGORIES.map((cat) => {
          const count = entries.filter(e => e.category === cat.value).length;
          if (count === 0) return null;
          return (
            <button key={cat.value} onClick={() => setFilterCat(cat.value)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${filterCat === cat.value ? `${cat.bg} ${cat.text}` : "bg-[#f5f5f5] text-[#777] hover:bg-[#eee]"}`}>
              {cat.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Sticky Note Board */}
      {entries.length === 0 ? (
        <div className="bg-white border border-[#eee] rounded-2xl p-6">
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-50">
              <RiLightbulbLine className="h-7 w-7 text-rose-500" />
            </div>
            <p className="mt-4 text-sm font-medium text-[#111]">No entries yet</p>
            <p className="mt-1 max-w-sm text-xs text-[#999]">Dump everything on your mind -- to-dos, random thoughts, calls to make, new ideas, and more.</p>
            <button onClick={() => setShowAdd(true)} className="mt-4 text-sm font-semibold text-[#ff1a1a]">+ Brain Dump</button>
          </div>
        </div>
      ) : categoriesWithEntries.length === 0 ? (
        <div className="bg-white border border-[#eee] rounded-2xl p-6 text-center py-12">
          <p className="text-sm text-[#999]">No entries in this category</p>
        </div>
      ) : (
        <div className="space-y-6">
          {categoriesWithEntries.map((cat) => (
            <div key={cat.value}>
              <h2 className="text-sm font-bold text-[#111] uppercase tracking-wider mb-3 flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${cat.bg.replace("50", "500").replace("bg-", "bg-")}`} style={{ backgroundColor: cat.text.includes("blue") ? "#2563eb" : cat.text.includes("purple") ? "#9333ea" : cat.text.includes("amber") ? "#d97706" : cat.text.includes("green") ? "#16a34a" : cat.text.includes("red") ? "#ef4444" : cat.text.includes("pink") ? "#db2777" : cat.text.includes("indigo") ? "#4f46e5" : cat.text.includes("emerald") ? "#059669" : cat.text.includes("orange") ? "#ea580c" : "#999" }} />
                {cat.label} ({grouped[cat.value].length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {grouped[cat.value].map((entry) => (
                  <div key={entry.id} className={`${cat.bg} border ${cat.border} rounded-2xl p-4 hover:shadow-md transition-all`}>
                    <p className="text-sm text-[#111] whitespace-pre-wrap leading-relaxed">{entry.content}</p>
                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-black/5">
                      <span className={`text-[10px] font-bold uppercase ${cat.text}`}>{cat.label}</span>
                      <span className="text-[10px] text-[#999]">
                        {new Date(entry.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
        {CATEGORIES.slice(0, 5).map((cat) => {
          const count = entries.filter(e => e.category === cat.value).length;
          return (
            <div key={cat.value} className="bg-white border border-[#eee] rounded-2xl p-4 hover:shadow-md transition-all">
              <p className="text-[10px] font-medium text-[#999] uppercase tracking-wider">{cat.label}</p>
              <p className={`text-2xl font-bold mt-1 ${cat.text}`}>{count}</p>
            </div>
          );
        })}
      </div>

      {/* Quick Add Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setShowAdd(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#111]">Brain Dump</h2>
              <button onClick={() => setShowAdd(false)} className="p-1 rounded-lg hover:bg-[#f5f5f5]"><RiCloseLine className="text-xl text-[#999]" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Category *</label>
                <select value={addForm.category} onChange={e => setAddForm({ ...addForm, category: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a] bg-white">
                  {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Content *</label>
                <textarea value={addForm.content} onChange={e => setAddForm({ ...addForm, content: e.target.value })} rows={5} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a] resize-none" placeholder="What's on your mind?" />
              </div>
            </div>
            <div className="flex items-center gap-3 mt-6">
              <button onClick={handleAdd} disabled={saving || !addForm.content} className="flex-1 text-sm font-semibold text-white py-2.5 rounded-xl disabled:opacity-50" style={{ backgroundColor: "#ff1a1a" }}>
                {saving ? "Saving..." : "Add Entry"}
              </button>
              <button onClick={() => setShowAdd(false)} className="px-4 py-2.5 text-sm text-[#777] hover:text-[#111]">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
    </ModuleLayout>
  );
}
