"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuthStore } from "@/store/auth";
import {
  RiDashboardLine,
  RiHeartPulseLine,
  RiMoonLine,
  RiRunLine,
  RiCapsuleLine,
  RiRestaurantLine,
  RiEmotionLine,
  RiCheckboxCircleLine,
  RiBodyScanLine,
  RiMoneyDollarCircleLine,
  RiBankLine,
  RiExchangeDollarLine,
  RiCalendarCheckLine,
  RiFileListLine,
  RiWalletLine,
  RiShoppingCartLine,
  RiListCheck2,
  RiProjectorLine,
  RiFlagLine,
  RiCalendarLine,
  RiBookOpenLine,
  RiLightbulbLine,
  RiScissorsLine,
  RiHomeSmileLine,
  RiShoppingBagLine,
  RiTShirtLine,
  RiMapPinLine,
  RiFilmLine,
  RiTimeLine,
  RiSettings4Line,
  RiArrowDownSLine,
  RiArrowUpSLine,
  RiRobotLine,
  RiDatabase2Line,
  RiLogoutBoxRLine,
} from "react-icons/ri";

const navigation = [
  { label: "Dashboard", href: "/dashboard", icon: RiDashboardLine },

  // Health & Wellness
  { section: "Health & Wellness", href: "/dashboard/body" },
  { label: "Body Scan", href: "/dashboard/body", icon: RiBodyScanLine },
  { label: "Sleep Tracker", href: "/dashboard/sleep", icon: RiMoonLine },
  { label: "Habit Tracker", href: "/dashboard/habits", icon: RiCheckboxCircleLine },
  { label: "Meal Planner", href: "/dashboard/meals", icon: RiRestaurantLine },
  { label: "Mood Tracker", href: "/dashboard/mood", icon: RiEmotionLine },
  { label: "Supplements", href: "/dashboard/supplements", icon: RiCapsuleLine },
  { label: "Workouts", href: "/dashboard/training", icon: RiRunLine },

  // Finance
  { section: "Finance", href: "/dashboard/finance" },
  { label: "Overview", href: "/dashboard/finance", icon: RiMoneyDollarCircleLine },
  { label: "Accounts", href: "/dashboard/finance/accounts", icon: RiBankLine },
  { label: "Transactions", href: "/dashboard/finance/transactions", icon: RiExchangeDollarLine },
  { label: "Budgeting", href: "/dashboard/finance/budgeting", icon: RiWalletLine },
  { label: "Bills", href: "/dashboard/finance/bills", icon: RiCalendarCheckLine },
  { label: "Subscriptions", href: "/dashboard/finance/subscriptions", icon: RiFileListLine },
  { label: "Wishlist", href: "/dashboard/finance/wishlist", icon: RiShoppingCartLine },

  // Productivity
  { section: "Productivity", href: "/dashboard/productivity" },
  { label: "Overview", href: "/dashboard/productivity", icon: RiListCheck2 },
  { label: "To-Do List", href: "/dashboard/productivity/todos", icon: RiCheckboxCircleLine },
  { label: "Projects", href: "/dashboard/productivity/projects", icon: RiProjectorLine },
  { label: "Goals", href: "/dashboard/productivity/goals", icon: RiFlagLine },
  { label: "Planner", href: "/dashboard/productivity/planner", icon: RiCalendarLine },
  { label: "Learning", href: "/dashboard/productivity/learning", icon: RiBookOpenLine },
  { label: "Brain Dump", href: "/dashboard/productivity/brain-dump", icon: RiLightbulbLine },

  // Home & Lifestyle
  { section: "Home & Lifestyle", href: "/dashboard/lifestyle" },
  { label: "Overview", href: "/dashboard/lifestyle", icon: RiHomeSmileLine },
  { label: "Beauty", href: "/dashboard/lifestyle/beauty", icon: RiScissorsLine },
  { label: "Cleaning", href: "/dashboard/lifestyle/cleaning", icon: RiHomeSmileLine },
  { label: "Shopping", href: "/dashboard/lifestyle/shopping", icon: RiShoppingBagLine },
  { label: "Style & Outfits", href: "/dashboard/lifestyle/style", icon: RiTShirtLine },
  { label: "Travel", href: "/dashboard/lifestyle/travel", icon: RiMapPinLine },
  { label: "Watchlist", href: "/dashboard/lifestyle/watchlist", icon: RiFilmLine },

  // Tools
  { section: "Tools" },
  { label: "Knowledge Base", href: "/dashboard/knowledge-base", icon: RiDatabase2Line },
  { label: "Time Blocking", href: "/dashboard/time-blocking", icon: RiTimeLine },
  { label: "AI Advisor", href: "/dashboard/ai", icon: RiRobotLine },

  // System
  { section: "System" },
  { label: "Settings", href: "/dashboard/settings", icon: RiSettings4Line },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [collapsedSections, setCollapsedSections] = useState({});

  const toggleSection = (section) => {
    setCollapsedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  // Group items by section
  let currentSection = null;

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-60 bg-[#111] border-r border-[#1a1a1a] flex flex-col">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 h-14 flex-shrink-0 border-b border-white/5">
        <div className="w-8 h-8 rounded-lg overflow-hidden bg-white flex-shrink-0">
          <Image src="/logo.png" alt="ACME" width={32} height={32} className="w-full h-full object-contain p-0.5" />
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-sm font-bold tracking-wide">
            <span style={{ color: "#ff1a1a" }}>AI</span>
            <span className="text-white">OVIX</span>
          </span>
          <span className="text-[11px] font-semibold text-white/30 tracking-wider">ANIMA</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5 scrollbar-hide" style={{ paddingBottom: "4rem" }}>
        {navigation.map((item, index) => {
          // Section header
          if (item.section) {
            currentSection = item.section;
            const isCollapsed = collapsedSections[item.section];
            return (
              <div
                key={item.section}
                className="flex items-center justify-between w-full px-3 pt-5 pb-1 group"
              >
                {item.href ? (
                  <Link href={item.href} className="text-[11px] font-semibold text-white/25 uppercase tracking-wider hover:text-white/50 transition-colors">
                    {item.section}
                  </Link>
                ) : (
                  <p className="text-[11px] font-semibold text-white/25 uppercase tracking-wider">
                    {item.section}
                  </p>
                )}
                <button onClick={() => toggleSection(item.section)} className="p-0.5">
                  {isCollapsed ? (
                    <RiArrowDownSLine className="text-white/20 text-sm" />
                  ) : (
                    <RiArrowUpSLine className="text-white/20 text-sm opacity-0 group-hover:opacity-100 transition-opacity" />
                  )}
                </button>
              </div>
            );
          }

          // Skip items in collapsed sections
          if (currentSection && collapsedSections[currentSection] && item.href !== "/dashboard") {
            return null;
          }

          const Icon = item.icon;
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname === item.href || pathname.startsWith(item.href + "/");

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group relative flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 ${
                isActive
                  ? "bg-white/10"
                  : "hover:bg-white/5"
              }`}
            >
              {/* Active indicator */}
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-[#ff1a1a] rounded-r-full" />
              )}

              <Icon
                className={`text-lg flex-shrink-0 transition-colors duration-200 ${
                  isActive ? "text-white" : "text-white/50 group-hover:text-white/80"
                }`}
              />
              <span
                className={`text-[13px] font-medium transition-colors duration-200 ${
                  isActive ? "text-white" : "text-white/60 group-hover:text-white"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="flex-shrink-0 border-t border-white/5 px-3 py-3">
        <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/5 transition-colors">
          <div className="w-8 h-8 rounded-lg bg-[#ff1a1a]/20 flex items-center justify-center text-xs font-bold text-[#ff1a1a] flex-shrink-0">
            {user?.name?.charAt(0).toUpperCase() || "M"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.name || "Developer"}</p>
            <p className="text-[11px] text-white/30 truncate">{user?.email || "Personal"}</p>
          </div>
          <button
            onClick={handleLogout}
            title="Log out"
            className="p-1.5 rounded-lg text-white/30 hover:text-[#ff1a1a] hover:bg-white/5 transition-all"
          >
            <RiLogoutBoxRLine className="text-base" />
          </button>
        </div>
      </div>
    </aside>
  );
}
