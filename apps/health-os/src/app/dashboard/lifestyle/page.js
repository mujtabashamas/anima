"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import ModuleLayout from "@/components/ModuleLayout";
import { lifestyleSubpages } from "@/config/subpages";
import {
  RiSparklingLine,
  RiShoppingCartLine,
  RiTShirtLine,
  RiMapPinLine,
  RiFilmLine,
  RiHome4Line,
  RiArrowRightSLine,
  RiLoader4Line,
} from "react-icons/ri";

export default function LifestylePage() {
  const { user, fetchUser } = useAuthStore();
  useEffect(() => {
    if (!user) fetchUser();
  }, [user, fetchUser]);

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    const load = async () => {
      setLoading(true);
      try {
        const [beauty, shopping, clothing, trips, watchlist] = await Promise.all([
          axios.get(`/api/beauty?userId=${user.id}`).catch(() => ({ data: { data: [] } })),
          axios.get(`/api/shopping?userId=${user.id}`).catch(() => ({ data: { data: [] } })),
          axios.get(`/api/clothing?userId=${user.id}`).catch(() => ({ data: { data: [] } })),
          axios.get(`/api/trips?userId=${user.id}`).catch(() => ({ data: { data: [] } })),
          axios.get(`/api/watchlist?userId=${user.id}`).catch(() => ({ data: { data: [] } })),
        ]);
        const shoppingItems = shopping.data.data || [];
        const tripItems = trips.data.data || [];
        const upcomingTrips = tripItems.filter(
          (t) => t.status === "upcoming" || t.status === "in_progress"
        );
        const outOfStock = shoppingItems.filter((i) => !i.inStock);
        setStats({
          beauty: (beauty.data.data || []).length,
          shoppingOutOfStock: outOfStock.length,
          wardrobe: (clothing.data.data || []).length,
          trips: upcomingTrips.length,
          watchlist: (watchlist.data.data || []).length,
        });
      } catch {
        setStats(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user?.id]);

  const statCards = [
    {
      label: "Beauty Products",
      value: stats?.beauty ?? "--",
      icon: RiSparklingLine,
      color: "text-pink-500",
      bg: "bg-pink-50",
      href: "/dashboard/lifestyle/beauty",
    },
    {
      label: "Out of Stock Items",
      value: stats?.shoppingOutOfStock ?? "--",
      icon: RiShoppingCartLine,
      color: "text-amber-500",
      bg: "bg-amber-50",
      href: "/dashboard/lifestyle/shopping",
    },
    {
      label: "Wardrobe Items",
      value: stats?.wardrobe ?? "--",
      icon: RiTShirtLine,
      color: "text-violet-500",
      bg: "bg-violet-50",
      href: "/dashboard/lifestyle/style",
    },
    {
      label: "Upcoming Trips",
      value: stats?.trips ?? "--",
      icon: RiMapPinLine,
      color: "text-sky-500",
      bg: "bg-sky-50",
      href: "/dashboard/lifestyle/travel",
    },
    {
      label: "Watchlist Items",
      value: stats?.watchlist ?? "--",
      icon: RiFilmLine,
      color: "text-red-500",
      bg: "bg-red-50",
      href: "/dashboard/lifestyle/watchlist",
    },
  ];

  const quickLinks = [
    { label: "Beauty Routine", href: "/dashboard/lifestyle/beauty", icon: RiSparklingLine, desc: "Skincare, makeup & products" },
    { label: "Cleaning Routine", href: "/dashboard/lifestyle/cleaning", icon: RiHome4Line, desc: "Daily & weekly checklists" },
    { label: "Shopping List", href: "/dashboard/lifestyle/shopping", icon: RiShoppingCartLine, desc: "Pantry & supply tracking" },
    { label: "Style & Outfits", href: "/dashboard/lifestyle/style", icon: RiTShirtLine, desc: "Wardrobe & weekly outfits" },
    { label: "Travel Plan", href: "/dashboard/lifestyle/travel", icon: RiMapPinLine, desc: "Trips & bucket list" },
    { label: "Watchlist", href: "/dashboard/lifestyle/watchlist", icon: RiFilmLine, desc: "Movies & TV shows" },
  ];

  return (
    <ModuleLayout
      title="Home & Lifestyle"
      callout="Manage your home routines, shopping, wardrobe, travel plans, and entertainment all in one place."
      subpages={lifestyleSubpages}
    >
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <RiLoader4Line className="h-6 w-6 animate-spin text-[#999]" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {statCards.map((card) => (
              <a
                key={card.label}
                href={card.href}
                className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[#555]">
                    {card.label}
                  </span>
                  <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${card.bg}`}>
                    <card.icon className={`h-[18px] w-[18px] ${card.color}`} />
                  </div>
                </div>
                <div className="mt-3">
                  <span className="text-3xl font-bold text-[#111]">
                    {card.value}
                  </span>
                </div>
              </a>
            ))}
          </div>

          <div>
            <h2 className="text-lg font-bold text-[#111] mb-4">Quick Links</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {quickLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <link.icon className="h-5 w-5 text-[#555]" />
                    <div>
                      <p className="text-sm font-semibold text-[#111]">{link.label}</p>
                      <p className="text-xs text-[#999]">{link.desc}</p>
                    </div>
                  </div>
                  <RiArrowRightSLine className="h-5 w-5 text-[#999]" />
                </a>
              ))}
            </div>
          </div>
        </>
      )}
    </ModuleLayout>
  );
}
