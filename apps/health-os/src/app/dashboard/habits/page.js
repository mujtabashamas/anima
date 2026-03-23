"use client";

import { useState, useEffect, useMemo } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import {
  RiCheckDoubleLine, RiAddLine, RiCheckLine,
  RiCloseLine, RiLoader4Line,
} from "react-icons/ri";
import ModuleLayout from "@/components/ModuleLayout";
import { healthSubpages } from "@/config/subpages";

const DAYS_OF_WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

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

function getTodayStr() {
  return new Date().toISOString().split("T")[0];
}

export default function HabitsPage() {
  const { user, fetchUser } = useAuthStore();
  const [habits, setHabits] = useState([]);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [habitName, setHabitName] = useState("");
  const [toggling, setToggling] = useState({});

  useEffect(() => { if (!user) fetchUser(); }, [user, fetchUser]);

  useEffect(() => {
    if (user?.id) {
      setLoading(true);
      Promise.all([
        axios.get(`/api/habits?userId=${user.id}`),
        axios.get(`/api/habits/entries?userId=${user.id}`),
      ])
        .then(([habitsRes, entriesRes]) => {
          setHabits(habitsRes.data.data || []);
          setEntries(entriesRes.data.data || []);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [user?.id]);

  const today = getTodayStr();
  const weekDates = useMemo(() => getWeekDates(), []);

  const isCompleted = (habitId, date) => {
    return entries.some(e => e.habitId === habitId && e.date === date && e.completed);
  };

  const todayStats = useMemo(() => {
    const activeHabits = habits.filter(h => h.isActive !== false);
    const done = activeHabits.filter(h => isCompleted(h.id, today)).length;
    return { total: activeHabits.length, done };
  }, [habits, entries, today]);

  const toggleHabit = async (habitId, date) => {
    const key = `${habitId}-${date}`;
    if (toggling[key]) return;
    setToggling(prev => ({ ...prev, [key]: true }));

    const alreadyDone = isCompleted(habitId, date);

    try {
      const { data } = await axios.post("/api/habits/entries", {
        userId: user.id,
        habitId,
        date,
        completed: !alreadyDone,
      });
      if (alreadyDone) {
        setEntries(prev => prev.filter(e => !(e.habitId === habitId && e.date === date)));
      } else {
        setEntries(prev => [...prev, data.data]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setToggling(prev => ({ ...prev, [key]: false }));
    }
  };

  const handleAddHabit = async () => {
    if (!habitName.trim()) return;
    setSaving(true);
    try {
      const { data } = await axios.post("/api/habits", {
        userId: user.id,
        name: habitName.trim(),
        sortOrder: habits.length,
      });
      setHabits([...habits, data.data]);
      setShowModal(false);
      setHabitName("");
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

  const activeHabits = habits.filter(h => h.isActive !== false);

  return (
    <ModuleLayout
      title="Habit Tracker"
      callout="Log each habit to visualize your consistency. Customize habits and track daily completion."
      subpages={healthSubpages}
      actions={
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-white px-5 py-2.5 rounded-xl transition-all"
          style={{ backgroundColor: "#ff1a1a" }}
        >
          <RiAddLine className="text-lg" />
          Add Habit
        </button>
      }
    >
    <div className="space-y-6">
      {activeHabits.length > 0 ? (
        <>
          {/* Today's Progress */}
          <div className="bg-white border border-[#eee] rounded-2xl p-6 hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#111]">Today&apos;s Habits</h2>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-[#111]">{todayStats.done}</span>
                <span className="text-sm text-[#999]">/ {todayStats.total}</span>
                {todayStats.done === todayStats.total && todayStats.total > 0 && (
                  <span className="text-xs font-bold uppercase px-2 py-0.5 rounded-full bg-green-100 text-green-700 ml-2">
                    All Done
                  </span>
                )}
              </div>
            </div>
            {/* Progress bar */}
            <div className="h-2 rounded-full bg-[#f0f0f0] mb-5 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${todayStats.total > 0 ? (todayStats.done / todayStats.total) * 100 : 0}%`,
                  backgroundColor: "#22c55e",
                }}
              />
            </div>

            <div className="space-y-2">
              {activeHabits.map(habit => {
                const done = isCompleted(habit.id, today);
                const tKey = `${habit.id}-${today}`;
                return (
                  <button
                    key={habit.id}
                    onClick={() => toggleHabit(habit.id, today)}
                    disabled={toggling[tKey]}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all text-left ${
                      done
                        ? "border-green-200 bg-green-50"
                        : "border-[#eee] bg-white hover:border-[#ddd]"
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-all ${
                        done ? "bg-green-500" : "border-2 border-[#ddd]"
                      }`}
                    >
                      {done && <RiCheckLine className="text-white" size={14} />}
                    </div>
                    <span className={`text-sm font-medium ${done ? "text-green-700 line-through" : "text-[#111]"}`}>
                      {habit.name}
                    </span>
                    {toggling[tKey] && <RiLoader4Line className="animate-spin text-[#999] ml-auto" size={16} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Weekly Progress Grid */}
          <div className="bg-white border border-[#eee] rounded-2xl p-6 hover:shadow-md transition-all">
            <h2 className="text-lg font-bold text-[#111] mb-4">This Week</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="text-left text-xs font-medium text-[#999] uppercase tracking-wider pb-3 pr-4">Habit</th>
                    {weekDates.map((date, i) => (
                      <th key={date} className="text-center text-xs font-medium text-[#999] uppercase tracking-wider pb-3 px-1">
                        <div>{DAYS_OF_WEEK[i]}</div>
                        <div className="text-[10px] text-[#bbb] font-normal mt-0.5">{date.slice(8)}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {activeHabits.map(habit => (
                    <tr key={habit.id} className="border-t border-[#f5f5f5]">
                      <td className="py-2.5 pr-4 text-sm font-medium text-[#333] max-w-[140px] truncate">{habit.name}</td>
                      {weekDates.map(date => {
                        const done = isCompleted(habit.id, date);
                        const isToday = date === today;
                        const isPast = date < today;
                        return (
                          <td key={date} className="text-center py-2.5 px-1">
                            <button
                              onClick={() => toggleHabit(habit.id, date)}
                              className={`w-8 h-8 rounded-lg flex items-center justify-center mx-auto transition-all ${
                                done
                                  ? "bg-green-500"
                                  : isToday
                                  ? "border-2 border-[#ff1a1a] bg-red-50"
                                  : isPast
                                  ? "border-2 border-[#e5e5e5] bg-[#fafafa]"
                                  : "border-2 border-[#eee] bg-white"
                              }`}
                            >
                              {done && <RiCheckLine className="text-white" size={14} />}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="bg-white border border-[#eee] rounded-2xl p-8 text-center">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-emerald-50">
            <RiCheckDoubleLine className="text-3xl text-emerald-600" />
          </div>
          <p className="text-base font-semibold text-[#111]">No habits defined yet</p>
          <p className="text-sm text-[#777] mt-1 mb-6">Add your first habit to start building consistency.</p>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-white px-6 py-2.5 rounded-xl"
            style={{ backgroundColor: "#ff1a1a" }}
          >
            <RiAddLine /> Add First Habit
          </button>
        </div>
      )}

      {/* Quick Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl w-full max-w-md mx-4 p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-[#111]">Add Habit</h2>
              <button onClick={() => setShowModal(false)} className="text-[#999] hover:text-[#111]">
                <RiCloseLine size={22} />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Habit Name</label>
              <input
                type="text"
                value={habitName}
                onChange={e => setHabitName(e.target.value)}
                placeholder="e.g. Drink 2L water, Read 30 min..."
                className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors"
                onKeyDown={e => e.key === "Enter" && handleAddHabit()}
                autoFocus
              />
            </div>

            <div className="flex items-center gap-3 mt-6 pt-4 border-t border-[#f0f0f0]">
              <button
                onClick={handleAddHabit}
                disabled={saving || !habitName.trim()}
                className="flex-1 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white px-6 py-2.5 rounded-xl transition-all disabled:opacity-50"
                style={{ backgroundColor: "#ff1a1a" }}
              >
                {saving ? "Saving..." : "Add Habit"}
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
