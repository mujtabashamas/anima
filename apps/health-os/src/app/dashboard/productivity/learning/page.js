"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import ModuleLayout from "@/components/ModuleLayout";
import { productivitySubpages } from "@/config/subpages";
import {
  RiBookOpenLine, RiAddLine, RiCloseLine, RiExternalLinkLine,
} from "react-icons/ri";

const STATUS_CONFIG = {
  not_started: { label: "Not Started", bg: "bg-gray-100", text: "text-[#999]" },
  ongoing: { label: "Ongoing", bg: "bg-amber-50", text: "text-amber-600" },
  completed: { label: "Completed", bg: "bg-green-50", text: "text-green-600" },
};

export default function LearningPage() {
  const { user, fetchUser } = useAuthStore();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [addForm, setAddForm] = useState({ name: "", platform: "", status: "not_started", totalModules: "", completedModules: "0", link: "", price: "", description: "" });

  useEffect(() => { if (!user) fetchUser(); }, [user, fetchUser]);

  const fetchCourses = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const res = await axios.get(`/api/courses?userId=${user.id}`);
      setCourses(res.data.data || []);
    } catch (e) { console.error(e); }
    setLoading(false);
  }, [user?.id]);

  useEffect(() => { fetchCourses(); }, [fetchCourses]);

  const handleAdd = async () => {
    if (!addForm.name) return;
    setSaving(true);
    try {
      await axios.post("/api/courses", {
        userId: user.id,
        name: addForm.name,
        platform: addForm.platform || null,
        status: addForm.status,
        totalModules: parseInt(addForm.totalModules) || 0,
        completedModules: parseInt(addForm.completedModules) || 0,
        link: addForm.link || null,
        price: addForm.price ? parseFloat(addForm.price) : null,
        description: addForm.description || null,
      });
      setShowAdd(false);
      setAddForm({ name: "", platform: "", status: "not_started", totalModules: "", completedModules: "0", link: "", price: "", description: "" });
      fetchCourses();
    } catch (e) { console.error(e); }
    setSaving(false);
  };

  const getProgress = (course) => {
    if (!course.totalModules || course.totalModules === 0) return 0;
    return Math.round((course.completedModules / course.totalModules) * 100);
  };

  const fmtPrice = (amount) => {
    if (!amount || parseFloat(amount) === 0) return "Free";
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(amount);
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-[#ff1a1a] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <ModuleLayout
      title="Learning & Growth"
      callout="Track courses, books, and learning progress. Update completed modules to see your advancement."
      subpages={productivitySubpages}
      actions={
        <button onClick={() => setShowAdd(true)} className="inline-flex items-center gap-2 text-sm font-semibold text-white px-5 py-2.5 rounded-xl" style={{ backgroundColor: "#ff1a1a" }}>
          <RiAddLine className="text-lg" /> Add Course
        </button>
      }
    >
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total Courses", value: courses.length, bg: "bg-blue-50", color: "text-blue-600" },
          { label: "Ongoing", value: courses.filter(c => c.status === "ongoing").length, bg: "bg-amber-50", color: "text-amber-600" },
          { label: "Completed", value: courses.filter(c => c.status === "completed").length, bg: "bg-green-50", color: "text-green-600" },
          { label: "Not Started", value: courses.filter(c => c.status === "not_started").length, bg: "bg-gray-100", color: "text-[#777]" },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-[#eee] rounded-2xl p-4 hover:shadow-md transition-all">
            <p className="text-xs font-medium text-[#999] uppercase tracking-wider">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Course Cards */}
      {courses.length === 0 ? (
        <div className="bg-white border border-[#eee] rounded-2xl p-6">
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-50">
              <RiBookOpenLine className="h-7 w-7 text-amber-500" />
            </div>
            <p className="mt-4 text-sm font-medium text-[#111]">No courses yet</p>
            <p className="mt-1 max-w-sm text-xs text-[#999]">Track online courses, books, and learning resources.</p>
            <button onClick={() => setShowAdd(true)} className="mt-4 text-sm font-semibold text-[#ff1a1a]">+ Add Course</button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map((course) => {
            const sc = STATUS_CONFIG[course.status] || STATUS_CONFIG.not_started;
            const progress = getProgress(course);
            return (
              <div key={course.id} className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0 mr-2">
                    <h3 className="text-sm font-bold text-[#111] truncate">{course.name}</h3>
                    {course.platform && (
                      <p className="text-xs text-[#999] mt-0.5">{course.platform}</p>
                    )}
                  </div>
                  <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-lg flex-shrink-0 ${sc.bg} ${sc.text}`}>
                    {sc.label}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="mb-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-[#999]">{course.completedModules || 0}/{course.totalModules || 0} modules</span>
                    <span className="text-xs font-semibold text-[#111]">{progress}%</span>
                  </div>
                  <div className="w-full h-2 bg-[#f5f5f5] rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${progress}%`, backgroundColor: progress === 100 ? "#22c55e" : "#ff1a1a" }} />
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-semibold ${parseFloat(course.price) > 0 ? "text-[#111]" : "text-green-600"}`}>
                    {fmtPrice(course.price)}
                  </span>
                  {course.link && (
                    <a href={course.link} target="_blank" rel="noopener noreferrer" className="text-xs text-[#ff1a1a] flex items-center gap-1 hover:underline">
                      <RiExternalLinkLine className="text-sm" /> Open
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick Add Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setShowAdd(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#111]">Add Course</h2>
              <button onClick={() => setShowAdd(false)} className="p-1 rounded-lg hover:bg-[#f5f5f5]"><RiCloseLine className="text-xl text-[#999]" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Course Name *</label>
                <input type="text" value={addForm.name} onChange={e => setAddForm({ ...addForm, name: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a]" placeholder="e.g. React Masterclass" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Platform</label>
                  <input type="text" value={addForm.platform} onChange={e => setAddForm({ ...addForm, platform: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a]" placeholder="Udemy, Coursera..." />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Status</label>
                  <select value={addForm.status} onChange={e => setAddForm({ ...addForm, status: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a] bg-white">
                    <option value="not_started">Not Started</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Total Modules</label>
                  <input type="number" value={addForm.totalModules} onChange={e => setAddForm({ ...addForm, totalModules: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a]" placeholder="0" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Price</label>
                  <input type="number" step="0.01" value={addForm.price} onChange={e => setAddForm({ ...addForm, price: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a]" placeholder="0.00" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Course Link</label>
                <input type="url" value={addForm.link} onChange={e => setAddForm({ ...addForm, link: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a]" placeholder="https://..." />
              </div>
            </div>
            <div className="flex items-center gap-3 mt-6">
              <button onClick={handleAdd} disabled={saving || !addForm.name} className="flex-1 text-sm font-semibold text-white py-2.5 rounded-xl disabled:opacity-50" style={{ backgroundColor: "#ff1a1a" }}>
                {saving ? "Saving..." : "Add Course"}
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
