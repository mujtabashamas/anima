"use client";

import { useState, useEffect, useMemo } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import {
  RiCapsuleLine, RiAddLine, RiCloseLine, RiLoader4Line,
  RiCheckLine, RiTimeLine, RiShieldLine, RiPriceTag3Line,
} from "react-icons/ri";
import ModuleLayout from "@/components/ModuleLayout";
import { healthSubpages } from "@/config/subpages";

const INTAKE_TIMES = [
  { value: "morning", label: "Morning", color: "#f59e0b" },
  { value: "evening", label: "Evening", color: "#6366f1" },
  { value: "with_meal", label: "With Meal", color: "#22c55e" },
];

function getIntakeLabel(value) {
  return INTAKE_TIMES.find(t => t.value === value)?.label || value || "--";
}

function getIntakeColor(value) {
  return INTAKE_TIMES.find(t => t.value === value)?.color || "#999";
}

export default function SupplementsPage() {
  const { user, fetchUser } = useAuthStore();
  const [supplements, setSupplements] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState({});
  const [form, setForm] = useState({
    name: "",
    dosage: "",
    intakeTime: "morning",
    brand: "",
    price: "",
    expiryDate: "",
  });

  useEffect(() => { if (!user) fetchUser(); }, [user, fetchUser]);

  useEffect(() => {
    if (user?.id) {
      setLoading(true);
      Promise.all([
        axios.get(`/api/supplements?userId=${user.id}`),
        axios.get(`/api/supplements/logs?userId=${user.id}`),
      ])
        .then(([supRes, logRes]) => {
          setSupplements(supRes.data.data || []);
          setLogs(logRes.data.data || []);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [user?.id]);

  const today = new Date().toISOString().split("T")[0];

  const activeSupplements = useMemo(() => {
    return supplements.filter(s => s.isActive !== false);
  }, [supplements]);

  const todayProgress = useMemo(() => {
    const todayLogs = logs.filter(l => l.date === today && l.taken);
    const takenIds = new Set(todayLogs.map(l => l.supplementId));
    return {
      taken: takenIds.size,
      total: activeSupplements.length,
      takenIds,
    };
  }, [logs, today, activeSupplements]);

  const toggleSupplement = async (supplementId) => {
    if (toggling[supplementId]) return;
    setToggling(prev => ({ ...prev, [supplementId]: true }));

    const alreadyTaken = todayProgress.takenIds.has(supplementId);

    try {
      const { data } = await axios.post("/api/supplements/logs", {
        userId: user.id,
        supplementId,
        date: today,
        taken: !alreadyTaken,
      });
      if (alreadyTaken) {
        setLogs(prev => prev.filter(l => !(l.supplementId === supplementId && l.date === today)));
      } else {
        setLogs(prev => [...prev, data.data]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setToggling(prev => ({ ...prev, [supplementId]: false }));
    }
  };

  const handleSave = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      const payload = {
        userId: user.id,
        name: form.name.trim(),
        dosage: form.dosage || null,
        intakeTime: form.intakeTime || null,
        brand: form.brand || null,
        price: form.price ? parseFloat(form.price) : null,
        expiryDate: form.expiryDate || null,
      };
      const { data } = await axios.post("/api/supplements", payload);
      setSupplements([data.data, ...supplements]);
      setShowModal(false);
      setForm({ name: "", dosage: "", intakeTime: "morning", brand: "", price: "", expiryDate: "" });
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
      title="Supplement Tracker"
      callout="Plan and manage your supplements. Track daily intake and get reminders for expiry dates."
      subpages={healthSubpages}
      actions={
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-white px-5 py-2.5 rounded-xl transition-all"
          style={{ backgroundColor: "#ff1a1a" }}
        >
          <RiAddLine className="text-lg" />
          Add Supplement
        </button>
      }
    >
    <div className="space-y-6">
      {activeSupplements.length > 0 ? (
        <>
          {/* Today's Progress */}
          <div className="bg-white border border-[#eee] rounded-2xl p-6 hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#111]">Today&apos;s Supplements</h2>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-[#111]">{todayProgress.taken}</span>
                <span className="text-sm text-[#999]">/ {todayProgress.total}</span>
                {todayProgress.taken === todayProgress.total && todayProgress.total > 0 && (
                  <span className="text-xs font-bold uppercase px-2 py-0.5 rounded-full bg-green-100 text-green-700 ml-2">
                    All Taken
                  </span>
                )}
              </div>
            </div>
            {/* Progress bar */}
            <div className="h-2 rounded-full bg-[#f0f0f0] mb-5 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${todayProgress.total > 0 ? (todayProgress.taken / todayProgress.total) * 100 : 0}%`,
                  backgroundColor: "#22c55e",
                }}
              />
            </div>

            <div className="space-y-2">
              {activeSupplements.map(sup => {
                const taken = todayProgress.takenIds.has(sup.id);
                return (
                  <button
                    key={sup.id}
                    onClick={() => toggleSupplement(sup.id)}
                    disabled={toggling[sup.id]}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all text-left ${
                      taken
                        ? "border-green-200 bg-green-50"
                        : "border-[#eee] bg-white hover:border-[#ddd]"
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-all ${
                        taken ? "bg-green-500" : "border-2 border-[#ddd]"
                      }`}
                    >
                      {taken && <RiCheckLine className="text-white" size={14} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className={`text-sm font-medium ${taken ? "text-green-700 line-through" : "text-[#111]"}`}>
                        {sup.name}
                      </span>
                      {sup.dosage && (
                        <span className="text-xs text-[#999] ml-2">{sup.dosage}</span>
                      )}
                    </div>
                    <span
                      className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: `${getIntakeColor(sup.intakeTime)}15`,
                        color: getIntakeColor(sup.intakeTime),
                      }}
                    >
                      {getIntakeLabel(sup.intakeTime)}
                    </span>
                    {toggling[sup.id] && <RiLoader4Line className="animate-spin text-[#999]" size={16} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Supplement Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeSupplements.map(sup => (
              <div key={sup.id} className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-amber-50">
                      <RiCapsuleLine className="text-amber-600" size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#111]">{sup.name}</p>
                      {sup.brand && <p className="text-xs text-[#999]">{sup.brand}</p>}
                    </div>
                  </div>
                </div>

                <div className="space-y-2 mt-3">
                  {sup.dosage && (
                    <div className="flex items-center gap-2">
                      <RiShieldLine className="text-[#bbb]" size={14} />
                      <span className="text-xs text-[#555]">Dosage: {sup.dosage}</span>
                    </div>
                  )}
                  {sup.intakeTime && (
                    <div className="flex items-center gap-2">
                      <RiTimeLine className="text-[#bbb]" size={14} />
                      <span className="text-xs text-[#555]">
                        {getIntakeLabel(sup.intakeTime)}
                      </span>
                    </div>
                  )}
                  {sup.price && (
                    <div className="flex items-center gap-2">
                      <RiPriceTag3Line className="text-[#bbb]" size={14} />
                      <span className="text-xs text-[#555]">${parseFloat(sup.price).toFixed(2)}</span>
                    </div>
                  )}
                  {sup.expiryDate && (
                    <div className="flex items-center gap-2">
                      <RiTimeLine className="text-[#bbb]" size={14} />
                      <span className={`text-xs ${new Date(sup.expiryDate) < new Date() ? "text-red-500 font-semibold" : "text-[#555]"}`}>
                        Expires: {new Date(sup.expiryDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="bg-white border border-[#eee] rounded-2xl p-8 text-center">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-amber-50">
            <RiCapsuleLine className="text-3xl text-amber-600" />
          </div>
          <p className="text-base font-semibold text-[#111]">No supplements yet</p>
          <p className="text-sm text-[#777] mt-1 mb-6">Add your first supplement to start tracking your daily stack.</p>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-white px-6 py-2.5 rounded-xl"
            style={{ backgroundColor: "#ff1a1a" }}
          >
            <RiAddLine /> Add First Supplement
          </button>
        </div>
      )}

      {/* Quick Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl w-full max-w-md mx-4 p-6 shadow-xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-[#111]">Add Supplement</h2>
              <button onClick={() => setShowModal(false)} className="text-[#999] hover:text-[#111]">
                <RiCloseLine size={22} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Vitamin D3, Omega-3..."
                  className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Dosage</label>
                <input
                  type="text"
                  value={form.dosage}
                  onChange={e => setForm({ ...form, dosage: e.target.value })}
                  placeholder="e.g. 5000 IU, 1000mg..."
                  className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-2">Intake Time</label>
                <div className="flex gap-2">
                  {INTAKE_TIMES.map(time => (
                    <button
                      key={time.value}
                      onClick={() => setForm({ ...form, intakeTime: time.value })}
                      className="flex-1 py-2.5 rounded-xl text-xs font-semibold border-2 transition-all"
                      style={{
                        borderColor: form.intakeTime === time.value ? time.color : "#e5e5e5",
                        backgroundColor: form.intakeTime === time.value ? `${time.color}15` : "white",
                        color: form.intakeTime === time.value ? time.color : "#999",
                      }}
                    >
                      {time.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Brand</label>
                <input
                  type="text"
                  value={form.brand}
                  onChange={e => setForm({ ...form, brand: e.target.value })}
                  placeholder="e.g. NOW Foods, Thorne..."
                  className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Price</label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.price}
                    onChange={e => setForm({ ...form, price: e.target.value })}
                    placeholder="$"
                    className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Expiry Date</label>
                  <input
                    type="date"
                    value={form.expiryDate}
                    onChange={e => setForm({ ...form, expiryDate: e.target.value })}
                    className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 mt-6 pt-4 border-t border-[#f0f0f0]">
              <button
                onClick={handleSave}
                disabled={saving || !form.name.trim()}
                className="flex-1 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white px-6 py-2.5 rounded-xl transition-all disabled:opacity-50"
                style={{ backgroundColor: "#ff1a1a" }}
              >
                {saving ? "Saving..." : "Save Supplement"}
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
