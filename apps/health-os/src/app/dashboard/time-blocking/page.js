"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import {
  RiTimeLine, RiAddLine, RiCalendarLine, RiSaveLine,
  RiCloseLine, RiEditLine, RiDeleteBinLine,
} from "react-icons/ri";

const HOURS = [
  { value: 5, label: "05:00 AM" },
  { value: 6, label: "06:00 AM" },
  { value: 7, label: "07:00 AM" },
  { value: 8, label: "08:00 AM" },
  { value: 9, label: "09:00 AM" },
  { value: 10, label: "10:00 AM" },
  { value: 11, label: "11:00 AM" },
  { value: 12, label: "12:00 PM" },
  { value: 13, label: "01:00 PM" },
  { value: 14, label: "02:00 PM" },
  { value: 15, label: "03:00 PM" },
  { value: 16, label: "04:00 PM" },
  { value: 17, label: "05:00 PM" },
  { value: 18, label: "06:00 PM" },
  { value: 19, label: "07:00 PM" },
  { value: 20, label: "08:00 PM" },
  { value: 21, label: "09:00 PM" },
  { value: 22, label: "10:00 PM" },
  { value: 23, label: "11:00 PM" },
  { value: 24, label: "12:00 AM" },
];

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const COLORS = [
  { name: "Red", value: "#ff4d4d" },
  { name: "Blue", value: "#4d94ff" },
  { name: "Green", value: "#22c55e" },
  { name: "Purple", value: "#a855f7" },
  { name: "Orange", value: "#f97316" },
  { name: "Teal", value: "#14b8a6" },
  { name: "Pink", value: "#ec4899" },
  { name: "Yellow", value: "#eab308" },
];

function getTodayDayName() {
  return DAYS[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];
}

