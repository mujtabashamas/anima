"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RiFlashlightLine } from "react-icons/ri";

/**
 * ModuleLayout — Notion-style page layout with subpages sidebar + info callout
 *
 * Usage:
 *   <ModuleLayout
 *     title="Projects"
 *     callout="Your central hub for managing and tracking projects."
 *     subpages={[
 *       { label: "To-Do List", href: "/dashboard/productivity/todos", icon: RiCheckboxCircleLine },
 *       { label: "Projects", href: "/dashboard/productivity/projects", icon: RiProjectorLine },
 *     ]}
 *     views={["In progress", "All projects", "By status", "Table"]}
 *     activeView={view}
 *     onViewChange={setView}
 *   >
 *     {children}
 *   </ModuleLayout>
 */
export default function ModuleLayout({
  title,
  callout,
  subpages = [],
  views = [],
  activeView,
  onViewChange,
  actions,
  children,
}) {
  const pathname = usePathname();

  return (
    <div className="flex gap-6 min-h-[calc(100vh-3rem)]">
      {/* Subpages Sidebar */}
      {subpages.length > 0 && (
        <div className="w-52 flex-shrink-0">
          <h3 className="text-sm font-bold text-[#111] mb-3">Subpages</h3>
          <div className="space-y-0.5">
            {subpages.map((page) => {
              const Icon = page.icon;
              const isActive = pathname === page.href;
              return (
                <Link
                  key={page.href}
                  href={page.href}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all ${
                    isActive
                      ? "bg-[#111] text-white font-medium"
                      : "text-[#555] hover:bg-[#f5f5f5] hover:text-[#111]"
                  }`}
                >
                  {Icon && <Icon className={`text-base flex-shrink-0 ${isActive ? "text-[#ff1a1a]" : "text-[#999]"}`} />}
                  {page.label}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        {/* Title */}
        <h1 className="text-2xl font-bold text-[#111] mb-4">{title}</h1>

        {/* Info Callout */}
        {callout && (
          <div className="bg-[#faf8f5] border border-[#e8e4dd] rounded-xl p-4 mb-5 flex gap-3">
            <RiFlashlightLine className="text-amber-500 text-lg flex-shrink-0 mt-0.5" />
            <p className="text-sm text-[#555] leading-relaxed">{callout}</p>
          </div>
        )}

        {/* View Toggles + Actions Row */}
        {(views.length > 0 || actions) && (
          <div className="flex items-center justify-between mb-5">
            {views.length > 0 && (
              <div className="flex items-center gap-1 bg-[#f5f5f5] rounded-xl p-1">
                {views.map((v) => (
                  <button
                    key={v}
                    onClick={() => onViewChange?.(v)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      activeView === v
                        ? "bg-white shadow-sm text-[#111]"
                        : "text-[#777] hover:text-[#555]"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            )}
            {actions && <div className="flex items-center gap-2">{actions}</div>}
          </div>
        )}

        {/* Page Content */}
        {children}
      </div>
    </div>
  );
}
