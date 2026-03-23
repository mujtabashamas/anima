"use client";

import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/auth";
import {
  RiBodyScanLine, RiAddLine, RiScalesLine, RiHeartPulseLine,
  RiDropLine, RiFlashlightLine, RiShieldLine, RiArrowUpLine,
  RiArrowDownLine, RiTimeLine, RiSaveLine,
} from "react-icons/ri";
import axios from "axios";
import ModuleLayout from "@/components/ModuleLayout";
import { healthSubpages } from "@/config/subpages";

const FIELDS = [
  { key: "weightKg", label: "Weight", unit: "kg", icon: RiScalesLine, required: true },
  { key: "heightCm", label: "Height", unit: "cm", icon: RiBodyScanLine },
  { key: "bmi", label: "BMI", unit: "", icon: RiBodyScanLine },
  { section: "Body Fat" },
  { key: "fatPercent", label: "Fat", unit: "%", icon: RiDropLine },
  { key: "bodyFatWeightKg", label: "Body Fat Weight", unit: "kg", icon: RiDropLine },
  { key: "visceralFat", label: "Visceral Fat", unit: "", icon: RiShieldLine },
  { key: "obesityDegreePercent", label: "Obesity Degree", unit: "%", icon: RiDropLine },
  { section: "Muscle" },
  { key: "skeletalMusclePercent", label: "Skeletal Muscle Mass", unit: "%", icon: RiFlashlightLine },
  { key: "skeletalMuscleWeightKg", label: "Skeletal Muscle Weight", unit: "kg", icon: RiFlashlightLine },
  { key: "musclePercent", label: "Muscle", unit: "%", icon: RiFlashlightLine },
  { key: "muscleWeightKg", label: "Muscle Weight", unit: "kg", icon: RiFlashlightLine },
  { section: "Water & Composition" },
  { key: "waterPercent", label: "Water", unit: "%", icon: RiDropLine },
  { key: "waterWeightKg", label: "Water Weight", unit: "kg", icon: RiDropLine },
  { key: "boneMassKg", label: "Bone Mass", unit: "kg", icon: RiShieldLine },
  { key: "proteinPercent", label: "Protein", unit: "%", icon: RiHeartPulseLine },
  { section: "Metabolic" },
  { key: "metabolismKcal", label: "Metabolism", unit: "kcal", icon: RiFlashlightLine },
  { key: "bodyAge", label: "Body Age", unit: "yrs", icon: RiTimeLine },
  { key: "weightWithoutFatKg", label: "Weight Without Fat", unit: "kg", icon: RiScalesLine },
  { key: "actualAge", label: "Actual Age", unit: "yrs", icon: RiTimeLine },
];

