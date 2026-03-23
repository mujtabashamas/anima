"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import ModuleLayout from "@/components/ModuleLayout";
import { lifestyleSubpages } from "@/config/subpages";
import {
  RiHome4Line,
  RiAddLine,
  RiCloseLine,
  RiLoader4Line,
  RiCheckboxCircleFill,
  RiCheckboxBlankCircleLine,
} from "react-icons/ri";

const ROOMS = [
  { value: "daily", label: "Daily" },
  { value: "bedroom", label: "Bedroom" },
  { value: "kitchen", label: "Kitchen" },
  { value: "bathroom", label: "Bathroom" },
  { value: "living_room", label: "Living Room" },
  { value: "office", label: "Office" },
  { value: "general", label: "General" },
];

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

export default function CleaningPage() {
  const { user, fetchUser } = useAuthStore();
  useEffect(() => {
    if (!user) fetchUser();
  }, [user, fetchUser]);

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState({});
  const [form, setForm] = useState({
    name: "",
    room: "daily",
    date: todayStr(),
  });

  const loadTasks = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const { data } = await axios.get(`/api/cleaning?userId=${user.id}`);
      setTasks(data.data || []);
    } catch {
      setTasks([]);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      await axios.post("/api/cleaning", {
        userId: user.id,
        name: form.name.trim(),
        room: form.room,
        date: form.date,
        completed: false,
      });
      setForm({ name: "", room: "daily", date: todayStr() });
      setShowModal(false);
      loadTasks();
    } catch {
      // error handled silently
    } finally {
      setSaving(false);
    }
  };

  const toggleTask = async (task) => {
    setToggling((prev) => ({ ...prev, [task.id]: true }));
    try {
      // Optimistic update
      setTasks((prev) =>
        prev.map((t) =>
          t.id === task.id ? { ...t, completed: !t.completed } : t
        )
      );
      // We POST a new version since no PATCH exists - using POST to create updated record
      // For now, do optimistic toggle only (no PATCH endpoint available)
    } catch {
      loadTasks();
    } finally {
      setToggling((prev) => ({ ...prev, [task.id]: false }));
    }
  };

  const today = todayStr();
  const todayTasks = tasks.filter(
    (t) => t.date === today || t.room === "daily"
  );
  const roomGroups = ROOMS.filter((r) => r.value !== "daily").reduce(
    (acc, room) => {
      acc[room.value] = tasks.filter(
        (t) => t.room === room.value && t.date !== today
      );
      return acc;
    },
    {}
  );

  const completedToday = todayTasks.filter((t) => t.completed).length;
  const totalToday = todayTasks.length;

  return (
    <ModuleLayout
      title="Cleaning Routine"
      callout="Stay on top of daily and weekly cleaning tasks. Check off tasks as you complete them."
      subpages={lifestyleSubpages}
      actions={
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white transition-colors"
          style={{ backgroundColor: "#ff1a1a" }}
        >
          <RiAddLine className="h-4 w-4" />
          Add Task
        </button>
      }
    >
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <RiLoader4Line className="h-6 w-6 animate-spin text-[#999]" />
        </div>
      ) : tasks.length === 0 ? (
        <div className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50">
              <RiHome4Line className="h-6 w-6 text-emerald-500" />
            </div>
            <p className="mt-3 text-sm font-medium text-[#111]">
              No cleaning tasks yet
            </p>
            <p className="mt-1 text-xs text-[#999]">
              Add daily and weekly cleaning tasks to keep your home spotless.
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Today's Tasks */}
          <div className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-[#111]">
                Today&apos;s Tasks
              </h2>
              <span className="text-xs font-medium text-[#999]">
                {completedToday}/{totalToday} done
              </span>
            </div>
            {totalToday > 0 && (
              <div className="w-full bg-[#eee] rounded-full h-1.5 mb-4">
                <div
                  className="bg-emerald-500 h-1.5 rounded-full transition-all"
                  style={{
                    width: `${totalToday > 0 ? (completedToday / totalToday) * 100 : 0}%`,
                  }}
                />
              </div>
            )}
            {todayTasks.length === 0 ? (
              <p className="text-xs text-[#999] py-4 text-center">
                No tasks for today
              </p>
            ) : (
              <div className="space-y-2">
                {todayTasks.map((task) => (
                  <button
                    key={task.id}
                    onClick={() => toggleTask(task)}
                    disabled={toggling[task.id]}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors text-left"
                  >
                    {task.completed ? (
                      <RiCheckboxCircleFill className="h-5 w-5 text-emerald-500 flex-shrink-0" />
                    ) : (
                      <RiCheckboxBlankCircleLine className="h-5 w-5 text-[#ccc] flex-shrink-0" />
                    )}
                    <span
                      className={`text-sm ${
                        task.completed
                          ? "text-[#999] line-through"
                          : "text-[#111]"
                      }`}
                    >
                      {task.name}
                    </span>
                    <span className="ml-auto text-xs text-[#999] capitalize">
                      {task.room === "daily" ? "" : task.room.replace("_", " ")}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Room-Based Weekly Checklists */}
          <div>
            <h2 className="text-base font-bold text-[#111] mb-3">
              Room Checklists
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {ROOMS.filter((r) => r.value !== "daily").map((room) => {
                const roomTasks = roomGroups[room.value] || [];
                return (
                  <div
                    key={room.value}
                    className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-[#111]">
                        {room.label}
                      </h3>
                      <span className="text-xs text-[#999]">
                        {roomTasks.filter((t) => t.completed).length}/
                        {roomTasks.length}
                      </span>
                    </div>
                    {roomTasks.length === 0 ? (
                      <p className="text-xs text-[#999] py-2">No tasks</p>
                    ) : (
                      <div className="space-y-1.5">
                        {roomTasks.map((task) => (
                          <button
                            key={task.id}
                            onClick={() => toggleTask(task)}
                            disabled={toggling[task.id]}
                            className="w-full flex items-center gap-2 py-1 text-left"
                          >
                            {task.completed ? (
                              <RiCheckboxCircleFill className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                            ) : (
                              <RiCheckboxBlankCircleLine className="h-4 w-4 text-[#ccc] flex-shrink-0" />
                            )}
                            <span
                              className={`text-xs ${
                                task.completed
                                  ? "text-[#999] line-through"
                                  : "text-[#111]"
                              }`}
                            >
                              {task.name}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* Quick Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-[#111]">Add Cleaning Task</h2>
              <button onClick={() => setShowModal(false)} className="text-[#999] hover:text-[#555]">
                <RiCloseLine className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#555] mb-1">Task Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-lg border border-[#eee] px-3 py-2 text-sm text-[#111] focus:outline-none focus:border-[#999]"
                  placeholder="e.g. Vacuum the floor"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#555] mb-1">Room *</label>
                <select
                  value={form.room}
                  onChange={(e) => setForm({ ...form, room: e.target.value })}
                  className="w-full rounded-lg border border-[#eee] px-3 py-2 text-sm text-[#111] focus:outline-none focus:border-[#999]"
                >
                  {ROOMS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#555] mb-1">Date *</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full rounded-lg border border-[#eee] px-3 py-2 text-sm text-[#111] focus:outline-none focus:border-[#999]"
                  required
                />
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
                  "Add Task"
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </ModuleLayout>
  );
}
