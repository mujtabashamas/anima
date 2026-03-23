"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import ModuleLayout from "@/components/ModuleLayout";
import { productivitySubpages } from "@/config/subpages";
import {
  RiFolderLine, RiAddLine, RiCloseLine, RiTimeLine,
  RiCheckboxCircleLine,
} from "react-icons/ri";

const STATUS_CONFIG = {
  planning: { label: "Planning", bg: "bg-blue-50", text: "text-blue-600" },
  in_progress: { label: "In Progress", bg: "bg-amber-50", text: "text-amber-600" },
  completed: { label: "Completed", bg: "bg-green-50", text: "text-green-600" },
  on_hold: { label: "On Hold", bg: "bg-gray-100", text: "text-[#999]" },
};

export default function ProjectsPage() {
  const { user, fetchUser } = useAuthStore();
  const [projects, setProjects] = useState([]);
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [addForm, setAddForm] = useState({ name: "", status: "planning", startDate: "", dueDate: "", priority: "mid", notes: "" });

  useEffect(() => { if (!user) fetchUser(); }, [user, fetchUser]);

  const fetchAll = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const [projRes, todosRes] = await Promise.all([
        axios.get(`/api/projects?userId=${user.id}`),
        axios.get(`/api/todos?userId=${user.id}`),
      ]);
      setProjects(projRes.data.data || []);
      setTodos(todosRes.data.data || []);
    } catch (e) { console.error(e); }
    setLoading(false);
  }, [user?.id]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const getProjectTasks = (projectId) => todos.filter(t => t.projectId === projectId);
  const getProgress = (projectId) => {
    const tasks = getProjectTasks(projectId);
    if (tasks.length === 0) return 0;
    return Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100);
  };

  const handleAdd = async () => {
    if (!addForm.name) return;
    setSaving(true);
    try {
      await axios.post("/api/projects", {
        userId: user.id,
        name: addForm.name,
        status: addForm.status,
        startDate: addForm.startDate || null,
        dueDate: addForm.dueDate || null,
        priority: addForm.priority,
        notes: addForm.notes || null,
      });
      setShowAdd(false);
      setAddForm({ name: "", status: "planning", startDate: "", dueDate: "", priority: "mid", notes: "" });
      fetchAll();
    } catch (e) { console.error(e); }
    setSaving(false);
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-[#ff1a1a] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <ModuleLayout
      title="Projects"
      callout="Your central hub for managing projects. Progress updates automatically based on completed tasks linked from the To-Do List."
      subpages={productivitySubpages}
      actions={
        <button onClick={() => setShowAdd(true)} className="inline-flex items-center gap-2 text-sm font-semibold text-white px-5 py-2.5 rounded-xl" style={{ backgroundColor: "#ff1a1a" }}>
          <RiAddLine className="text-lg" /> Add Project
        </button>
      }
    >
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total", value: projects.length, bg: "bg-blue-50", color: "text-blue-600" },
          { label: "In Progress", value: projects.filter(p => p.status === "in_progress").length, bg: "bg-amber-50", color: "text-amber-600" },
          { label: "Planning", value: projects.filter(p => p.status === "planning").length, bg: "bg-purple-50", color: "text-purple-600" },
          { label: "Completed", value: projects.filter(p => p.status === "completed").length, bg: "bg-green-50", color: "text-green-600" },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-[#eee] rounded-2xl p-4 hover:shadow-md transition-all">
            <p className="text-xs font-medium text-[#999] uppercase tracking-wider">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Project Cards */}
      {projects.length === 0 ? (
        <div className="bg-white border border-[#eee] rounded-2xl p-6">
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-50">
              <RiFolderLine className="h-7 w-7 text-blue-500" />
            </div>
            <p className="mt-4 text-sm font-medium text-[#111]">No projects yet</p>
            <p className="mt-1 max-w-sm text-xs text-[#999]">Create your first project to organize tasks and track progress.</p>
            <button onClick={() => setShowAdd(true)} className="mt-4 text-sm font-semibold text-[#ff1a1a]">+ Create Project</button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => {
            const sc = STATUS_CONFIG[project.status] || STATUS_CONFIG.planning;
            const taskCount = getProjectTasks(project.id).length;
            const completedCount = getProjectTasks(project.id).filter(t => t.completed).length;
            const progress = getProgress(project.id);
            return (
              <div key={project.id} className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-[#111] truncate">{project.name}</h3>
                    {project.priority && (
                      <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded mt-1 inline-block ${project.priority === "high" ? "bg-red-50 text-red-500" : project.priority === "mid" ? "bg-amber-50 text-amber-600" : "bg-gray-100 text-[#999]"}`}>
                        {project.priority}
                      </span>
                    )}
                  </div>
                  <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-lg flex-shrink-0 ${sc.bg} ${sc.text}`}>
                    {sc.label}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="mb-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-[#999]">{completedCount}/{taskCount} tasks</span>
                    <span className="text-xs font-semibold text-[#111]">{progress}%</span>
                  </div>
                  <div className="w-full h-2 bg-[#f5f5f5] rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${progress}%`, backgroundColor: "#ff1a1a" }} />
                  </div>
                </div>

                {/* Dates */}
                <div className="flex items-center gap-3 text-xs text-[#999]">
                  {project.startDate && (
                    <span className="flex items-center gap-1">
                      <RiTimeLine className="text-[10px]" />
                      {new Date(project.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </span>
                  )}
                  {project.dueDate && (
                    <span className={`flex items-center gap-1 ${new Date(project.dueDate) < new Date() && project.status !== "completed" ? "text-red-500 font-semibold" : ""}`}>
                      Due {new Date(project.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </span>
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
              <h2 className="text-lg font-bold text-[#111]">Add Project</h2>
              <button onClick={() => setShowAdd(false)} className="p-1 rounded-lg hover:bg-[#f5f5f5]"><RiCloseLine className="text-xl text-[#999]" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Project Name *</label>
                <input type="text" value={addForm.name} onChange={e => setAddForm({ ...addForm, name: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a]" placeholder="e.g. Website Redesign" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Status</label>
                  <select value={addForm.status} onChange={e => setAddForm({ ...addForm, status: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a] bg-white">
                    <option value="planning">Planning</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="on_hold">On Hold</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Priority</label>
                  <select value={addForm.priority} onChange={e => setAddForm({ ...addForm, priority: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a] bg-white">
                    <option value="high">High</option>
                    <option value="mid">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Start Date</label>
                  <input type="date" value={addForm.startDate} onChange={e => setAddForm({ ...addForm, startDate: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a]" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Due Date</label>
                  <input type="date" value={addForm.dueDate} onChange={e => setAddForm({ ...addForm, dueDate: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a]" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Notes</label>
                <textarea value={addForm.notes} onChange={e => setAddForm({ ...addForm, notes: e.target.value })} rows={2} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a] resize-none" placeholder="Project description..." />
              </div>
            </div>
            <div className="flex items-center gap-3 mt-6">
              <button onClick={handleAdd} disabled={saving || !addForm.name} className="flex-1 text-sm font-semibold text-white py-2.5 rounded-xl disabled:opacity-50" style={{ backgroundColor: "#ff1a1a" }}>
                {saving ? "Saving..." : "Add Project"}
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