function StatusBadge({ value, metric }) {
  if (!value || value === "") return null;
  const v = parseFloat(value);
  let status = "normal";
  let label = "Normal";

  if (metric === "bmi") {
    if (v < 18.5) { status = "low"; label = "Underweight"; }
    else if (v < 25) { status = "good"; label = "Healthy"; }
    else if (v < 30) { status = "warn"; label = "High"; }
    else { status = "bad"; label = "Obese"; }
  } else if (metric === "fatPercent") {
    if (v < 15) { status = "good"; label = "Lean"; }
    else if (v < 25) { status = "good"; label = "Healthy"; }
    else if (v < 30) { status = "warn"; label = "High"; }
    else { status = "bad"; label = "Obese"; }
  } else if (metric === "visceralFat") {
    if (v < 10) { status = "good"; label = "Healthy"; }
    else if (v < 15) { status = "warn"; label = "High"; }
    else { status = "bad"; label = "Obese"; }
  } else if (metric === "musclePercent") {
    if (v > 55) { status = "good"; label = "Perfect"; }
    else if (v > 45) { status = "good"; label = "Healthy"; }
    else { status = "warn"; label = "Low"; }
  } else if (metric === "waterPercent") {
    if (v >= 55) { status = "good"; label = "Good"; }
    else if (v >= 45) { status = "warn"; label = "Low"; }
    else { status = "bad"; label = "Low"; }
  }

  const colors = {
    good: "bg-green-100 text-green-700",
    warn: "bg-amber-100 text-amber-700",
    bad: "bg-red-100 text-red-700",
    low: "bg-blue-100 text-blue-700",
    normal: "bg-gray-100 text-gray-600",
  };

  return <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${colors[status]}`}>{label}</span>;
}

export default function BodyScanPage() {
  const { user, fetchUser } = useAuthStore();
  const [scans, setScans] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});

  useEffect(() => { if (!user) fetchUser(); }, [user, fetchUser]);

  useEffect(() => {
    if (user?.id) {
      axios.get(`/api/body-scans?userId=${user.id}`).then(r => setScans(r.data.data || []));
    }
  }, [user?.id]);

  const latest = scans[0] || null;
  const prev = scans[1] || null;

  const handleSave = async () => {
    if (!form.weightKg) return;
    setSaving(true);
    try {
      const payload = { ...form, userId: user.id, scannedAt: form.scannedAt || new Date().toISOString(), source: "manual" };
      const { data } = await axios.post("/api/body-scans", payload);
      setScans([data.data, ...scans]);
      setShowForm(false);
      setForm({});
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const getDiff = (key) => {
    if (!latest || !prev || !latest[key] || !prev[key]) return null;
    return (parseFloat(latest[key]) - parseFloat(prev[key])).toFixed(1);
  };

  return (
    <ModuleLayout
      title="Body Scan"
      callout="Track your body composition over time. Log smart scale readings to monitor weight, body fat, muscle mass, and other key metrics."
      subpages={healthSubpages}
      actions={
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-white px-5 py-2.5 rounded-xl transition-all"
          style={{ backgroundColor: "#ff1a1a" }}
        >
          <RiAddLine className="text-lg" />
          New Scan
        </button>
      }
    >
    <div className="space-y-6">
      {/* Input Form */}
      {showForm && (
        <div className="bg-white border border-[#eee] rounded-2xl p-6" style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
          <h2 className="text-lg font-bold text-[#111] mb-1">Log Body Scan</h2>
          <p className="text-sm text-[#777] mb-6">Enter your smart scale readings</p>

          <div className="mb-4">
            <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Date & Time</label>
            <input
              type="datetime-local"
              value={form.scannedAt || ""}
              onChange={e => setForm({ ...form, scannedAt: e.target.value })}
              className="w-full max-w-xs px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors"
            />
          </div>

          <div className="space-y-6">
            {FIELDS.map((f, i) => {
              if (f.section) {
                return <h3 key={i} className="text-xs font-bold text-[#999] uppercase tracking-wider pt-2 border-t border-[#f0f0f0]">{f.section}</h3>;
              }
              return (
                <div key={f.key} className="flex items-center gap-4">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "rgba(255,26,26,0.08)" }}>
                    <f.icon size={16} style={{ color: "#ff1a1a" }} />
                  </div>
                  <label className="text-sm font-medium text-[#333] w-44 flex-shrink-0">{f.label}</label>
                  <div className="flex items-center gap-2 flex-1 max-w-xs">
                    <input
                      type="number"
                      step="0.1"
                      value={form[f.key] || ""}
                      onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                      placeholder="--"
                      className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] text-right font-semibold focus:outline-none focus:border-[#ff1a1a] transition-colors"
                    />
                    {f.unit && <span className="text-xs text-[#999] w-8">{f.unit}</span>}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-3 mt-8 pt-6 border-t border-[#f0f0f0]">
            <button
              onClick={handleSave}
              disabled={saving || !form.weightKg}
              className="inline-flex items-center gap-2 text-sm font-semibold text-white px-6 py-2.5 rounded-xl transition-all disabled:opacity-50"
              style={{ backgroundColor: "#ff1a1a" }}
            >
              <RiSaveLine />
              {saving ? "Saving..." : "Save Scan"}
            </button>
            <button onClick={() => { setShowForm(false); setForm({}); }} className="text-sm text-[#777] hover:text-[#111] transition-colors px-4 py-2.5">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Latest Scan Display */}
      {latest ? (
        <>
          {/* Hero stat */}
          <div className="bg-white border border-[#eee] rounded-2xl p-6" style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs font-medium text-[#999] uppercase tracking-wider">Current Weight</p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-5xl font-bold text-[#111]">{parseFloat(latest.weightKg).toFixed(1)}</span>
                  <span className="text-lg text-[#999]">kg</span>
                </div>
                {getDiff("weightKg") && (
                  <div className={`flex items-center gap-1 mt-2 text-sm font-semibold ${parseFloat(getDiff("weightKg")) > 0 ? "text-red-500" : "text-green-500"}`}>
                    {parseFloat(getDiff("weightKg")) > 0 ? <RiArrowUpLine /> : <RiArrowDownLine />}
                    {getDiff("weightKg")} kg vs last scan
                  </div>
                )}
              </div>
              <div className="text-right">
                <p className="text-xs text-[#999]">{new Date(latest.scannedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
                <StatusBadge value={latest.bmi} metric="bmi" />
              </div>
            </div>
            {latest.bmi && (
              <div className="mt-4">
                <div className="flex justify-between text-[10px] text-[#999] mb-1">
                  <span>18.5</span><span>25</span><span>30</span><span>40</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden flex">
                  <div className="bg-blue-400" style={{ width: "25%" }} />
                  <div className="bg-green-400" style={{ width: "25%" }} />
                  <div className="bg-amber-400" style={{ width: "20%" }} />
                  <div className="bg-red-400" style={{ width: "30%" }} />
                </div>
                <div className="relative h-4">
                  <div className="absolute top-0 w-3 h-3 bg-[#111] rounded-full border-2 border-white shadow" style={{ left: `${Math.min(Math.max(((parseFloat(latest.bmi) - 15) / 25) * 100, 0), 100)}%`, transform: "translateX(-50%)" }} />
                </div>
              </div>
            )}
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[
              { label: "BMI", value: latest.bmi, metric: "bmi" },
              { label: "Fat %", value: latest.fatPercent, unit: "%", metric: "fatPercent" },
              { label: "Body Fat", value: latest.bodyFatWeightKg, unit: "kg" },
              { label: "Visceral Fat", value: latest.visceralFat, metric: "visceralFat" },
              { label: "Skeletal Muscle %", value: latest.skeletalMusclePercent, unit: "%" },
              { label: "Skeletal Muscle", value: latest.skeletalMuscleWeightKg, unit: "kg" },
              { label: "Muscle %", value: latest.musclePercent, unit: "%", metric: "musclePercent" },
              { label: "Muscle Weight", value: latest.muscleWeightKg, unit: "kg" },
              { label: "Water %", value: latest.waterPercent, unit: "%", metric: "waterPercent" },
              { label: "Water Weight", value: latest.waterWeightKg, unit: "kg" },
              { label: "Bone Mass", value: latest.boneMassKg, unit: "kg" },
              { label: "Metabolism", value: latest.metabolismKcal, unit: "kcal" },
              { label: "Protein %", value: latest.proteinPercent, unit: "%" },
              { label: "Obesity Degree", value: latest.obesityDegreePercent, unit: "%" },
              { label: "Body Age", value: latest.bodyAge, unit: "yrs" },
              { label: "Lean Weight", value: latest.weightWithoutFatKg, unit: "kg" },
            ].filter(s => s.value).map(s => (
              <div key={s.label} className="bg-white border border-[#eee] rounded-2xl p-5 hover:border-[#ddd] hover:shadow-md transition-all duration-300">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-medium text-[#999] uppercase tracking-wider">{s.label}</p>
                  <StatusBadge value={s.value} metric={s.metric} />
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-[#111]">{parseFloat(s.value).toFixed(1)}</span>
                  {s.unit && <span className="text-sm text-[#999]">{s.unit}</span>}
                </div>
                {getDiff(Object.keys(latest).find(k => latest[k] == s.value)) && (
                  <p className="text-xs text-[#aaa] mt-1">
                    {getDiff(Object.keys(latest).find(k => latest[k] == s.value)) > 0 ? "+" : ""}
                    {getDiff(Object.keys(latest).find(k => latest[k] == s.value))} vs last
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Scan History */}
          {scans.length > 1 && (
            <div className="bg-white border border-[#eee] rounded-2xl p-6">
              <h2 className="text-lg font-bold text-[#111] mb-4">Scan History</h2>
              <div className="space-y-3">
                {scans.map((scan, i) => (
                  <div key={scan.id} className={`flex items-center justify-between py-3 ${i < scans.length - 1 ? "border-b border-[#f0f0f0]" : ""}`}>
                    <div>
                      <p className="text-sm font-semibold text-[#111]">
                        {new Date(scan.scannedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </p>
                      <p className="text-xs text-[#999]">{scan.source || "manual"}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-[#111]">{parseFloat(scan.weightKg).toFixed(1)} kg</p>
                      {scan.fatPercent && <p className="text-xs text-[#999]">{parseFloat(scan.fatPercent).toFixed(1)}% fat</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : !showForm ? (
        <div className="bg-white border border-[#eee] rounded-2xl p-8 text-center">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: "rgba(255,26,26,0.08)" }}>
            <RiBodyScanLine className="text-3xl" style={{ color: "#ff1a1a" }} />
          </div>
          <p className="text-base font-semibold text-[#111]">No body scans yet</p>
          <p className="text-sm text-[#777] mt-1 mb-6">Log your first smart scale reading to start tracking your body composition.</p>
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-white px-6 py-2.5 rounded-xl"
            style={{ backgroundColor: "#ff1a1a" }}
          >
            <RiAddLine /> Log First Scan
          </button>
        </div>
      ) : null}
    </div>
    </ModuleLayout>
  );
}
