"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import ModuleLayout from "@/components/ModuleLayout";
import { productivitySubpages } from "@/config/subpages";
import {
  RiCheckboxLine, RiCheckboxCircleLine, RiAlertLine, RiFolderLine,
  RiFlagLine, RiBookOpenLine, RiArrowRightLine, RiCalendarLine,
  RiLightbulbLine, RiTimeLine,
} from "react-icons/ri";

export default function ProductivityPage() {
  const { user, fetchUser } = useAuthStore();
  const [todos, setTodos] = useState([]);
  const [projects, setProjects] = useState([]);
  const [goals, setGoals] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { if (!user) fetchUser(); }, [user, fetchUser]);

  const fetchAll = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const [todosRes, projRes, goalsRes, coursesRes] = await Promise.all([
        axios.get(`/api/todos?userId=${user.id}`),
        axios.get(`/api/projects?userId=${user.id}`),
        axios.get(`/api/goals?userId=${user.id}`),
        axios.get(`/api/courses?userId=${user.id}`),
      ]);
      setTodos(todosRes.data.data || []);
      setProjects(projRes.data.data || []);
      setGoals(goalsRes.data.data || []);
      setCourses(coursesRes.data.data || []);
    } catch (e) { console.error(e); }
    setLoading(false);
  }, [user?.id]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const today = new Date().toISOString().split("T")[0];
  const completedTodos = todos.filter(t => t.completed);
  const overdueTodos = todos.filter(t => !t.completed && t.dueBy && t.dueBy < today);
  const activeProjects = projects.filter(p => p.status === "in_progress" || p.status === "planning");
  const activeGoals = goals.filter(g => g.status === "in_progress");
  const ongoingCourses = courses.filter(c => c.status === "ongoing");
  const recentTasks = todos.slice(0, 10);

  const kpis = [
    { label: "Total Tasks", value: todos.length, unit: "tasks", icon: RiCheckboxLine, bg: "bg-blue-50", iconColor: "text-blue-600" },
    { label: "Completed", value: completedTodos.length, unit: "done", icon: RiCheckboxCircleLine, bg: "bg-green-50", iconColor: "text-green-600" },
    { label: "Overdue", value: overdueTodos.length, unit: "overdue", icon: RiAlertLine, bg: "bg-red-50", iconColor: "text-red-500" },
    { label: "Active Projects", value: activeProjects.length, unit: "active", icon: RiFolderLine, bg: "bg-purple-50", iconColor: "text-purple-600" },
    { label: "Active Goals", value: activeGoals.length, unit: "in progress", icon: RiFlagLine, bg: "bg-amber-50", iconColor: "text-amber-600" },
    { label: "Courses In Progress", value: ongoingCourses.length, unit: "ongoing", icon: RiBookOpenLine, bg: "bg-emerald-50", iconColor: "text-emerald-600" },
  ];

  const quickLinks = [
    { label: "To-Do List", href: "/dashboard/productivity/todos", icon: RiCheckboxLine },
    { label: "Projects", href: "/dashboard/productivity/projects", icon: RiFolderLine },
    { label: "Goals", href: "/dashboard/productivity/goals", icon: RiFlagLine },
    { label: "Planner", href: "/dashboard/productivity/planner", icon: RiCalendarLine },
    { label: "Learning", href: "/dashboard/productivity/learning", icon: RiBookOpenLine },
    { label: "Brain Dump", href: "/dashboard/productivity/brain-dump", icon: RiLightbulbLine },
  ];

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-[#ff1a1a] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <ModuleLayout
      title="Productivity"
      callout="Your productivity command center. Track tasks, projects, goals, and learning progress all in one place."
      subpages={productivitySubpages}
    >
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-8 h-8 rounded-lg ${kpi.bg} flex items-center justify-center`}>
                <kpi.icon className={`text-base ${kpi.iconColor}`} />
              </div>
              <span className="text-xs font-medium text-[#999] uppercase tracking-wider">{kpi.label}</span>
            </div>
            <p className="text-2xl font-bold text-[#111]">{kpi.value}</p>
            <p className="text-xs text-[#999] mt-1">{kpi.unit}</p>
          </div>
        ))}
      </div>

      {/* Recent Tasks */}
      <div className="bg-white border border-[#eee] rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-[#111]">Recent Tasks</h2>
          <Link href="/dashboard/productivity/todos" className="text-sm font-semibold text-[#ff1a1a] hover:underline">
            View All
          </Link>
        </div>
        {recentTasks.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-sm text-[#999]">No tasks yet</p>
            <Link href="/dashboard/productivity/todos" className="mt-2 inline-block text-sm font-semibold text-[#ff1a1a]">
              + Add your first task
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {recentTasks.map((task) => (
              <div key={task.id} className="flex items-center justify-between py-3 px-4 rounded-xl hover:bg-[#fafafa] transition">
                <div className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center ${task.completed ? "bg-green-500 border-green-500" : "border-[#ddd]"}`}>
                    {task.completed && <RiCheckboxCircleLine className="text-white text-xs" />}
                  </div>
                  <div>
                    <p className={`text-sm font-medium ${task.completed ? "line-through text-[#999]" : "text-[#111]"}`}>{task.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      {task.dueBy && (
                        <span className={`text-xs ${!task.completed && task.dueBy < today ? "text-red-500" : "text-[#999]"}`}>
                          Due {new Date(task.dueBy).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                        </span>
                      )}
                      {task.priority && (
                        <span className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded ${task.priority === "high" ? "bg-red-50 text-red-500" : task.priority === "mid" ? "bg-amber-50 text-amber-600" : "bg-gray-100 text-[#999]"}`}>
                          {task.priority}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                {!task.completed && task.dueBy && task.dueBy < today && (
                  <span className="text-xs font-semibold text-red-500 bg-red-50 px-2 py-1 rounded-lg">Overdue</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {quickLinks.map((link) => (
          <Link key={link.label} href={link.href} className="bg-white border border-[#eee] rounded-xl p-4 flex items-center gap-3 hover:border-[#ddd] hover:shadow-sm transition-all">
            <link.icon className="text-lg text-[#ff1a1a]" />
            <span className="text-sm font-medium text-[#111]">{link.label}</span>
            <RiArrowRightLine className="ml-auto text-[#ccc] text-sm" />
          </Link>
        ))}
      </div>
    </div>
    </ModuleLayout>
  );
}
