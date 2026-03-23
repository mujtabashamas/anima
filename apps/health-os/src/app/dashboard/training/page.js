"use client";

import { useState, useEffect, useMemo } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import {
  RiRunLine, RiAddLine, RiCloseLine, RiLoader4Line,
  RiFireLine, RiTimeLine, RiCalendarLine, RiFlashlightLine,
} from "react-icons/ri";

const WEEK_DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function getWeekDates() {
  const today = new Date();
  const dayIdx = today.getDay();
  const mondayOffset = dayIdx === 0 ? -6 : 1 - dayIdx;
  const dates = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + mondayOffset + i);
    dates.push(d.toISOString().split("T")[0]);
  }
  return dates;
}

const INTENSITY_COLORS = {
  high: "#ef4444",
  medium: "#f59e0b",
  low: "#22c55e",
};

export default function TrainingPage() {
  const { user, fetchUser } = useAuthStore();
  const [logs, setLogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeView, setActiveView] = useState("logs");
  const [form, setForm] = useState({
    date: new Date().toISOString().split("T")[0],
    exercises: "",
    durationMinutes: "",
    caloriesBurned: "",
    categoryId: "",
    notes: "",
  });

  useEffect(() => { if (!user) fetchUser(); }, [user, fetchUser]);

  useEffect(() => {
    if (user?.id) {
      setLoading(true);
      Promise.all([
        axios.get(`/api/training?userId=${user.id}`),
        axios.get("/api/training/categories"),
        axios.get(`/api/training/plan?userId=${user.id}`),
      ])
        .then(([logsRes, catsRes, plansRes]) => {
          setLogs(logsRes.data.data || []);
          setCategories(catsRes.data.data || []);
          setPlans(plansRes.data.data || []);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [user?.id]);

  const weekDates = useMemo(() => getWeekDates(), []);

  const weekSummary = useMemo(() => {
    const weekLogs = logs.filter(l => weekDates.includes(l.date));
    const totalDuration = weekLogs.reduce((s, l) => s + (l.durationMinutes || 0), 0);
    const totalCalories = weekLogs.reduce((s, l) => s + (l.caloriesBurned || 0), 0);
    return {
      workoutCount: weekLogs.length,
      totalDuration,
      totalCalories,
    };
  }, [logs, weekDates]);

  const getCategoryName = (categoryId) => {
    if (!categoryId) return "General";
    const cat = categories.find(c => c.id === categoryId);
    return cat?.name || "General";
  };

  const planByDay = useMemo(() => {
    const byDay = {};
    WEEK_DAYS.forEach(d => { byDay[d] = []; });
    plans.forEach(p => {
      if (byDay[p.dayOfWeek]) byDay[p.dayOfWeek].push(p);
    });
    return byDay;
  }, [plans]);

  const handleSave = async () => {
    if (!form.date) return;
    setSaving(true);
    try {
      const payload = {
        userId: user.id,
        date: form.date,
        exercises: form.exercises || null,
        durationMinutes: form.durationMinutes ? parseInt(form.durationMinutes) : null,
        caloriesBurned: form.caloriesBurned ? parseInt(form.caloriesBurned) : null,
        categoryId: form.categoryId || null,
        notes: form.notes || null,
      };
      const { data } = await axios.post("/api/training", payload);
      setLogs([data.data, ...logs]);
      setShowModal(false);
      setForm({ date: new Date().toISOString().split("T")[0], exercises: "", durationMinutes: "", caloriesBurned: "", categoryId: "", notes: "" });
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <RiLoader4Line className="animate-spin text-3xl text-[#999]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#111]">Workout Tracker</h1>
          <p className="text-[#555] mt-1">Track workouts and progress</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-white px-5 py-2.5 rounded-xl transition-all"
          style={{ backgroundColor: "#ff1a1a" }}
        >
          <RiAddLine className="text-lg" />
          Log Workout
        </button>
      </div>

      {/* Week Summary KPIs */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-green-50">
              <RiRunLine className="text-green-600" size={18} />
            </div>
            <span className="text-xs font-medium text-[#999] uppercase tracking-wider">Workouts</span>
          </div>
          <p className="text-2xl font-bold text-[#111]">{weekSummary.workoutCount}</p>
          <p className="text-xs text-[#999] mt-0.5">this week</p>
        </div>
        <div className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-blue-50">
              <RiTimeLine className="text-blue-600" size={18} />
            </div>
            <span className="text-xs font-medium text-[#999] uppercase tracking-wider">Duration</span>
          </div>
          <p className="text-2xl font-bold text-[#111]">{weekSummary.totalDuration}<span className="text-sm font-normal text-[#999] ml-1">min</span></p>
          <p className="text-xs text-[#999] mt-0.5">this week</p>
        </div>
        <div className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-red-50">
              <RiFireLine className="text-red-600" size={18} />
            </div>
            <span className="text-xs font-medium text-[#999] uppercase tracking-wider">Calories</span>
          </div>
          <p className="text-2xl font-bold text-[#111]">{weekSummary.totalCalories}<span className="text-sm font-normal text-[#999] ml-1">kcal</span></p>
          <p className="text-xs text-[#999] mt-0.5">this week</p>
        </div>
      </div>

      {/* View Toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveView("logs")}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            activeView === "logs" ? "text-white" : "text-[#555] bg-white border border-[#eee]"
          }`}
          style={activeView === "logs" ? { backgroundColor: "#ff1a1a" } : {}}
        >
          Workout Logs
        </button>
        <button
          onClick={() => setActiveView("plan")}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            activeView === "plan" ? "text-white" : "text-[#555] bg-white border border-[#eee]"
          }`}
          style={activeView === "plan" ? { backgroundColor: "#ff1a1a" } : {}}
        >
          Weekly Plan
        </button>
      </div>

      {activeView === "logs" && (
        <>
          {logs.length > 0 ? (
            <div className="bg-white border border-[#eee] rounded-2xl p-6 hover:shadow-md transition-all">
              <h2 className="text-lg font-bold text-[#111] mb-4">Recent Workouts</h2>
              <div className="space-y-1">
                {logs.slice(0, 20).map((log, i) => (
                  <div key={log.id} className={`flex items-center justify-between py-3 ${i < Math.min(logs.length, 20) - 1 ? "border-b border-[#f0f0f0]" : ""}`}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-emerald-50">
                        <RiFlashlightLine className="text-emerald-600" size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#111]">
                          {getCategoryName(log.categoryId)}
                        </p>
                        <p className="text-xs text-[#999] mt-0.5">
                          {new Date(log.date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                        </p>
                        {log.exercises && (
                          <p className="text-xs text-[#777] mt-0.5 max-w-[250px] truncate">{log.exercises}</p>
                        )}
                      </div>
                    </div>
                    <div className="text-right flex items-center gap-4">
                      {log.durationMinutes && (
                        <div>
                          <p className="text-sm font-bold text-[#111]">{log.durationMinutes} min</p>
                          <p className="text-[10px] text-[#999]">duration</p>
                        </div>
                      )}
                      {log.caloriesBurned && (
                        <div>
                          <p className="text-sm font-bold text-[#ff1a1a]">{log.caloriesBurned} kcal</p>
                          <p className="text-[10px] text-[#999]">burned</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white border border-[#eee] rounded-2xl p-8 text-center">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-emerald-50">
                <RiRunLine className="text-3xl text-emerald-600" />
              </div>
              <p className="text-base font-semibold text-[#111]">No workouts logged yet</p>
              <p className="text-sm text-[#777] mt-1 mb-6">Log your first workout to start tracking your training.</p>
              <button
                onClick={() => setShowModal(true)}
                className="inline-flex items-center gap-2 text-sm font-semibold text-white px-6 py-2.5 rounded-xl"
                style={{ backgroundColor: "#ff1a1a" }}
              >
                <RiAddLine /> Log First Workout
              </button>
            </div>
          )}
        </>
      )}

      {activeView === "plan" && (
        <div className="bg-white border border-[#eee] rounded-2xl p-6 hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#111]">Weekly Training Plan</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
            {WEEK_DAYS.map((day, idx) => {
              const dayPlans = planByDay[day] || [];
              const todayDay = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"][new Date().getDay()];
              const isToday = day === todayDay;
              return (
                <div
                  key={day}
                  className={`border rounded-xl p-3 ${isToday ? "border-[#ff1a1a] bg-red-50/30" : "border-[#f0f0f0]"}`}
                >
                  <p className={`text-xs font-bold uppercase tracking-wider mb-2 ${isToday ? "text-[#ff1a1a]" : "text-[#999]"}`}>
                    {DAY_LABELS[idx]}
                  </p>
                  {dayPlans.length > 0 ? (
                    <div className="space-y-2">
                      {dayPlans.map(plan => (
                        <div key={plan.id} className="bg-white rounded-lg p-2 border border-[#eee]">
                          <p className="text-xs font-semibold text-[#111]">
                            {getCategoryName(plan.categoryId)}
                          </p>
                          {plan.intensity && (
                            <span
                              className="inline-block text-[9px] font-bold uppercase px-1.5 py-0.5 rounded mt-1"
                              style={{
                                backgroundColor: `${INTENSITY_COLORS[plan.intensity] || "#999"}15`,
                                color: INTENSITY_COLORS[plan.intensity] || "#999",
                              }}
                            >
                              {plan.intensity}
                            </span>
                          )}
                          {plan.activities && (
                            <p className="text-[11px] text-[#777] mt-1 line-clamp-2">{plan.activities}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[#ccc] italic">Rest day</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Log Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl w-full max-w-md mx-4 p-6 shadow-xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-[#111]">Log Workout</h2>
              <button onClick={() => setShowModal(false)} className="text-[#999] hover:text-[#111]">
                <RiCloseLine size={22} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Date</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={e => setForm({ ...form, date: e.target.value })}
                  className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors"
                />
              </div>
              {categories.length > 0 && (
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Category</label>
                  <select
                    value={form.categoryId}
                    onChange={e => setForm({ ...form, categoryId: e.target.value })}
                    className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors bg-white"
                  >
                    <option value="">Select category</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Exercises</label>
                <textarea
                  value={form.exercises}
                  onChange={e => setForm({ ...form, exercises: e.target.value })}
                  rows={3}
                  placeholder="e.g. Bench Press 4x8, Squats 3x12..."
                  className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Duration (min)</label>
                  <input
                    type="number"
                    value={form.durationMinutes}
                    onChange={e => setForm({ ...form, durationMinutes: e.target.value })}
                    placeholder="60"
                    className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Calories Burned</label>
                  <input
                    type="number"
                    value={form.caloriesBurned}
                    onChange={e => setForm({ ...form, caloriesBurned: e.target.value })}
                    placeholder="500"
                    className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Notes</label>
                <textarea
                  value={form.notes}
                  onChange={e => setForm({ ...form, notes: e.target.value })}
                  rows={2}
                  placeholder="Any notes about this workout..."
                  className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors resize-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 mt-6 pt-4 border-t border-[#f0f0f0]">
              <button
                onClick={handleSave}
                disabled={saving || !form.date}
                className="flex-1 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white px-6 py-2.5 rounded-xl transition-all disabled:opacity-50"
                style={{ backgroundColor: "#ff1a1a" }}
              >
                {saving ? "Saving..." : "Log Workout"}
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="text-sm text-[#777] hover:text-[#111] transition-colors px-4 py-2.5"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
