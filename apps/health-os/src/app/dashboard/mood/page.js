"use client";

import { useState, useEffect, useMemo } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import {
  RiEmotionHappyLine, RiAddLine, RiCloseLine, RiLoader4Line,
  RiHeartLine, RiLightbulbLine, RiStarLine,
} from "react-icons/ri";
import ModuleLayout from "@/components/ModuleLayout";
import { healthSubpages } from "@/config/subpages";

const MOODS = [
  { value: "great", emoji: "\u{1F929}", label: "Great", color: "#10b981", bg: "#ecfdf5" },
  { value: "good", emoji: "\u{1F60A}", label: "Good", color: "#22c55e", bg: "#f0fdf4" },
  { value: "neutral", emoji: "\u{1F610}", label: "Neutral", color: "#eab308", bg: "#fefce8" },
  { value: "bad", emoji: "\u{1F61E}", label: "Bad", color: "#f97316", bg: "#fff7ed" },
  { value: "awful", emoji: "\u{1F622}", label: "Awful", color: "#ef4444", bg: "#fef2f2" },
];

function getMood(value) {
  return MOODS.find(m => m.value === value) || MOODS[2];
}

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

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function MoodPage() {
  const { user, fetchUser } = useAuthStore();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    date: new Date().toISOString().split("T")[0],
    mood: "",
    affirmation: "",
    gratitude: "",
    highlights: "",
    notes: "",
  });

  useEffect(() => { if (!user) fetchUser(); }, [user, fetchUser]);

  useEffect(() => {
    if (user?.id) {
      setLoading(true);
      axios.get(`/api/mood?userId=${user.id}`)
        .then(r => setEntries(r.data.data || []))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [user?.id]);

  const today = new Date().toISOString().split("T")[0];
  const todayEntry = entries.find(e => e.date === today);
  const weekDates = useMemo(() => getWeekDates(), []);

  const weekMoods = useMemo(() => {
    return weekDates.map(date => {
      const entry = entries.find(e => e.date === date);
      return { date, entry };
    });
  }, [weekDates, entries]);

  const handleQuickMood = async (moodValue) => {
    if (todayEntry) return;
    try {
      const { data } = await axios.post("/api/mood", {
        userId: user.id,
        date: today,
        mood: moodValue,
      });
      setEntries([data.data, ...entries]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSave = async () => {
    if (!form.mood) return;
    setSaving(true);
    try {
      const payload = {
        userId: user.id,
        date: form.date,
        mood: form.mood,
        affirmation: form.affirmation || null,
        gratitude: form.gratitude || null,
        highlights: form.highlights || null,
        notes: form.notes || null,
      };
      const { data } = await axios.post("/api/mood", payload);
      const existing = entries.findIndex(e => e.date === form.date);
      if (existing >= 0) {
        const updated = [...entries];
        updated[existing] = data.data;
        setEntries(updated);
      } else {
        setEntries([data.data, ...entries]);
      }
      setShowModal(false);
      setForm({ date: today, mood: "", affirmation: "", gratitude: "", highlights: "", notes: "" });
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
    <ModuleLayout
      title="Mood Tracker"
      callout="Track your daily mood and reflections. Use the journal for affirmations, gratitude, and highlights."
      subpages={healthSubpages}
      actions={
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-white px-5 py-2.5 rounded-xl transition-all"
          style={{ backgroundColor: "#ff1a1a" }}
        >
          <RiAddLine className="text-lg" />
          Add Entry
        </button>
      }
    >
    <div className="space-y-6">
      {/* Today's Mood */}
      <div className="bg-white border border-[#eee] rounded-2xl p-6 hover:shadow-md transition-all">
        <h2 className="text-lg font-bold text-[#111] mb-1">How are you feeling today?</h2>
        {todayEntry ? (
          <div className="mt-4 flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
              style={{ backgroundColor: getMood(todayEntry.mood).bg }}
            >
              {getMood(todayEntry.mood).emoji}
            </div>
            <div>
              <p className="text-lg font-bold" style={{ color: getMood(todayEntry.mood).color }}>
                {getMood(todayEntry.mood).label}
              </p>
              <p className="text-xs text-[#999]">Logged for today</p>
            </div>
          </div>
        ) : (
          <div className="flex gap-3 mt-4">
            {MOODS.map(mood => (
              <button
                key={mood.value}
                onClick={() => handleQuickMood(mood.value)}
                className="flex flex-col items-center gap-1.5 px-4 py-3 rounded-xl border-2 border-[#eee] hover:border-[#ddd] transition-all hover:shadow-sm"
              >
                <span className="text-3xl">{mood.emoji}</span>
                <span className="text-[11px] font-semibold text-[#555]">{mood.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Weekly Mood Calendar */}
      <div className="bg-white border border-[#eee] rounded-2xl p-6 hover:shadow-md transition-all">
        <h2 className="text-lg font-bold text-[#111] mb-4">This Week</h2>
        <div className="flex justify-between">
          {weekMoods.map((day, i) => {
            const mood = day.entry ? getMood(day.entry.mood) : null;
            const isToday = day.date === today;
            return (
              <div key={day.date} className="flex flex-col items-center gap-2">
                <span className={`text-xs font-medium ${isToday ? "text-[#ff1a1a]" : "text-[#999]"}`}>
                  {DAY_LABELS[i]}
                </span>
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center text-xl transition-all ${
                    isToday && !mood ? "border-2 border-dashed border-[#ff1a1a]" : ""
                  }`}
                  style={mood ? {
                    backgroundColor: mood.bg,
                    border: isToday ? `2px solid ${mood.color}` : "none",
                  } : {
                    backgroundColor: "#f5f5f5",
                  }}
                >
                  {mood ? mood.emoji : (
                    <span className="text-xs text-[#ccc]">{day.date.slice(8)}</span>
                  )}
                </div>
                {mood && (
                  <span className="text-[10px] font-semibold" style={{ color: mood.color }}>
                    {mood.label}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Journal Section - Latest Entry */}
      {todayEntry && (todayEntry.affirmation || todayEntry.gratitude || todayEntry.highlights) && (
        <div className="bg-white border border-[#eee] rounded-2xl p-6 hover:shadow-md transition-all">
          <h2 className="text-lg font-bold text-[#111] mb-4">Today&apos;s Journal</h2>
          <div className="space-y-4">
            {todayEntry.affirmation && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-purple-50 shrink-0">
                  <RiLightbulbLine className="text-purple-600" size={16} />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#999] uppercase tracking-wider mb-1">Affirmation</p>
                  <p className="text-sm text-[#333]">{todayEntry.affirmation}</p>
                </div>
              </div>
            )}
            {todayEntry.gratitude && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-pink-50 shrink-0">
                  <RiHeartLine className="text-pink-600" size={16} />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#999] uppercase tracking-wider mb-1">Gratitude</p>
                  <p className="text-sm text-[#333]">{todayEntry.gratitude}</p>
                </div>
              </div>
            )}
            {todayEntry.highlights && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-amber-50 shrink-0">
                  <RiStarLine className="text-amber-600" size={16} />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#999] uppercase tracking-wider mb-1">Highlights</p>
                  <p className="text-sm text-[#333]">{todayEntry.highlights}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Recent Mood Entries */}
      {entries.length > 0 ? (
        <div className="bg-white border border-[#eee] rounded-2xl p-6 hover:shadow-md transition-all">
          <h2 className="text-lg font-bold text-[#111] mb-4">Recent Entries</h2>
          <div className="space-y-1">
            {entries.slice(0, 15).map((entry, i) => {
              const mood = getMood(entry.mood);
              return (
                <div key={entry.id} className={`flex items-center justify-between py-3 ${i < Math.min(entries.length, 15) - 1 ? "border-b border-[#f0f0f0]" : ""}`}>
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                      style={{ backgroundColor: mood.bg }}
                    >
                      {mood.emoji}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#111]">
                        {new Date(entry.date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                      </p>
                      <p className="text-xs font-medium" style={{ color: mood.color }}>{mood.label}</p>
                    </div>
                  </div>
                  <div className="text-right max-w-[200px]">
                    {entry.affirmation && (
                      <p className="text-xs text-[#999] truncate">{entry.affirmation}</p>
                    )}
                    {entry.gratitude && (
                      <p className="text-xs text-[#bbb] truncate">{entry.gratitude}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#eee] rounded-2xl p-8 text-center">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-pink-50">
            <RiEmotionHappyLine className="text-3xl text-pink-600" />
          </div>
          <p className="text-base font-semibold text-[#111]">No mood entries yet</p>
          <p className="text-sm text-[#777] mt-1 mb-6">Log your first mood to start tracking how you feel day by day.</p>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-white px-6 py-2.5 rounded-xl"
            style={{ backgroundColor: "#ff1a1a" }}
          >
            <RiAddLine /> Log First Mood
          </button>
        </div>
      )}

      {/* Quick Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl w-full max-w-lg mx-4 p-6 shadow-xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-[#111]">Log Mood</h2>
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
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-2">How are you feeling?</label>
                <div className="flex gap-2">
                  {MOODS.map(mood => (
                    <button
                      key={mood.value}
                      onClick={() => setForm({ ...form, mood: mood.value })}
                      className="flex-1 flex flex-col items-center gap-1 py-3 rounded-xl border-2 transition-all"
                      style={{
                        borderColor: form.mood === mood.value ? mood.color : "#e5e5e5",
                        backgroundColor: form.mood === mood.value ? mood.bg : "white",
                      }}
                    >
                      <span className="text-2xl">{mood.emoji}</span>
                      <span
                        className="text-[10px] font-semibold"
                        style={{ color: form.mood === mood.value ? mood.color : "#999" }}
                      >
                        {mood.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">
                  Affirmation
                </label>
                <textarea
                  value={form.affirmation}
                  onChange={e => setForm({ ...form, affirmation: e.target.value })}
                  rows={2}
                  placeholder="Today I affirm that..."
                  className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">
                  Gratitude
                </label>
                <textarea
                  value={form.gratitude}
                  onChange={e => setForm({ ...form, gratitude: e.target.value })}
                  rows={2}
                  placeholder="I am grateful for..."
                  className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">
                  Highlights
                </label>
                <textarea
                  value={form.highlights}
                  onChange={e => setForm({ ...form, highlights: e.target.value })}
                  rows={2}
                  placeholder="Best moments of today..."
                  className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">
                  Notes
                </label>
                <textarea
                  value={form.notes}
                  onChange={e => setForm({ ...form, notes: e.target.value })}
                  rows={2}
                  placeholder="Any additional thoughts..."
                  className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors resize-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 mt-6 pt-4 border-t border-[#f0f0f0]">
              <button
                onClick={handleSave}
                disabled={saving || !form.mood}
                className="flex-1 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white px-6 py-2.5 rounded-xl transition-all disabled:opacity-50"
                style={{ backgroundColor: "#ff1a1a" }}
              >
                {saving ? "Saving..." : "Save Entry"}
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
    </ModuleLayout>
  );
}
