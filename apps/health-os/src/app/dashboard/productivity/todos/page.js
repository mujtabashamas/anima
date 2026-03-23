"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import {
  RiCheckboxLine, RiAddLine, RiCloseLine, RiTimeLine,
  RiCheckboxCircleLine,
} from "react-icons/ri";

const FILTERS = ["All", "Today", "This Week", "Completed", "Overdue"];

export default function TodosPage() {
  const { user, fetchUser } = useAuthStore();
  const [todos, setTodos] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [addForm, setAddForm] = useState({ name: "", dueBy: "", priority: "mid", projectId: "", notes: "" });

  useEffect(() => { if (!user) fetchUser(); }, [user, fetchUser]);

  const fetchAll = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const [todosRes, projRes] = await Promise.all([
        axios.get(`/api/todos?userId=${user.id}`),
        axios.get(`/api/projects?userId=${user.id}`),
      ]);
      setTodos(todosRes.data.data || []);
      setProjects(projRes.data.data || []);
    } catch (e) { console.error(e); }
    setLoading(false);
  }, [user?.id]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const today = new Date().toISOString().split("T")[0];
  const endOfWeek = (() => {
    const d = new Date();
    const day = d.getDay();
    const diff = day === 0 ? 0 : 7 - day;
    d.setDate(d.getDate() + diff);
    return d.toISOString().split("T")[0];
  })();

  const filtered = todos.filter((t) => {
    if (filter === "Today") return !t.completed && t.dueBy === today;
    if (filter === "This Week") return !t.completed && t.dueBy && t.dueBy >= today && t.dueBy <= endOfWeek;
    if (filter === "Completed") return t.completed;
    if (filter === "Overdue") return !t.completed && t.dueBy && t.dueBy < today;
    return true;
  });

  const getProjectName = (projectId) => {
    const p = projects.find(pr => pr.id === projectId);
    return p ? p.name : null;
  };

  const toggleComplete = async (task) => {
    try {
      await axios.post("/api/todos", {
        ...task,
        completed: !task.completed,
      });
      fetchAll();
    } catch (e) { console.error(e); }
  };

  const handleAdd = async () => {
    if (!addForm.name) return;
    setSaving(true);
    try {
      await axios.post("/api/todos", {
        userId: user.id,
        name: addForm.name,
        dueBy: addForm.dueBy || null,
        priority: addForm.priority,
        projectId: addForm.projectId || null,
        notes: addForm.notes || null,
        completed: false,
      });
      setShowAdd(false);
      setAddForm({ name: "", dueBy: "", priority: "mid", projectId: "", notes: "" });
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#111]">To-Do List</h1>
          <p className="text-[#555] mt-1">Track tasks, deadlines, and priorities</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="inline-flex items-center gap-2 text-sm font-semibold text-white px-5 py-2.5 rounded-xl" style={{ backgroundColor: "#ff1a1a" }}>
          <RiAddLine className="text-lg" /> Add Task
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-[#f5f5f5] w-fit">
        {FILTERS.map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${filter === f ? "bg-white shadow-sm text-[#111]" : "text-[#777]"}`}>
            {f}
            {f === "Overdue" && todos.filter(t => !t.completed && t.dueBy && t.dueBy < today).length > 0 && (
              <span className="ml-1.5 text-[10px] bg-red-500 text-white px-1.5 py-0.5 rounded-full">
                {todos.filter(t => !t.completed && t.dueBy && t.dueBy < today).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Task List */}
      <div className="bg-white border border-[#eee] rounded-2xl p-6">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-50">
              <RiCheckboxLine className="h-7 w-7 text-blue-500" />
            </div>
            <p className="mt-4 text-sm font-medium text-[#111]">
              {filter === "All" ? "No tasks yet" : `No ${filter.toLowerCase()} tasks`}
            </p>
            <p className="mt-1 text-xs text-[#999]">
              {filter === "All" ? "Add your first task to get started." : "Nothing matches this filter."}
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {filtered.map((task) => {
              const isOverdue = !task.completed && task.dueBy && task.dueBy < today;
              const projectName = getProjectName(task.projectId);
              return (
                <div key={task.id} className="flex items-center gap-3 py-3 px-4 rounded-xl hover:bg-[#fafafa] transition group">
                  {/* Checkbox */}
                  <button onClick={() => toggleComplete(task)} className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-colors ${task.completed ? "bg-green-500 border-green-500" : "border-[#ddd] hover:border-[#ff1a1a]"}`}>
                    {task.completed && <RiCheckboxCircleLine className="text-white text-xs" />}
                  </button>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${task.completed ? "line-through text-[#999]" : "text-[#111]"}`}>{task.name}</p>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      {task.dueBy && (
                        <span className={`text-xs flex items-center gap-1 ${isOverdue ? "text-red-500 font-semibold" : "text-[#999]"}`}>
                          <RiTimeLine className="text-[10px]" />
                          {new Date(task.dueBy).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                        </span>
                      )}
                      {projectName && (
                        <span className="text-xs text-[#999] bg-[#f5f5f5] px-2 py-0.5 rounded">{projectName}</span>
                      )}
                    </div>
                  </div>

                  {/* Priority Badge */}
                  {task.priority && (
                    <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-lg flex-shrink-0 ${task.priority === "high" ? "bg-red-50 text-red-500" : task.priority === "mid" ? "bg-amber-50 text-amber-600" : "bg-gray-100 text-[#999]"}`}>
                      {task.priority}
                    </span>
                  )}

                  {/* Overdue badge */}
                  {isOverdue && (
                    <span className="text-[10px] font-bold uppercase px-2 py-1 rounded-lg bg-red-50 text-red-500 flex-shrink-0">Overdue</span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total", value: todos.length, bg: "bg-blue-50", color: "text-blue-600" },
          { label: "Completed", value: todos.filter(t => t.completed).length, bg: "bg-green-50", color: "text-green-600" },
          { label: "Pending", value: todos.filter(t => !t.completed).length, bg: "bg-amber-50", color: "text-amber-600" },
          { label: "Overdue", value: todos.filter(t => !t.completed && t.dueBy && t.dueBy < today).length, bg: "bg-red-50", color: "text-red-500" },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-[#eee] rounded-2xl p-4 hover:shadow-md transition-all">
            <p className="text-xs font-medium text-[#999] uppercase tracking-wider">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Quick Add Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setShowAdd(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#111]">Add Task</h2>
              <button onClick={() => setShowAdd(false)} className="p-1 rounded-lg hover:bg-[#f5f5f5]"><RiCloseLine className="text-xl text-[#999]" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Task Name *</label>
                <input type="text" value={addForm.name} onChange={e => setAddForm({ ...addForm, name: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a]" placeholder="What do you need to do?" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Due Date</label>
                  <input type="date" value={addForm.dueBy} onChange={e => setAddForm({ ...addForm, dueBy: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a]" />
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
              {projects.length > 0 && (
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Project (Optional)</label>
                  <select value={addForm.projectId} onChange={e => setAddForm({ ...addForm, projectId: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a] bg-white">
                    <option value="">No project</option>
                    {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Notes</label>
                <textarea value={addForm.notes} onChange={e => setAddForm({ ...addForm, notes: e.target.value })} rows={2} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a] resize-none" placeholder="Any additional notes..." />
              </div>
            </div>
            <div className="flex items-center gap-3 mt-6">
              <button onClick={handleAdd} disabled={saving || !addForm.name} className="flex-1 text-sm font-semibold text-white py-2.5 rounded-xl disabled:opacity-50" style={{ backgroundColor: "#ff1a1a" }}>
                {saving ? "Saving..." : "Add Task"}
              </button>
              <button onClick={() => setShowAdd(false)} className="px-4 py-2.5 text-sm text-[#777] hover:text-[#111]">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
