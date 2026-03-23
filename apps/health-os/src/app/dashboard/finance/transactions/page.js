"use client";

import {
  RiExchangeLine,
  RiAddLine,
  RiArrowLeftRightLine,
} from "react-icons/ri";
import ModuleLayout from "@/components/ModuleLayout";
import { financeSubpages } from "@/config/subpages";

export default function TransactionsPage() {
  return (
    <ModuleLayout
      title="Transactions"
      callout="Record everything you earn, spend, save, and transfer. Select the correct type and account for each entry."
      subpages={financeSubpages}
      actions={
        <button className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover">
          <RiAddLine className="h-4 w-4" />
          Add Transaction
        </button>
      }
    >
      {/* Empty State */}
      <div className="rounded-xl border border-border bg-surface p-12">
        <div className="flex flex-col items-center justify-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
            <RiExchangeLine className="h-7 w-7 text-success" />
          </div>
          <h3 className="mt-4 text-base font-display font-semibold text-text-primary">
            No transactions yet
          </h3>
          <p className="mt-1.5 max-w-sm text-sm text-text-muted">
            Record your income, expenses, savings, and transfers to build a
            complete picture of your cash flow.
          </p>
          <button className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover">
            <RiArrowLeftRightLine className="h-4 w-4" />
            Log Your First Transaction
          </button>
        </div>
      </div>
    </ModuleLayout>
  );
}