export default function TimeBlockingPage() {
  const { user, fetchUser } = useAuthStore();
  const [blocks, setBlocks] = useState([]);
  const [selectedDay, setSelectedDay] = useState(getTodayDayName());
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingHour, setEditingHour] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    time: 8,
    title: "",
    dayOfWeek: getTodayDayName(),
    color: COLORS[0].value,
  });

  useEffect(() => {
    if (!user) fetchUser();
  }, [user, fetchUser]);

  const loadBlocks = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const { data } = await axios.get(`/api/time-blocks?userId=${user.id}`);
      setBlocks(data.data || []);
    } catch (err) {
      console.error("Failed to load time blocks:", err);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadBlocks();
  }, [loadBlocks]);

  const dayBlocks = blocks.filter((b) => b.dayOfWeek === selectedDay);

  const getBlockForHour = (hourValue) => {
    return dayBlocks.find((b) => b.time === hourValue);
  };

  const handleSave = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const payload = {
        userId: user.id,
        time: form.time,
        title: form.title.trim(),
        dayOfWeek: form.dayOfWeek,
        color: form.color,
      };
      const { data } = await axios.post("/api/time-blocks", payload);
      setBlocks((prev) => {
        const filtered = prev.filter(
          (b) => !(b.time === payload.time && b.dayOfWeek === payload.dayOfWeek)
        );
        return [...filtered, data.data];
      });
      setForm({ time: 8, title: "", dayOfWeek: selectedDay, color: COLORS[0].value });
      setShowAddForm(false);
      setEditingHour(null);
    } catch (err) {
      console.error("Failed to save block:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (block) => {
    try {
      await axios.delete(`/api/time-blocks?id=${block.id}`);
      setBlocks((prev) => prev.filter((b) => b.id !== block.id));
    } catch (err) {
      console.error("Failed to delete block:", err);
    }
  };

  const handleSlotClick = (hourValue) => {
    const existing = getBlockForHour(hourValue);
    if (existing) {
      setEditingHour(hourValue);
      setForm({
        time: existing.time,
        title: existing.title,
        dayOfWeek: existing.dayOfWeek,
        color: existing.color || COLORS[0].value,
      });
    } else {
      setEditingHour(hourValue);
      setForm({
        time: hourValue,
        title: "",
        dayOfWeek: selectedDay,
        color: COLORS[0].value,
      });
    }
    setShowAddForm(false);
  };

  const isToday = selectedDay === getTodayDayName();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#111]">Time Blocking</h1>
          <p className="text-[#555] mt-1">Plan your day hour by hour. Assign tasks to time slots.</p>
        </div>
        <button
          onClick={() => {
            setShowAddForm(!showAddForm);
            setEditingHour(null);
            setForm({ time: 8, title: "", dayOfWeek: selectedDay, color: COLORS[0].value });
          }}
          className="inline-flex items-center gap-2 text-sm font-semibold text-white px-5 py-2.5 rounded-xl transition-all"
          style={{ backgroundColor: "#ff1a1a" }}
        >
          <RiAddLine className="text-lg" />
          Add Block
        </button>
      </div>

      {/* Day Selector */}
      <div className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
        <div className="flex items-center gap-3 mb-3">
          <RiCalendarLine className="text-[#999]" />
          <span className="text-sm font-semibold text-[#111]">Select Day</span>
          {isToday && (
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-green-100 text-green-700">
              Today
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {DAYS.map((day) => (
            <button
              key={day}
              onClick={() => {
                setSelectedDay(day);
                setEditingHour(null);
              }}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                selectedDay === day
                  ? "text-white shadow-sm"
                  : "bg-[#f5f5f5] text-[#555] hover:bg-[#eee]"
              }`}
              style={selectedDay === day ? { backgroundColor: "#ff1a1a" } : {}}
            >
              {day.slice(0, 3)}
              {day === getTodayDayName() && selectedDay !== day && (
                <span className="ml-1 text-[10px] text-[#999]">(today)</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Add Form */}
      {showAddForm && (
        <div className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#111]">Quick Add Block</h2>
            <button onClick={() => setShowAddForm(false)} className="text-[#999] hover:text-[#111] transition-colors">
              <RiCloseLine className="text-xl" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Time</label>
              <select
                value={form.time}
                onChange={(e) => setForm({ ...form, time: parseInt(e.target.value) })}
                className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors"
              >
                {HOURS.map((h) => (
                  <option key={h.value} value={h.value}>{h.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Title</label>
              <input
                type="text"
                placeholder="e.g. Deep Work, Exercise..."
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Day</label>
              <select
                value={form.dayOfWeek}
                onChange={(e) => setForm({ ...form, dayOfWeek: e.target.value })}
                className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors"
              >
                {DAYS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Color</label>
              <div className="flex gap-2 flex-wrap pt-1">
                {COLORS.map((c) => (
                  <button
                    key={c.value}
                    onClick={() => setForm({ ...form, color: c.value })}
                    className={`w-8 h-8 rounded-lg transition-all ${
                      form.color === c.value ? "ring-2 ring-offset-2 ring-[#111] scale-110" : "hover:scale-105"
                    }`}
                    style={{ backgroundColor: c.value }}
                    title={c.name}
                  />
                ))}
              </div>
            </div>
          </div>
          <button
            onClick={handleSave}
            disabled={saving || !form.title.trim()}
            className="inline-flex items-center gap-2 text-sm font-semibold text-white px-6 py-2.5 rounded-xl transition-all disabled:opacity-50"
            style={{ backgroundColor: "#ff1a1a" }}
          >
            <RiSaveLine />
            {saving ? "Saving..." : "Save Block"}
          </button>
        </div>
      )}

      {/* Hourly Grid */}
      <div className="bg-white border border-[#eee] rounded-2xl overflow-hidden hover:shadow-md transition-all">
        <div className="px-5 py-4 border-b border-[#f0f0f0] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <RiTimeLine className="text-[#999]" />
            <h2 className="text-base font-bold text-[#111]">{selectedDay}&apos;s Schedule</h2>
          </div>
          <span className="text-xs text-[#999]">
            {dayBlocks.length} block{dayBlocks.length !== 1 ? "s" : ""} scheduled
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <p className="text-sm text-[#999]">Loading schedule...</p>
          </div>
        ) : (
          <div className="divide-y divide-[#f5f5f5]">
            {HOURS.map((hour) => {
              const block = getBlockForHour(hour.value);
              const isEditing = editingHour === hour.value;

              return (
                <div key={hour.value} className="flex items-stretch group">
                  {/* Time label */}
                  <div className="w-24 flex-shrink-0 flex items-center justify-center px-4 py-3 bg-[#fafafa] border-r border-[#f0f0f0]">
                    <span className="text-xs font-mono text-[#999] font-medium">{hour.label}</span>
                  </div>

                  {/* Slot content */}
                  <div className="flex-1 min-h-[52px] relative">
                    {isEditing ? (
                      /* Inline edit form */
                      <div className="flex items-center gap-3 px-4 py-2 bg-[#fffbf5]">
                        <input
                          type="text"
                          placeholder="Block title..."
                          value={form.title}
                          onChange={(e) => setForm({ ...form, title: e.target.value })}
                          autoFocus
                          className="flex-1 px-3 py-1.5 border border-[#e5e5e5] rounded-lg text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a]"
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleSave();
                            if (e.key === "Escape") setEditingHour(null);
                          }}
                        />
                        <div className="flex gap-1">
                          {COLORS.map((c) => (
                            <button
                              key={c.value}
                              onClick={() => setForm({ ...form, color: c.value })}
                              className={`w-5 h-5 rounded-md transition-all ${
                                form.color === c.value ? "ring-2 ring-offset-1 ring-[#111]" : ""
                              }`}
                              style={{ backgroundColor: c.value }}
                            />
                          ))}
                        </div>
                        <button
                          onClick={handleSave}
                          disabled={saving || !form.title.trim()}
                          className="text-sm font-semibold text-white px-3 py-1.5 rounded-lg disabled:opacity-50"
                          style={{ backgroundColor: "#ff1a1a" }}
                        >
                          {saving ? "..." : "Save"}
                        </button>
                        <button
                          onClick={() => setEditingHour(null)}
                          className="text-[#999] hover:text-[#111]"
                        >
                          <RiCloseLine />
                        </button>
                      </div>
                    ) : block ? (
                      /* Filled block */
                      <div
                        className="flex items-center justify-between h-full px-4 py-2 cursor-pointer group/block transition-all"
                        onClick={() => handleSlotClick(hour.value)}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="w-1 h-8 rounded-full flex-shrink-0"
                            style={{ backgroundColor: block.color || COLORS[0].value }}
                          />
                          <span className="text-sm font-semibold text-[#111]">{block.title}</span>
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover/block:opacity-100 transition-opacity">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSlotClick(hour.value);
                            }}
                            className="p-1.5 rounded-lg hover:bg-[#f0f0f0] text-[#999] hover:text-[#111] transition-colors"
                          >
                            <RiEditLine className="text-sm" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(block);
                            }}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-[#999] hover:text-red-500 transition-colors"
                          >
                            <RiDeleteBinLine className="text-sm" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* Empty slot */
                      <div
                        className="flex items-center h-full px-4 py-2 cursor-pointer transition-all hover:bg-[#fafafa]"
                        onClick={() => handleSlotClick(hour.value)}
                      >
                        <div className="flex-1 min-h-[32px] rounded-lg border border-dashed border-[#e5e5e5] px-3 py-1.5 flex items-center">
                          <span className="text-sm text-[#ccc] opacity-0 group-hover:opacity-100 transition-opacity">
                            Click to add block...
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Color Legend */}
      {dayBlocks.length > 0 && (
        <div className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
          <p className="text-xs font-medium text-[#999] uppercase tracking-wider mb-3">Today&apos;s Blocks</p>
          <div className="flex flex-wrap gap-3">
            {dayBlocks.map((b) => (
              <div key={b.id || b.time} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#fafafa]">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: b.color || COLORS[0].value }} />
                <span className="text-xs font-medium text-[#555]">{b.title}</span>
                <span className="text-[10px] text-[#999]">
                  {HOURS.find((h) => h.value === b.time)?.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
