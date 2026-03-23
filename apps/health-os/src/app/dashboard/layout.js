import Sidebar from "@/components/Sidebar";

export default function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#f0f2f4]">
      <Sidebar />
      <main className="ml-60 min-h-screen">
        <div className="px-8 py-6">{children}</div>
      </main>
    </div>
  );
}
