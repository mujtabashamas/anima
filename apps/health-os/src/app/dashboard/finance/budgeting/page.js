"use client";

import {
  RiPieChartLine,
  RiAddLine,
  RiBarChartBoxLine,
} from "react-icons/ri";
import ModuleLayout from "@/components/ModuleLayout";
import { financeSubpages } from "@/config/subpages";

export default function BudgetingPage() {
  return (
    <ModuleLayout
      title="Budgeting"
      callout="Set monthly targets for income, expenses, and savings. Actuals are auto-calculated from your transactions."
      subpages={financeSubpages}
      actions={
        <button className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover">
          <RiAddLine className="h-4 w-4" />
          Add Category
        </button>
      }
    >
      {/* Empty State */}
      <div className="rounded-xl border border-border bg-surface p-12">
        <div className="flex flex-col items-center justify-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-50">
            <RiPieChartLine className="h-7 w-7 text-warning" />
          </div>
          <h3 className="mt-4 text-base font-display font-semibold text-text-primary">
            No budget categories yet
          </h3>
          <p className="mt-1.5 max-w-sm text-sm text-text-muted">
            Create income and expense categories with monthly targets to start
            tracking your budget.
          </p>
          <button className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover">
            <RiBarChartBoxLine className="h-4 w-4" />
            Create Your First Category
          </button>
        </div>
      </div>
    </ModuleLayout>
  );
}
