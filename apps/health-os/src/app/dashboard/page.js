"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import {
  RiMoonLine, RiRunLine, RiCapsuleLine, RiRestaurantLine,
  RiEmotionLine, RiCheckboxCircleLine, RiMoneyDollarCircleLine,
  RiExchangeDollarLine, RiCalendarCheckLine, RiListCheck2,
  RiProjectorLine, RiFlagLine, RiShoppingBagLine, RiFilmLine,
  RiMapPinLine, RiTimeLine, RiArrowRightLine, RiDatabase2Line,
  RiBodyScanLine, RiRobotLine, RiArrowUpLine, RiArrowDownLine,
  RiScalesLine, RiHeartPulseLine, RiDropLine, RiFlashlightLine,
} from "react-icons/ri";

function KPICard({ icon, title, value, subtitle, href }) {
  return (
    <Link href={href} className="bg-white border border-[#eee] rounded-2xl p-6 hover:border-[#ddd] hover:shadow-md transition-all duration-300 block">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-[#ff1a1a]">{icon}</span>
            <h3 className="text-sm font-medium text-[#666]">{title}</h3>
          </div>
          <p className="text-3xl font-bold text-[#111]">{value}</p>
          {subtitle && <p className="text-xs text-[#aaa] mt-1">{subtitle}</p>}
        </div>
      </div>
    </Link>
  );
}

function BodyStatCard({ icon, label, value, unit, status }) {
  const statusColors = {
    obese: "text-red-500", high: "text-amber-500", healthy: "text-green-500",
    perfect: "text-green-500", low: "text-blue-500", severe: "text-red-600",
  };
  return (
    <div className="bg-white border border-[#eee] rounded-2xl p-5 hover:border-[#ddd] hover:shadow-md transition-all duration-300">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-[#ff1a1a]">{icon}</span>
        <p className="text-xs font-medium text-[#999] uppercase tracking-wider">{label}</p>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-bold text-[#111]">{value}</span>
        {unit && <span className="text-sm text-[#999]">{unit}</span>}
      </div>
      {status && <p className={`text-xs font-bold uppercase mt-1 ${statusColors[status] || "text-[#999]"}`}>{status}</p>}
    </div>
  );
}

export default function DashboardPage() {
  const { user, fetchUser } = useAuthStore();
  const [latestScan, setLatestScan] = useState(null);

  useEffect(() => { if (!user) fetchUser(); }, [user, fetchUser]);

  useEffect(() => {
    if (user?.id) {
      axios.get(`/api/body-scans?userId=${user.id}`).then(r => {
        if (r.data.data?.length > 0) setLatestScan(r.data.data[0]);
      }).catch(() => {});
    }
  }, [user?.id]);

  const today = new Date();
  const greeting = today.getHours() < 12 ? "Good morning" : today.getHours() < 18 ? "Good afternoon" : "Good evening";
  const name = user?.name || "there";

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#111]">{greeting}, {name}</h1>
        <p className="text-[#555] mt-1">{today.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
      </div>

      {/* Body Scan Hero — only if data exists */}
      {latestScan && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[#111]">Body Overview</h2>
            <Link href="/dashboard/body" className="text-xs font-medium text-[#ff1a1a] hover:text-[#cc0000] flex items-center gap-1 transition-colors">
              View all scans <RiArrowRightLine className="h-3 w-3" />
            </Link>
          </div>

          {/* Weight Hero */}
          <div className="bg-white border border-[#eee] rounded-2xl p-6 mb-4 hover:shadow-md transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-[#999] uppercase tracking-wider mb-1">Current Weight</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-5xl font-bold text-[#111]">{parseFloat(latestScan.weightKg).toFixed(1)}</span>
                  <span className="text-lg text-[#999]">kg</span>
                </div>
                <p className="text-xs text-[#aaa] mt-2">
                  BMI {parseFloat(latestScan.bmi).toFixed(1)} &middot; Body Age {latestScan.bodyAge} &middot; Actual Age {latestScan.actualAge}
                </p>
              </div>
              <div className="text-right space-y-2">
                <p className="text-xs text-[#999]">{new Date(latestScan.scannedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</p>
                <span className="inline-block text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-red-100 text-red-700">
                  {latestScan.overallStatus || "obese"}
                </span>
              </div>
            </div>
          </div>

          {/* Body Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            <BodyStatCard icon={<RiBodyScanLine className="text-lg" />} label="BMI" value={parseFloat(latestScan.bmi).toFixed(1)} status="obese" />
            <BodyStatCard icon={<RiDropLine className="text-lg" />} label="Fat" value={parseFloat(latestScan.fatPercent).toFixed(1)} unit="%" status="obese" />
            <BodyStatCard icon={<RiFlashlightLine className="text-lg" />} label="Muscle" value={parseFloat(latestScan.musclePercent).toFixed(1)} unit="%" status="perfect" />
            <BodyStatCard icon={<RiDropLine className="text-lg" />} label="Water" value={parseFloat(latestScan.waterPercent).toFixed(1)} unit="%" status="low" />
            <BodyStatCard icon={<RiHeartPulseLine className="text-lg" />} label="Visceral Fat" value={parseFloat(latestScan.visceralFat).toFixed(1)} status="obese" />
            <BodyStatCard icon={<RiFlashlightLine className="text-lg" />} label="Metabolism" value={Math.round(latestScan.metabolismKcal)} unit="kcal" status="high" />
          </div>
        </div>
      )}

      {/* AI Analysis Placeholder */}
      <div className="bg-[#0f0f0f] border border-white/10 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: "rgba(255,26,26,0.15)" }}>
            <RiRobotLine className="text-xl text-[#ff1a1a]" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">AI Analysis</h2>
            <p className="text-xs text-[#666]">Powered by Claude & GPT</p>
          </div>
        </div>
        {latestScan ? (
          <div className="bg-white/5 border border-white/10 rounded-xl p-4">
            <p className="text-sm text-[#999] leading-relaxed">
              {"Based on your latest scan: You're at "}
              <span className="text-white font-semibold">{parseFloat(latestScan.weightKg).toFixed(1)}kg</span>
              {" with "}
              <span className="text-white font-semibold">{parseFloat(latestScan.fatPercent).toFixed(1)}% body fat</span>
              {" and "}
              <span className="text-white font-semibold">{parseFloat(latestScan.musclePercent).toFixed(1)}% muscle</span>
              {". Your body age is "}
              <span className="text-[#ff1a1a] font-semibold">{latestScan.bodyAge}</span>
              {" vs actual age "}
              <span className="text-green-400 font-semibold">{latestScan.actualAge}</span>
              {". Visceral fat at "}
              <span className="text-[#ff1a1a] font-semibold">{parseFloat(latestScan.visceralFat).toFixed(1)}</span>
              {" needs attention."}
            </p>
            <p className="text-xs text-[#555] mt-3 italic">Full AI analysis will be available once API keys are configured in .env</p>
          </div>
        ) : (
          <p className="text-sm text-[#666]">Log your first body scan to get personalized AI health analysis.</p>
        )}
      </div>

      {/* Time & Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Link href="/dashboard/time-blocking" className="bg-white border border-[#eee] rounded-2xl p-6 hover:border-[#ddd] hover:shadow-md transition-all duration-300 block">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-[#ff1a1a]"><RiTimeLine className="text-2xl" /></span>
            <h3 className="text-sm font-medium text-[#666]">{"Today's Schedule"}</h3>
          </div>
          <p className="text-3xl font-bold text-[#111]">--</p>
          <p className="text-xs text-[#aaa] mt-1">No schedule set &middot; Go to Time Blocking</p>
        </Link>
        <Link href="/dashboard/productivity/todos" className="bg-white border border-[#eee] rounded-2xl p-6 hover:border-[#ddd] hover:shadow-md transition-all duration-300 block">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-[#ff1a1a]"><RiListCheck2 className="text-2xl" /></span>
            <h3 className="text-sm font-medium text-[#666]">Tasks Due Today</h3>
          </div>
          <p className="text-3xl font-bold text-[#111]">--</p>
          <p className="text-xs text-[#aaa] mt-1">0 tasks due</p>
        </Link>
      </div>

      {/* Health & Wellness */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-[#111]">Health & Wellness</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <KPICard icon={<RiMoonLine className="text-2xl" />} title="Sleep" value="--" subtitle="No sleep logged" href="/dashboard/sleep" />
          <KPICard icon={<RiCheckboxCircleLine className="text-2xl" />} title="Habits" value="--" subtitle="No habits tracked today" href="/dashboard/habits" />
          <KPICard icon={<RiEmotionLine className="text-2xl" />} title="Mood" value="--" subtitle="Not recorded today" href="/dashboard/mood" />
          <KPICard icon={<RiRunLine className="text-2xl" />} title="Workout" value="--" subtitle="No workout logged" href="/dashboard/training" />
          <KPICard icon={<RiCapsuleLine className="text-2xl" />} title="Supplements" value="--" subtitle="Not taken today" href="/dashboard/supplements" />
          <KPICard icon={<RiRestaurantLine className="text-2xl" />} title="Meals" value="--" subtitle="No meals planned" href="/dashboard/meals" />
        </div>
      </div>

      {/* Finance */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-[#111]">Finance</h2>
          <Link href="/dashboard/finance" className="text-xs font-medium text-[#ff1a1a] hover:text-[#cc0000] flex items-center gap-1"><span>View all</span><RiArrowRightLine className="h-3 w-3" /></Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <KPICard icon={<RiMoneyDollarCircleLine className="text-2xl" />} title="Net Worth" value="--" subtitle="Assets $0 / Liabilities $0" href="/dashboard/finance/accounts" />
          <KPICard icon={<RiExchangeDollarLine className="text-2xl" />} title="This Month" value="--" subtitle="Earned $0 / Spent $0" href="/dashboard/finance/transactions" />
          <KPICard icon={<RiCalendarCheckLine className="text-2xl" />} title="Bills Due" value="0" subtitle="No bills due this week" href="/dashboard/finance/bills" />
        </div>
      </div>

      {/* Productivity */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-[#111]">Productivity</h2>
          <Link href="/dashboard/productivity" className="text-xs font-medium text-[#ff1a1a] hover:text-[#cc0000] flex items-center gap-1"><span>View all</span><RiArrowRightLine className="h-3 w-3" /></Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard icon={<RiListCheck2 className="text-2xl" />} title="Tasks" value="--" subtitle="0 assigned this week" href="/dashboard/productivity/todos" />
          <KPICard icon={<RiProjectorLine className="text-2xl" />} title="Projects" value="--" subtitle="0 in progress" href="/dashboard/productivity/projects" />
          <KPICard icon={<RiFlagLine className="text-2xl" />} title="Goals" value="--" subtitle="0 active goals" href="/dashboard/productivity/goals" />
          <KPICard icon={<RiTimeLine className="text-2xl" />} title="Free Time" value="--" subtitle="Calculate from schedule" href="/dashboard/time-blocking" />
        </div>
      </div>

      {/* Quick Access */}
      <div>
        <h2 className="text-lg font-semibold text-[#111] mb-4">Quick Access</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link href="/dashboard/knowledge-base" className="bg-[#fafafa] border border-[#eee] rounded-xl p-6 hover:shadow-md hover:border-[#ddd] transition-all duration-300 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl" style={{ backgroundColor: "rgba(255,26,26,0.08)" }}>
              <RiDatabase2Line className="text-2xl text-[#ff1a1a]" />
            </div>
            <div>
              <h3 className="font-semibold text-[#111]">Knowledge Base</h3>
              <p className="text-sm text-[#777] mt-0.5">Upload files and chat with your data</p>
            </div>
            <RiArrowRightLine className="ml-auto text-[#ccc]" />
          </Link>
          <Link href="/dashboard/body" className="bg-[#fafafa] border border-[#eee] rounded-xl p-6 hover:shadow-md hover:border-[#ddd] transition-all duration-300 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl" style={{ backgroundColor: "rgba(255,26,26,0.08)" }}>
              <RiBodyScanLine className="text-2xl text-[#ff1a1a]" />
            </div>
            <div>
              <h3 className="font-semibold text-[#111]">Body Scan</h3>
              <p className="text-sm text-[#777] mt-0.5">Log smart scale readings and track composition</p>
            </div>
            <RiArrowRightLine className="ml-auto text-[#ccc]" />
          </Link>
        </div>
      </div>
    </div>
  );
}
