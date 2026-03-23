"use client";

import { useState, useEffect, useMemo } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import {
  RiMoonLine, RiAddLine, RiTimeLine, RiZzzLine,
  RiSunLine, RiStarLine, RiCloseLine, RiLoader4Line,
} from "react-icons/ri";
import ModuleLayout from "@/components/ModuleLayout";
import { healthSubpages } from "@/config/subpages";

const QUALITY_LABELS = ["", "Awful", "Poor", "Fair", "Good", "Great"];
const QUALITY_COLORS = ["", "#ef4444", "#f97316", "#eab308", "#22c55e", "#10b981"];

function minutesToHM(m) {
  if (!m) return "--";
  const h = Math.floor(m / 60);
  const min = m % 60;
  return `${h}h ${min}m`;
}

function formatTime(ts) {
  if (!ts) return "--";
  const d = new Date(ts);
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
}

export default function SleepPage() {
  const { user, fetchUser } = useAuthStore();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    dateRecorded: new Date().toISOString().split("T")[0],
    bedtime: "",
    wakeTime: "",
    sleepQualityRating: 3,
    notes: "",
  });

  useEffect(() => { if (!user) fetchUser(); }, [user, fetchUser]);

  useEffect(() => {
    if (user?.id) {
      setLoading(true);
      axios.get(`/api/sleep?userId=${user.id}`)
        .then(r => setLogs(r.data.data || []))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [user?.id]);

  const kpis = useMemo(() => {
    if (!logs.length) return null;
    const recent = logs.slice(0, 30);
    const avgMinutes = Math.round(recent.reduce((s, l) => s + (l.sleepMinutes || 0), 0) / recent.length);
    const withQuality = recent.filter(l => l.sleepQualityRating);
    const avgQuality = withQuality.length ? (withQuality.reduce((s, l) => s + l.sleepQualityRating, 0) / withQuality.length).toFixed(1) : null;

    const bedtimes = recent.filter(l => l.bedtime).map(l => {
      const d = new Date(l.bedtime);
      let mins = d.getHours() * 60 + d.getMinutes();
      if (mins < 720) mins += 1440;
      return mins;
    });
    const avgBedtimeMins = bedtimes.length ? Math.round(bedtimes.reduce((a, b) => a + b, 0) / bedtimes.length) % 1440 : null;

    const wakes = recent.filter(l => l.wakeTime).map(l => {
      const d = new Date(l.wakeTime);
      return d.getHours() * 60 + d.getMinutes();
    });
    const avgWakeMins = wakes.length ? Math.round(wakes.reduce((a, b) => a + b, 0) / wakes.length) : null;

    const fmtMins = (m) => {
      if (m === null) return "--";
      const h = Math.floor(m / 60);
      const min = m % 60;
      const ampm = h >= 12 ? "PM" : "AM";
      const h12 = h % 12 || 12;
      return `${h12}:${String(min).padStart(2, "0")} ${ampm}`;
    };

    return {
      avgDuration: minutesToHM(avgMinutes),
      avgBedtime: fmtMins(avgBedtimeMins),
      avgWakeTime: fmtMins(avgWakeMins),
      avgQuality,
      totalLogs: logs.length,
    };
  }, [logs]);

  const last7Days = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const log = logs.find(l => l.dateRecorded === dateStr);
      days.push({
        label: d.toLocaleDateString("en-US", { weekday: "short" }),
        date: dateStr,
        hours: log ? (log.sleepMinutes / 60).toFixed(1) : 0,
        quality: log?.sleepQualityRating || 0,
      });
    }
    return days;
  }, [logs]);

  const handleSave = async () => {
    if (!form.bedtime || !form.wakeTime) return;
    setSaving(true);
    try {
      const bedDt = new Date(`${form.dateRecorded}T${form.bedtime}`);
      const wakeDt = new Date(`${form.dateRecorded}T${form.wakeTime}`);
      if (wakeDt <= bedDt) wakeDt.setDate(wakeDt.getDate() + 1);
      const sleepMinutes = Math.round((wakeDt - bedDt) / 60000);

      const payload = {
        userId: user.id,
        dateRecorded: form.dateRecorded,
        bedtime: bedDt.toISOString(),
        wakeTime: wakeDt.toISOString(),
        sleepMinutes,
        sleepQualityRating: parseInt(form.sleepQualityRating),
        notes: form.notes || null,
      };
      const { data } = await axios.post("/api/sleep", payload);
      setLogs([data.data, ...logs]);
      setShowModal(false);
      setForm({
        dateRecorded: new Date().toISOString().split("T")[0],
        bedtime: "",
        wakeTime: "",
        sleepQualityRating: 3,
        notes: "",
      });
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
      title="Sleep Tracker"
      callout="Track your sleep patterns and quality. Log bedtime, wake time, and rate your sleep to identify trends."
      subpages={healthSubpages}
      actions={
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-white px-5 py-2.5 rounded-xl transition-all"
          style={{ backgroundColor: "#ff1a1a" }}
        >
          <RiAddLine className="text-lg" />
          Log Sleep
        </button>
      }
    >
    <div className="space-y-6">
      {/* KPI Cards */}
      {kpis && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-indigo-50">
                <RiMoonLine className="text-indigo-600" size={18} />
              </div>
              <span className="text-xs font-medium text-[#999] uppercase tracking-wider">Avg Duration</span>
            </div>
            <p className="text-2xl font-bold text-[#111]">{kpis.avgDuration}</p>
          </div>
          <div className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-purple-50">
                <RiZzzLine className="text-purple-600" size={18} />
              </div>
              <span className="text-xs font-medium text-[#999] uppercase tracking-wider">Avg Bedtime</span>
            </div>
            <p className="text-2xl font-bold text-[#111]">{kpis.avgBedtime}</p>
          </div>
          <div className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-amber-50">
                <RiSunLine className="text-amber-600" size={18} />
              </div>
              <span className="text-xs font-medium text-[#999] uppercase tracking-wider">Avg Wake</span>
            </div>
            <p className="text-2xl font-bold text-[#111]">{kpis.avgWakeTime}</p>
          </div>
          <div className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-green-50">
                <RiStarLine className="text-green-600" size={18} />
              </div>
              <span className="text-xs font-medium text-[#999] uppercase tracking-wider">Avg Quality</span>
            </div>
            <p className="text-2xl font-bold text-[#111]">{kpis.avgQuality ? `${kpis.avgQuality}/5` : "--"}</p>
          </div>
          <div className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-blue-50">
                <RiTimeLine className="text-blue-600" size={18} />
              </div>
              <span className="text-xs font-medium text-[#999] uppercase tracking-wider">Total Logs</span>
            </div>
            <p className="text-2xl font-bold text-[#111]">{kpis.totalLogs}</p>
          </div>
        </div>
      )}

      {/* Last 7 Days Bar Chart */}
      <div className="bg-white border border-[#eee] rounded-2xl p-6 hover:shadow-md transition-all">
        <h2 className="text-lg font-bold text-[#111] mb-4">Last 7 Days</h2>
        <div className="space-y-3">
          {last7Days.map((day) => (
            <div key={day.date} className="flex items-center gap-3">
              <span className="text-xs font-medium text-[#999] w-10 shrink-0">{day.label}</span>
              <div className="flex-1 h-7 bg-[#f5f5f5] rounded-lg overflow-hidden relative">
                <div
                  className="h-full rounded-lg transition-all duration-500"
                  style={{
                    width: `${Math.min((parseFloat(day.hours) / 10) * 100, 100)}%`,
                    backgroundColor: parseFloat(day.hours) >= 7 ? "#22c55e" : parseFloat(day.hours) >= 5 ? "#eab308" : parseFloat(day.hours) > 0 ? "#ef4444" : "#e5e5e5",
                  }}
                />
                {parseFloat(day.hours) > 0 && (
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#555]">
                    {day.hours}h
                  </span>
                )}
              </div>
              {day.quality > 0 && (
                <span
                  className="text-xs font-bold px-2 py-0.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: `${QUALITY_COLORS[day.quality]}20`,
                    color: QUALITY_COLORS[day.quality],
                  }}
                >
                  {QUALITY_LABELS[day.quality]}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Recent Sleep Logs */}
      {logs.length > 0 ? (
        <div className="bg-white border border-[#eee] rounded-2xl p-6 hover:shadow-md transition-all">
          <h2 className="text-lg font-bold text-[#111] mb-4">Recent Logs</h2>
          <div className="space-y-1">
            {logs.slice(0, 15).map((log, i) => (
              <div key={log.id} className={`flex items-center justify-between py-3 ${i < Math.min(logs.length, 15) - 1 ? "border-b border-[#f0f0f0]" : ""}`}>
                <div>
                  <p className="text-sm font-semibold text-[#111]">
                    {new Date(log.dateRecorded).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                  </p>
                  <p className="text-xs text-[#999] mt-0.5">
                    {formatTime(log.bedtime)} - {formatTime(log.wakeTime)}
                  </p>
                </div>
                <div className="text-right flex items-center gap-3">
                  <div>
                    <p className="text-sm font-bold text-[#111]">{minutesToHM(log.sleepMinutes)}</p>
                    {log.sleepQualityRating && (
                      <p className="text-xs mt-0.5" style={{ color: QUALITY_COLORS[log.sleepQualityRating] }}>
                        {QUALITY_LABELS[log.sleepQualityRating]}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#eee] rounded-2xl p-8 text-center">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-indigo-50">
            <RiMoonLine className="text-3xl text-indigo-600" />
          </div>
          <p className="text-base font-semibold text-[#111]">No sleep logs yet</p>
          <p className="text-sm text-[#777] mt-1 mb-6">Log your first night of sleep to start tracking your patterns.</p>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-white px-6 py-2.5 rounded-xl"
            style={{ backgroundColor: "#ff1a1a" }}
          >
            <RiAddLine /> Log First Sleep
          </button>
        </div>
      )}

      {/* Quick Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl w-full max-w-md mx-4 p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-[#111]">Log Sleep</h2>
              <button onClick={() => setShowModal(false)} className="text-[#999] hover:text-[#111]">
                <RiCloseLine size={22} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Date</label>
                <input
                  type="date"
                  value={form.dateRecorded}
                  onChange={e => setForm({ ...form, dateRecorded: e.target.value })}
                  className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Bedtime</label>
                  <input
                    type="time"
                    value={form.bedtime}
                    onChange={e => setForm({ ...form, bedtime: e.target.value })}
                    className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Wake Time</label>
                  <input
                    type="time"
                    value={form.wakeTime}
                    onChange={e => setForm({ ...form, wakeTime: e.target.value })}
                    className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-2">Sleep Quality</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(n => (
                    <button
                      key={n}
                      onClick={() => setForm({ ...form, sleepQualityRating: n })}
                      className="flex-1 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all"
                      style={{
                        borderColor: form.sleepQualityRating === n ? QUALITY_COLORS[n] : "#e5e5e5",
                        backgroundColor: form.sleepQualityRating === n ? `${QUALITY_COLORS[n]}15` : "white",
                        color: form.sleepQualityRating === n ? QUALITY_COLORS[n] : "#999",
                      }}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <div className="flex justify-between text-[10px] text-[#999] mt-1 px-1">
                  <span>Awful</span>
                  <span>Great</span>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Notes</label>
                <textarea
                  value={form.notes}
                  onChange={e => setForm({ ...form, notes: e.target.value })}
                  rows={2}
                  placeholder="Any notes about your sleep..."
                  className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors resize-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 mt-6 pt-4 border-t border-[#f0f0f0]">
              <button
                onClick={handleSave}
                disabled={saving || !form.bedtime || !form.wakeTime}
                className="flex-1 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white px-6 py-2.5 rounded-xl transition-all disabled:opacity-50"
                style={{ backgroundColor: "#ff1a1a" }}
              >
                {saving ? "Saving..." : "Save"}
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
