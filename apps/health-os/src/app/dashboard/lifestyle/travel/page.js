"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import {
  RiMapPinLine,
  RiAddLine,
  RiCloseLine,
  RiLoader4Line,
  RiCalendarLine,
  RiFlightTakeoffLine,
  RiCheckboxCircleFill,
  RiCheckboxBlankCircleLine,
} from "react-icons/ri";

const STATUS_COLORS = {
  upcoming: { bg: "bg-blue-50", text: "text-blue-600" },
  in_progress: { bg: "bg-amber-50", text: "text-amber-600" },
  completed: { bg: "bg-emerald-50", text: "text-emerald-600" },
};

function daysBetween(start, end) {
  if (!start || !end) return null;
  const s = new Date(start);
  const e = new Date(end);
  const diff = Math.ceil((e - s) / (1000 * 60 * 60 * 24));
  return diff >= 0 ? diff + 1 : null;
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function TravelPage() {
  const { user, fetchUser } = useAuthStore();
  useEffect(() => {
    if (!user) fetchUser();
  }, [user, fetchUser]);

  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [bucketList, setBucketList] = useState([]);
  const [form, setForm] = useState({
    destination: "",
    startDate: "",
    endDate: "",
    status: "upcoming",
  });

  const loadTrips = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const { data } = await axios.get(`/api/trips?userId=${user.id}`);
      setTrips(data.data || []);
    } catch {
      setTrips([]);
    }
    // Also try to load bucket list
    try {
      const { data } = await axios.get(`/api/bucket-list?userId=${user.id}`);
      setBucketList(data.data || []);
    } catch {
      setBucketList([]);
    }
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    loadTrips();
  }, [loadTrips]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.destination.trim()) return;
    setSaving(true);
    try {
      await axios.post("/api/trips", {
        userId: user.id,
        destination: form.destination.trim(),
        startDate: form.startDate || null,
        endDate: form.endDate || null,
        status: form.status,
      });
      setForm({ destination: "", startDate: "", endDate: "", status: "upcoming" });
      setShowModal(false);
      loadTrips();
    } catch {
      // error handled silently
    } finally {
      setSaving(false);
    }
  };

  const toggleBucketItem = (id) => {
    setBucketList((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, completed: !i.completed } : i
      )
    );
  };

  const upcomingTrips = trips.filter((t) => t.status === "upcoming");
  const inProgressTrips = trips.filter((t) => t.status === "in_progress");
  const completedTrips = trips.filter((t) => t.status === "completed");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#111]">Travel Plan</h1>
          <p className="mt-1 text-sm text-[#555]">
            Plan trips, track itineraries, and manage your bucket list
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white transition-colors"
          style={{ backgroundColor: "#ff1a1a" }}
        >
          <RiAddLine className="h-4 w-4" />
          Add Trip
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <RiLoader4Line className="h-6 w-6 animate-spin text-[#999]" />
        </div>
      ) : trips.length === 0 && bucketList.length === 0 ? (
        <div className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sky-50">
              <RiMapPinLine className="h-6 w-6 text-sky-500" />
            </div>
            <p className="mt-3 text-sm font-medium text-[#111]">
              No trips planned yet
            </p>
            <p className="mt-1 text-xs text-[#999]">
              Plan your next adventure with dates, budgets, and packing lists.
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* In Progress */}
          {inProgressTrips.length > 0 && (
            <div>
              <h2 className="text-base font-bold text-[#111] mb-3">In Progress</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {inProgressTrips.map((trip) => (
                  <TripCard key={trip.id} trip={trip} />
                ))}
              </div>
            </div>
          )}

          {/* Upcoming */}
          {upcomingTrips.length > 0 && (
            <div>
              <h2 className="text-base font-bold text-[#111] mb-3">Upcoming</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {upcomingTrips.map((trip) => (
                  <TripCard key={trip.id} trip={trip} />
                ))}
              </div>
            </div>
          )}

          {/* Completed */}
          {completedTrips.length > 0 && (
            <div>
              <h2 className="text-base font-bold text-[#111] mb-3">Completed</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {completedTrips.map((trip) => (
                  <TripCard key={trip.id} trip={trip} />
                ))}
              </div>
            </div>
          )}

          {/* Bucket List */}
          {bucketList.length > 0 && (
            <div className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
              <h2 className="text-base font-bold text-[#111] mb-4">Bucket List</h2>
              <div className="space-y-2">
                {bucketList.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => toggleBucketItem(item.id)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors text-left"
                  >
                    {item.completed ? (
                      <RiCheckboxCircleFill className="h-5 w-5 text-emerald-500 flex-shrink-0" />
                    ) : (
                      <RiCheckboxBlankCircleLine className="h-5 w-5 text-[#ccc] flex-shrink-0" />
                    )}
                    <span
                      className={`text-sm ${
                        item.completed ? "text-[#999] line-through" : "text-[#111]"
                      }`}
                    >
                      {item.name}
                    </span>
                    {item.priority && (
                      <span
                        className={`ml-auto text-xs px-2 py-0.5 rounded-full ${
                          item.priority === "high"
                            ? "bg-red-50 text-red-500"
                            : item.priority === "medium"
                            ? "bg-amber-50 text-amber-500"
                            : "bg-gray-100 text-[#999]"
                        }`}
                      >
                        {item.priority}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Quick Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-[#111]">Add Trip</h2>
              <button onClick={() => setShowModal(false)} className="text-[#999] hover:text-[#555]">
                <RiCloseLine className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#555] mb-1">Destination *</label>
                <input
                  type="text"
                  value={form.destination}
                  onChange={(e) => setForm({ ...form, destination: e.target.value })}
                  className="w-full rounded-lg border border-[#eee] px-3 py-2 text-sm text-[#111] focus:outline-none focus:border-[#999]"
                  placeholder="e.g. Tokyo, Japan"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#555] mb-1">Start Date</label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    className="w-full rounded-lg border border-[#eee] px-3 py-2 text-sm text-[#111] focus:outline-none focus:border-[#999]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#555] mb-1">End Date</label>
                  <input
                    type="date"
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    className="w-full rounded-lg border border-[#eee] px-3 py-2 text-sm text-[#111] focus:outline-none focus:border-[#999]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#555] mb-1">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full rounded-lg border border-[#eee] px-3 py-2 text-sm text-[#111] focus:outline-none focus:border-[#999]"
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl py-2.5 text-sm font-medium text-white transition-colors disabled:opacity-50"
                style={{ backgroundColor: "#ff1a1a" }}
              >
                {saving ? (
                  <RiLoader4Line className="h-4 w-4 animate-spin mx-auto" />
                ) : (
                  "Add Trip"
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function TripCard({ trip }) {
  const days = daysBetween(trip.startDate, trip.endDate);
  const statusStyle = STATUS_COLORS[trip.status] || STATUS_COLORS.upcoming;

  return (
    <div className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <RiFlightTakeoffLine className="h-4.5 w-4.5 text-sky-500" />
          <h3 className="text-sm font-semibold text-[#111]">{trip.destination}</h3>
        </div>
        <span
          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${statusStyle.bg} ${statusStyle.text}`}
        >
          {trip.status.replace("_", " ")}
        </span>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#555]">
        {trip.startDate && (
          <span className="flex items-center gap-1">
            <RiCalendarLine className="h-3.5 w-3.5" />
            {formatDate(trip.startDate)}
            {trip.endDate && ` - ${formatDate(trip.endDate)}`}
          </span>
        )}
        {days && (
          <span className="inline-flex items-center rounded-full bg-sky-50 px-2 py-0.5 text-xs font-medium text-sky-600">
            {days} {days === 1 ? "day" : "days"}
          </span>
        )}
      </div>
      {trip.notes && (
        <p className="mt-2 text-xs text-[#999] line-clamp-2">{trip.notes}</p>
      )}
    </div>
  );
}
