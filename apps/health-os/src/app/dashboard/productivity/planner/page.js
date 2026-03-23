"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import {
  RiCalendarLine, RiAddLine, RiCloseLine, RiArrowLeftSLine,
  RiArrowRightSLine,
} from "react-icons/ri";

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS_FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const EVENT_TYPE_CONFIG = {
  meeting: { bg: "bg-blue-50", text: "text-blue-600", dot: "bg-blue-500" },
  reminder: { bg: "bg-amber-50", text: "text-amber-600", dot: "bg-amber-500" },
  deadline: { bg: "bg-red-50", text: "text-red-500", dot: "bg-red-500" },
};

function getMonday(d) {
  const date = new Date(d);
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  date.setDate(diff);
  date.setHours(0, 0, 0, 0);
  return date;
}

function formatDate(d) {
  return d.toISOString().split("T")[0];
}

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year, month) {
  const day = new Date(year, month, 1).getDay();
  return day === 0 ? 6 : day - 1; // Monday = 0
}

export default function PlannerPage() {
  const { user, fetchUser } = useAuthStore();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("weekly");
  const [weekStart, setWeekStart] = useState(getMonday(new Date()));
  const [calMonth, setCalMonth] = useState(new Date().getMonth());
  const [calYear, setCalYear] = useState(new Date().getFullYear());
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [addForm, setAddForm] = useState({ type: "weekly", date: new Date().toISOString().split("T")[0], title: "", event: "", eventType: "reminder" });

  useEffect(() => { if (!user) fetchUser(); }, [user, fetchUser]);

  const fetchEntries = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const res = await axios.get(`/api/planner?userId=${user.id}`);
      setEntries(res.data.data || []);
    } catch (e) { console.error(e); }
    setLoading(false);
  }, [user?.id]);

  useEffect(() => { fetchEntries(); }, [fetchEntries]);

  const handleAdd = async () => {
    if (!addForm.date) return;
    setSaving(true);
    try {
      await axios.post("/api/planner", {
        userId: user.id,
        type: addForm.type,
        date: addForm.date,
        title: addForm.title || null,
        event: addForm.event || null,
        eventType: addForm.eventType || null,
      });
      setShowAdd(false);
      setAddForm({ type: "weekly", date: new Date().toISOString().split("T")[0], title: "", event: "", eventType: "reminder" });
      fetchEntries();
    } catch (e) { console.error(e); }
    setSaving(false);
  };

  const prevWeek = () => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() - 7);
    setWeekStart(d);
  };
  const nextWeek = () => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + 7);
    setWeekStart(d);
  };
  const goToday = () => setWeekStart(getMonday(new Date()));

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return d;
  });

  const todayStr = new Date().toISOString().split("T")[0];

  const getEntriesForDate = (dateStr) => entries.filter(e => e.date === dateStr);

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
          <h1 className="text-2xl font-bold text-[#111]">Planner</h1>
          <p className="text-[#555] mt-1">Weekly and monthly planning</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="inline-flex items-center gap-2 text-sm font-semibold text-white px-5 py-2.5 rounded-xl" style={{ backgroundColor: "#ff1a1a" }}>
          <RiAddLine className="text-lg" /> Add Entry
        </button>
      </div>

      {/* View Toggle & Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1 p-1 rounded-xl bg-[#f5f5f5]">
          <button onClick={() => setView("weekly")} className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${view === "weekly" ? "bg-white shadow-sm text-[#111]" : "text-[#777]"}`}>Weekly</button>
          <button onClick={() => setView("monthly")} className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${view === "monthly" ? "bg-white shadow-sm text-[#111]" : "text-[#777]"}`}>Monthly</button>
        </div>
        {view === "weekly" ? (
          <div className="flex items-center gap-2">
            <button onClick={goToday} className="px-3 py-1.5 text-xs font-semibold text-[#ff1a1a] border border-[#ff1a1a] rounded-lg hover:bg-red-50 transition">Today</button>
            <div className="flex items-center gap-1 bg-white border border-[#eee] rounded-xl px-1 py-1">
              <button onClick={prevWeek} className="p-1.5 rounded-lg hover:bg-[#f5f5f5] transition"><RiArrowLeftSLine className="text-lg text-[#555]" /></button>
              <span className="text-sm font-bold text-[#111] min-w-[180px] text-center">
                {weekDays[0].toLocaleDateString("en-US", { month: "short", day: "numeric" })} - {weekDays[6].toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
              </span>
              <button onClick={nextWeek} className="p-1.5 rounded-lg hover:bg-[#f5f5f5] transition"><RiArrowRightSLine className="text-lg text-[#555]" /></button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-1 bg-white border border-[#eee] rounded-xl px-1 py-1">
            <button onClick={() => { if (calMonth === 0) { setCalMonth(11); setCalYear(y => y - 1); } else setCalMonth(m => m - 1); }} className="p-1.5 rounded-lg hover:bg-[#f5f5f5] transition"><RiArrowLeftSLine className="text-lg text-[#555]" /></button>
            <span className="text-sm font-bold text-[#111] min-w-[140px] text-center">{MONTHS_FULL[calMonth]} {calYear}</span>
            <button onClick={() => { if (calMonth === 11) { setCalMonth(0); setCalYear(y => y + 1); } else setCalMonth(m => m + 1); }} className="p-1.5 rounded-lg hover:bg-[#f5f5f5] transition"><RiArrowRightSLine className="text-lg text-[#555]" /></button>
          </div>
        )}
      </div>

      {/* Weekly View */}
      {view === "weekly" && (
        <div className="grid grid-cols-7 gap-3">
          {weekDays.map((day, i) => {
            const dateStr = formatDate(day);
            const isToday = dateStr === todayStr;
            const dayEntries = getEntriesForDate(dateStr);
            return (
              <div key={i} className={`bg-white border rounded-2xl p-4 min-h-[220px] transition-all ${isToday ? "border-[#ff1a1a] shadow-md" : "border-[#eee] hover:shadow-md"}`}>
                <div className="text-center mb-3">
                  <p className={`text-xs font-semibold uppercase tracking-wider ${isToday ? "text-[#ff1a1a]" : "text-[#999]"}`}>{DAY_NAMES[i]}</p>
                  <p className={`text-lg font-bold ${isToday ? "text-[#ff1a1a]" : "text-[#111]"}`}>{day.getDate()}</p>
                </div>
                {dayEntries.length === 0 ? (
                  <p className="text-[10px] text-[#ccc] text-center mt-4">No entries</p>
                ) : (
                  <div className="space-y-2">
                    {dayEntries.map((entry) => {
                      const etc = EVENT_TYPE_CONFIG[entry.eventType] || EVENT_TYPE_CONFIG.reminder;
                      return (
                        <div key={entry.id} className={`${etc.bg} rounded-lg p-2`}>
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <div className={`w-1.5 h-1.5 rounded-full ${etc.dot}`} />
                            <span className={`text-[10px] font-bold uppercase ${etc.text}`}>{entry.eventType || "event"}</span>
                          </div>
                          {entry.title && <p className="text-xs font-medium text-[#111]">{entry.title}</p>}
                          {entry.event && <p className="text-[10px] text-[#555] mt-0.5">{entry.event}</p>}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Monthly View */}
      {view === "monthly" && (() => {
        const daysInMonth = getDaysInMonth(calYear, calMonth);
        const firstDay = getFirstDayOfMonth(calYear, calMonth);
        const cells = [];
        for (let i = 0; i < firstDay; i++) cells.push(null);
        for (let d = 1; d <= daysInMonth; d++) cells.push(d);
        while (cells.length % 7 !== 0) cells.push(null);

        return (
          <div className="bg-white border border-[#eee] rounded-2xl p-4 overflow-hidden">
            {/* Day Headers */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {DAY_NAMES.map(d => (
                <div key={d} className="text-center text-[10px] font-semibold uppercase tracking-wider text-[#999] py-2">{d}</div>
              ))}
            </div>
            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1">
              {cells.map((day, i) => {
                if (day === null) return <div key={i} className="min-h-[80px]" />;
                const dateStr = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                const isToday = dateStr === todayStr;
                const dayEntries = getEntriesForDate(dateStr);
                return (
                  <div key={i} className={`min-h-[80px] rounded-xl p-1.5 transition-all ${isToday ? "bg-red-50 border border-[#ff1a1a]" : "hover:bg-[#fafafa] border border-transparent"}`}>
                    <p className={`text-xs font-bold mb-1 ${isToday ? "text-[#ff1a1a]" : "text-[#111]"}`}>{day}</p>
                    {dayEntries.slice(0, 2).map((entry) => {
                      const etc = EVENT_TYPE_CONFIG[entry.eventType] || EVENT_TYPE_CONFIG.reminder;
                      return (
                        <div key={entry.id} className={`${etc.bg} rounded px-1 py-0.5 mb-0.5`}>
                          <p className={`text-[9px] font-medium ${etc.text} truncate`}>{entry.title || entry.event || entry.eventType}</p>
                        </div>
                      );
                    })}
                    {dayEntries.length > 2 && (
                      <p className="text-[9px] text-[#999]">+{dayEntries.length - 2} more</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total Entries", value: entries.length, bg: "bg-blue-50", color: "text-blue-600" },
          { label: "Weekly", value: entries.filter(e => e.type === "weekly").length, bg: "bg-purple-50", color: "text-purple-600" },
          { label: "Monthly", value: entries.filter(e => e.type === "monthly").length, bg: "bg-amber-50", color: "text-amber-600" },
          { label: "This Week", value: weekDays.reduce((acc, d) => acc + getEntriesForDate(formatDate(d)).length, 0), bg: "bg-green-50", color: "text-green-600" },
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
              <h2 className="text-lg font-bold text-[#111]">Add Planner Entry</h2>
              <button onClick={() => setShowAdd(false)} className="p-1 rounded-lg hover:bg-[#f5f5f5]"><RiCloseLine className="text-xl text-[#999]" /></button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Type</label>
                  <select value={addForm.type} onChange={e => setAddForm({ ...addForm, type: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a] bg-white">
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Date *</label>
                  <input type="date" value={addForm.date} onChange={e => setAddForm({ ...addForm, date: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a]" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Title</label>
                <input type="text" value={addForm.title} onChange={e => setAddForm({ ...addForm, title: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a]" placeholder="e.g. Team standup" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Event Details</label>
                <input type="text" value={addForm.event} onChange={e => setAddForm({ ...addForm, event: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a]" placeholder="Event description..." />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Event Type</label>
                <select value={addForm.eventType} onChange={e => setAddForm({ ...addForm, eventType: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a] bg-white">
                  <option value="meeting">Meeting</option>
                  <option value="reminder">Reminder</option>
                  <option value="deadline">Deadline</option>
                </select>
              </div>
            </div>
            <div className="flex items-center gap-3 mt-6">
              <button onClick={handleAdd} disabled={saving || !addForm.date} className="flex-1 text-sm font-semibold text-white py-2.5 rounded-xl disabled:opacity-50" style={{ backgroundColor: "#ff1a1a" }}>
                {saving ? "Saving..." : "Add Entry"}
              </button>
              <button onClick={() => setShowAdd(false)} className="px-4 py-2.5 text-sm text-[#777] hover:text-[#111]">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
