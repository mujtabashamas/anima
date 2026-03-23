"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import {
  RiArrowUpLine, RiArrowDownLine, RiArrowLeftSLine, RiArrowRightSLine,
  RiAddLine, RiExchangeDollarLine, RiBankLine, RiCalendarCheckLine,
  RiWalletLine, RiFileListLine, RiShoppingCartLine, RiArrowRightLine,
} from "react-icons/ri";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function fmt(amount) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount || 0);
}
function fmtFull(amount) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount || 0);
}

export default function FinancePage() {
  const { user, fetchUser } = useAuthStore();
  const [transactions, setTransactions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState(new Date().getFullYear());
  const [view, setView] = useState("year");
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState({ name: "", amount: "", type: "expense", date: new Date().toISOString().split("T")[0] });
  const [saving, setSaving] = useState(false);

  useEffect(() => { if (!user) fetchUser(); }, [user, fetchUser]);

  const fetchAll = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const [txRes, accRes, subRes] = await Promise.all([
        axios.get(`/api/transactions?userId=${user.id}`),
        axios.get(`/api/accounts?userId=${user.id}`),
        axios.get(`/api/subscriptions?userId=${user.id}`),
      ]);
      setTransactions(txRes.data.data || []);
      setAccounts(accRes.data.data || []);
      setSubscriptions(subRes.data.data || []);
    } catch (e) { console.error(e); }
    setLoading(false);
  }, [user?.id]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const monthly = MONTHS.map((m, i) => {
    const monthTxs = transactions.filter(t => { const d = new Date(t.date); return d.getFullYear() === year && d.getMonth() === i; });
    const income = monthTxs.filter(t => t.type === "income").reduce((s, t) => s + parseFloat(t.amount || 0), 0);
    const expense = monthTxs.filter(t => t.type === "expense").reduce((s, t) => s + parseFloat(t.amount || 0), 0);
    return { month: m, income, expense, net: income - expense, count: monthTxs.length };
  });

  const yearTotal = { income: monthly.reduce((s, m) => s + m.income, 0), expense: monthly.reduce((s, m) => s + m.expense, 0) };
  yearTotal.net = yearTotal.income - yearTotal.expense;

  const monthData = monthly[selectedMonth];
  const maxVal = Math.max(...monthly.map(m => Math.max(m.income, m.expense)), 1);
  const totalAssets = accounts.filter(a => a.type === "assets").reduce((s, a) => s + parseFloat(a.startingBalance || 0), 0);
  const totalLiabilities = accounts.filter(a => a.type === "liabilities").reduce((s, a) => s + Math.abs(parseFloat(a.startingBalance || 0)), 0);
  const monthlySubs = subscriptions.filter(s => s.status === "active").reduce((s, sub) => s + parseFloat(sub.amount || 0), 0);
  const recentTxs = transactions.slice(0, 8);

  const handleAddTransaction = async () => {
    if (!addForm.name || !addForm.amount) return;
    setSaving(true);
    try {
      await axios.post("/api/transactions", { userId: user.id, ...addForm, amount: parseFloat(addForm.amount) });
      setShowAdd(false);
      setAddForm({ name: "", amount: "", type: "expense", date: new Date().toISOString().split("T")[0] });
      fetchAll();
    } catch (e) { console.error(e); }
    setSaving(false);
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-[#ff1a1a] border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#111]">Finance</h1>
          <p className="text-[#555] mt-1">Track income, expenses, savings, and net worth</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-white border border-[#eee] rounded-xl px-1 py-1">
            <button onClick={() => setYear(y => y - 1)} className="p-1.5 rounded-lg hover:bg-[#f5f5f5] transition"><RiArrowLeftSLine className="text-lg text-[#555]" /></button>
            <span className="text-sm font-bold text-[#111] min-w-[50px] text-center">{year}</span>
            <button onClick={() => setYear(y => y + 1)} disabled={year >= currentYear} className="p-1.5 rounded-lg hover:bg-[#f5f5f5] transition disabled:opacity-30"><RiArrowRightSLine className="text-lg text-[#555]" /></button>
          </div>
          <button onClick={() => setShowAdd(true)} className="inline-flex items-center gap-2 text-sm font-semibold text-white px-5 py-2.5 rounded-xl" style={{ backgroundColor: "#ff1a1a" }}>
            <RiAddLine className="text-lg" /> Add Transaction
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { icon: <RiArrowUpLine className="text-green-600" />, bg: "bg-green-50", label: `${view === "year" ? "Year" : MONTHS_FULL[selectedMonth]} Income`, value: fmt(view === "year" ? yearTotal.income : monthData.income), color: "text-[#111]" },
          { icon: <RiArrowDownLine className="text-red-500" />, bg: "bg-red-50", label: `${view === "year" ? "Year" : MONTHS_FULL[selectedMonth]} Expenses`, value: fmt(view === "year" ? yearTotal.expense : monthData.expense), color: "text-[#111]" },
          { icon: <RiWalletLine className="text-blue-600" />, bg: "bg-blue-50", label: "Net", value: fmt(view === "year" ? yearTotal.net : monthData.net), color: (view === "year" ? yearTotal.net : monthData.net) >= 0 ? "text-green-600" : "text-red-500" },
          { icon: <RiBankLine className="text-purple-600" />, bg: "bg-purple-50", label: "Net Worth", value: fmt(totalAssets - totalLiabilities), color: "text-[#111]", sub: `Assets ${fmt(totalAssets)}` },
          { icon: <RiFileListLine className="text-amber-600" />, bg: "bg-amber-50", label: "Subscriptions", value: `${fmt(monthlySubs)}/mo`, color: "text-[#111]", sub: `${subscriptions.filter(s => s.status === "active").length} active` },
        ].map((c, i) => (
          <div key={i} className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-8 h-8 rounded-lg ${c.bg} flex items-center justify-center`}>{c.icon}</div>
              <span className="text-xs font-medium text-[#999] uppercase tracking-wider">{c.label}</span>
            </div>
            <p className={`text-2xl font-bold ${c.color}`}>{c.value}</p>
            {c.sub && <p className="text-xs text-[#999] mt-1">{c.sub}</p>}
          </div>
        ))}
      </div>

      {/* View Toggle */}
      <div className="flex items-center gap-2">
        <div className="flex gap-1 p-1 rounded-xl bg-[#f5f5f5]">
          <button onClick={() => setView("year")} className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${view === "year" ? "bg-white shadow-sm text-[#111]" : "text-[#777]"}`}>Yearly</button>
          <button onClick={() => setView("month")} className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${view === "month" ? "bg-white shadow-sm text-[#111]" : "text-[#777]"}`}>Monthly</button>
        </div>
        {view === "month" && (
          <div className="flex items-center gap-1 ml-2">
            <button onClick={() => setSelectedMonth(m => Math.max(0, m - 1))} className="p-1 rounded hover:bg-[#f5f5f5]"><RiArrowLeftSLine /></button>
            <span className="text-sm font-semibold text-[#111] min-w-[90px] text-center">{MONTHS_FULL[selectedMonth]}</span>
            <button onClick={() => setSelectedMonth(m => Math.min(11, m + 1))} className="p-1 rounded hover:bg-[#f5f5f5]"><RiArrowRightSLine /></button>
          </div>
        )}
      </div>

      {view === "year" ? (
        <>
          {/* Bar Chart */}
          <div className="bg-white border border-[#eee] rounded-2xl p-6">
            <h2 className="text-lg font-bold text-[#111] mb-6">Monthly Breakdown — {year}</h2>
            <div className="flex items-end gap-2 h-52">
              {monthly.map((m, i) => {
                const incH = maxVal > 0 ? (m.income / maxVal) * 100 : 0;
                const expH = maxVal > 0 ? (m.expense / maxVal) * 100 : 0;
                const isCurrent = year === currentYear && i === currentMonth;
                return (
                  <button key={m.month} onClick={() => { setSelectedMonth(i); setView("month"); }}
                    className={`flex-1 flex flex-col items-center gap-1 group cursor-pointer rounded-lg p-1 transition ${isCurrent ? "bg-[#f5f5f5]" : "hover:bg-[#fafafa]"}`}>
                    <div className="flex gap-[2px] items-end h-40 w-full">
                      <div className="flex-1 bg-green-400 rounded-t-sm transition-all group-hover:bg-green-500 min-h-[2px]" style={{ height: `${Math.max(incH, 1)}%` }} title={`Income: ${fmtFull(m.income)}`} />
                      <div className="flex-1 bg-red-400 rounded-t-sm transition-all group-hover:bg-red-500 min-h-[2px]" style={{ height: `${Math.max(expH, 1)}%` }} title={`Expense: ${fmtFull(m.expense)}`} />
                    </div>
                    <span className={`text-[10px] font-medium ${isCurrent ? "text-[#111]" : "text-[#999]"}`}>{m.month}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-6 mt-4 justify-center">
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-green-400" /><span className="text-xs text-[#777]">Income</span></div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-red-400" /><span className="text-xs text-[#777]">Expenses</span></div>
            </div>
          </div>

          {/* Monthly Table */}
          <div className="bg-white border border-[#eee] rounded-2xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#eee]">
                  {["Month", "Income", "Expenses", "Net", "Txns"].map((h, i) => (
                    <th key={h} className={`${i === 0 ? "text-left" : "text-right"} px-6 py-4 text-xs font-semibold uppercase tracking-wider text-[#999]`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {monthly.map((m, i) => {
                  const isCurrent = year === currentYear && i === currentMonth;
                  const isFuture = year === currentYear && i > currentMonth;
                  return (
                    <tr key={m.month} onClick={() => { setSelectedMonth(i); setView("month"); }}
                      className={`border-b border-[#f5f5f5] cursor-pointer transition ${isCurrent ? "bg-[#f5f5f5]" : isFuture ? "opacity-40" : "hover:bg-[#fafafa]"}`}>
                      <td className="px-6 py-3.5 font-medium text-[#111]">{MONTHS_FULL[i]}{isCurrent && <span className="ml-2 text-xs text-[#999]">(current)</span>}</td>
                      <td className="px-6 py-3.5 text-right font-medium text-green-600">{m.income > 0 ? `+${fmtFull(m.income)}` : "—"}</td>
                      <td className="px-6 py-3.5 text-right font-medium text-red-500">{m.expense > 0 ? `-${fmtFull(m.expense)}` : "—"}</td>
                      <td className={`px-6 py-3.5 text-right font-bold ${m.net >= 0 ? "text-green-600" : "text-red-500"}`}>{m.income === 0 && m.expense === 0 ? "—" : fmtFull(m.net)}</td>
                      <td className="px-6 py-3.5 text-right text-[#999]">{m.count || "—"}</td>
                    </tr>
                  );
                })}
                <tr className="bg-[#fafafa] font-bold">
                  <td className="px-6 py-4 text-[#111]">Total {year}</td>
                  <td className="px-6 py-4 text-right text-green-600">{yearTotal.income > 0 ? `+${fmtFull(yearTotal.income)}` : "—"}</td>
                  <td className="px-6 py-4 text-right text-red-500">{yearTotal.expense > 0 ? `-${fmtFull(yearTotal.expense)}` : "—"}</td>
                  <td className={`px-6 py-4 text-right ${yearTotal.net >= 0 ? "text-green-600" : "text-red-500"}`}>{fmtFull(yearTotal.net)}</td>
                  <td className="px-6 py-4 text-right text-[#999]">{transactions.filter(t => new Date(t.date).getFullYear() === year).length}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="bg-white border border-[#eee] rounded-2xl p-6">
          <h2 className="text-lg font-bold text-[#111] mb-4">{MONTHS_FULL[selectedMonth]} {year}</h2>
          {(() => {
            const monthTxs = transactions.filter(t => { const d = new Date(t.date); return d.getFullYear() === year && d.getMonth() === selectedMonth; }).sort((a, b) => new Date(b.date) - new Date(a.date));
            if (monthTxs.length === 0) return <div className="text-center py-12"><p className="text-sm text-[#999]">No transactions</p><button onClick={() => setShowAdd(true)} className="mt-4 text-sm font-semibold text-[#ff1a1a]">+ Add transaction</button></div>;
            return (
              <div className="space-y-2">
                {monthTxs.map(tx => (
                  <div key={tx.id} className="flex items-center justify-between py-3 px-4 rounded-xl hover:bg-[#fafafa] transition">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${tx.type === "income" ? "bg-green-50" : "bg-red-50"}`}>
                        {tx.type === "income" ? <RiArrowUpLine className="text-green-600" /> : <RiArrowDownLine className="text-red-500" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-[#111]">{tx.name}</p>
                        <p className="text-xs text-[#999]">{new Date(tx.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })} · {tx.type}</p>
                      </div>
                    </div>
                    <span className={`text-sm font-bold ${tx.type === "income" ? "text-green-600" : "text-red-500"}`}>{tx.type === "income" ? "+" : "-"}{fmtFull(tx.amount)}</span>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      )}

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Accounts", href: "/dashboard/finance/accounts", icon: RiBankLine },
          { label: "Budgeting", href: "/dashboard/finance/budgeting", icon: RiWalletLine },
          { label: "Subscriptions", href: "/dashboard/finance/subscriptions", icon: RiFileListLine },
          { label: "Wishlist", href: "/dashboard/finance/wishlist", icon: RiShoppingCartLine },
        ].map(l => (
          <Link key={l.label} href={l.href} className="bg-white border border-[#eee] rounded-xl p-4 flex items-center gap-3 hover:border-[#ddd] hover:shadow-sm transition-all">
            <l.icon className="text-lg text-[#ff1a1a]" /><span className="text-sm font-medium text-[#111]">{l.label}</span><RiArrowRightLine className="ml-auto text-[#ccc] text-sm" />
          </Link>
        ))}
      </div>

      {/* Quick Add Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setShowAdd(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-[#111] mb-4">Add Transaction</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Name</label>
                <input type="text" value={addForm.name} onChange={e => setAddForm({ ...addForm, name: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a]" placeholder="Grocery, Salary, etc." />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Amount</label>
                  <input type="number" step="0.01" value={addForm.amount} onChange={e => setAddForm({ ...addForm, amount: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a]" placeholder="0.00" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Type</label>
                  <select value={addForm.type} onChange={e => setAddForm({ ...addForm, type: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a] bg-white">
                    <option value="income">Income</option>
                    <option value="expense">Expense</option>
                    <option value="saving">Saving</option>
                    <option value="transfer">Transfer</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Date</label>
                <input type="date" value={addForm.date} onChange={e => setAddForm({ ...addForm, date: e.target.value })} className="w-full px-4 py-2.5 border border-[#eee] rounded-xl text-sm focus:outline-none focus:border-[#ff1a1a]" />
              </div>
            </div>
            <div className="flex items-center gap-3 mt-6">
              <button onClick={handleAddTransaction} disabled={saving || !addForm.name || !addForm.amount} className="flex-1 text-sm font-semibold text-white py-2.5 rounded-xl disabled:opacity-50" style={{ backgroundColor: "#ff1a1a" }}>{saving ? "Saving..." : "Add Transaction"}</button>
              <button onClick={() => setShowAdd(false)} className="px-4 py-2.5 text-sm text-[#777] hover:text-[#111]">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
