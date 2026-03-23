"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import ModuleLayout from "@/components/ModuleLayout";
import { productivitySubpages } from "@/config/subpages";
import {
  RiFlagLine, RiAddLine, RiCloseLine, RiTimeLine,
  RiTrophyLine, RiCheckboxCircleLine,
} from "react-icons/ri";

const STATUS_CONFIG = {
  in_progress: { label: "In Progress", bg: "bg-amber-50", text: "text-amber-600" },
  achieved: { label: "Achieved", bg: "bg-green-50", text: "text-green-600" },
  overdue: { label: "Overdue", bg: "bg-red-50", text: "text-red-500" },
  abandoned: { label: "Abandoned", bg: "bg-gray-100", text: "text-[#999]" },
};

export default function GoalsPage() {
  const { user, fetchUser } = useAuthStore();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [addForm, setAddForm] = useState({ title: "", status: "in_progress", deadline: "", notes: "" });

  useEffect(() => { if (!user) fetchUser(); }, [user, fetchUser]);

  const fetchGoals = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const res = await axios.get(`/api/goals?userId=${user.id}`);
      setGoals(res.data.data || []);
    } catch (e) { console.error(e); }
    setLoading(false);
  }, [user?.id]);

  useEffect(() => { fetchGoals(); }, [fetchGoals]);

  const handleAdd = async () => {
    if (!addForm.title) return;
    setSaving(true);
    try {
      await axios.post("/api/goals", {
        userId: user.id,
        title: addForm.title,
        status: addForm.status,
        deadline: addForm.deadline || null,
        notes: addForm.notes || null,
      });
      setShowAdd(false);
      setAddForm({ title: "", status: "in_progress", deadline: "", notes: "" });
      fetchGoals();
    } catch (e) { console.error(e); }
    setSaving(false);
  };

  const inProgress = goals.filter(g => g.status === "in_progress");
  const achieved = goals.filter(g => g.status === "achieved");
  const other = goals.filter(g => g.status !== "in_progress" && g.status !== "achieved");
  const today = new Date().toISOString().split("T")[0];

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-[#ff1a1a] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const renderGoalCard = (goal) => {
    const sc = STATUS_CONFIG[goal.status] || STATUS_CONFIG.in_progress;
    const isOverdue = goal.deadline && goal.deadline < today && goal.status === "in_progress";
    return (
      <div key={goal.id} className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-sm font-bold text-[#111] flex-1 mr-2">{goal.title}</h3>
          <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-lg flex-shrink-0 ${isOverdue ? "bg-red-50 text-red-500" : `${sc.bg} ${sc.text}`}`}>
            {isOverdue ? "Overdue" : sc.label}
          </span>
        </div>
        {goal.notes && (
          <p className="text-xs text-[#555] mb-3 line-clamp-2">{goal.notes}</p>
        )}
        <div className="flex items-center gap-3 text-xs text-[#999]">
          {goal.deadline && (
            <span className={`flex items-center gap-1 ${isOverdue ? "text-red-500 font-semibold" : ""}`}>
              <RiTimeLine className="text-[10px]" />
              {new Date(goal.deadline).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
            </span>
          )}
          {goal.status === "achieved" && (
            <span className="flex items-center gap-1 text-green-600">
              <RiTrophyLine className="text-[10px]" /> Achieved
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <ModuleLayout
      title="Goals"
      callout="Set goals across life areas and track your progress. Break goals into action plans for better execution."
      subpages={productivitySubpages}
      actions={
        <button onClick={() => setShowAdd(true)} className="inline-flex items-center gap-2 text-sm font-semibold text-white px-5 py-2.5 rounded-xl" style={{ backgroundColor: "#ff1a1a" }}>
          <RiAddLine className="text-lg" /> Add Goal
        </button>
      }
    >
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total", value: goals.length, bg: "bg-blue-50", color: "text-blue-600" },
          { label: "In Progress", value: inProgress.length, bg: "bg-amber-50", color: "text-amber-600" },
          { label: "Achieved", value: achieved.length, bg: "bg-green-50", color: "text-green-600" },
          { label: "Overdue", value: goals.filter(g => g.deadline && g.deadline < today && g.status === "in_progress").length, bg: "bg-red-50", color: "text-red-500" },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-[#eee] rounded-2xl p-4 hover:shadow-md transition-all">
            <p className="text-xs font-medium text-[#999] uppercase tracking-wider">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {goals.length === 0 ? (
        <div className="bg-white border border-[#eee] rounded-2xl p-6">
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
              <RiFlagLine className="h-7 w-7 text-emerald-500" />
            </div>
            <p className="mt-4 text-sm font-medium text-[#111]">No goals yet</p>
            <p className="mt-1 max-w-sm text-xs text-[#999]">Define goals across different life areas to stay on track.</p>
            <button onClick={() => setShowAdd(true)} className="mt-4 text-sm font-semibold text-[#ff1a1a]">+ Add Goal</button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* In Progress */}
          {inProgress.length > 0 && (
            <div>
              <h2 className="text-sm font-bold text-[#111] uppercase tracking-wider mb-3 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-amber-500" /> In Progress ({inProgress.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {inProgress.map(renderGoalCard)}
              </div>
            </div>
          )}

          {/* Achieved */}
          {achieved.length > 0 && (
            <div>
              <h2 className="text-sm font-bold text-[#111] uppercase tracking-wider mb-3 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500" /> Achieved ({achieved.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {achieved.map(renderGoalCard)}
              </div>
            </div>
          )}

          {/* Other (overdue, abandoned) */}
          {other.length > 0 && (
            <div>
              <h2 className="text-sm font-bold text-[#111] uppercase tracking-wider mb-3 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-gray-400" /> Other ({other.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {other.map(renderGoalCard)}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Quick Add Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setShowAdd(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#111]">Add Goal</h2>
              <button onClick={() => setShowAdd(false)} className="p-1 rounded-lg hover:bg-[#f5f5f5]"><RiCloseLine className="text-xl text-[#999]" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Goal Title *</label>
                <input type="text" value={addForm.title} onChange={e => setAddForm({ ...addForm, title: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a]" placeholder="e.g. Run a marathon" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Status</label>
                  <select value={addForm.status} onChange={e => setAddForm({ ...addForm, status: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a] bg-white">
                    <option value="in_progress">In Progress</option>
                    <option value="achieved">Achieved</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Deadline</label>
                  <input type="date" value={addForm.deadline} onChange={e => setAddForm({ ...addForm, deadline: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a]" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Notes</label>
                <textarea value={addForm.notes} onChange={e => setAddForm({ ...addForm, notes: e.target.value })} rows={3} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a] resize-none" placeholder="Why this goal matters, action steps..." />
              </div>
            </div>
            <div className="flex items-center gap-3 mt-6">
              <button onClick={handleAdd} disabled={saving || !addForm.title} className="flex-1 text-sm font-semibold text-white py-2.5 rounded-xl disabled:opacity-50" style={{ backgroundColor: "#ff1a1a" }}>
                {saving ? "Saving..." : "Add Goal"}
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
