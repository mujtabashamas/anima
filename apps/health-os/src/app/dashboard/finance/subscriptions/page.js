"use client";

import {
  RiLoopLeftLine,
  RiAddLine,
  RiRefreshLine,
} from "react-icons/ri";
import ModuleLayout from "@/components/ModuleLayout";
import { financeSubpages } from "@/config/subpages";

export default function SubscriptionsPage() {
  return (
    <ModuleLayout
      title="Subscriptions"
      callout="Track all your recurring subscriptions. See monthly and yearly costs, and renewal dates."
      subpages={financeSubpages}
      actions={
        <button className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover">
          <RiAddLine className="h-4 w-4" />
          Add Subscription
        </button>
      }
    >
      {/* Empty State */}
      <div className="rounded-xl border border-border bg-surface p-12">
        <div className="flex flex-col items-center justify-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50">
            <RiLoopLeftLine className="h-7 w-7 text-info" />
          </div>
          <h3 className="mt-4 text-base font-display font-semibold text-text-primary">
            No subscriptions yet
          </h3>
          <p className="mt-1.5 max-w-sm text-sm text-text-muted">
            Track your software, streaming, and service subscriptions to stay on
            top of recurring costs.
          </p>
          <button className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover">
            <RiRefreshLine className="h-4 w-4" />
            Add Your First Subscription
          </button>
        </div>
      </div>
    </ModuleLayout>
  );
}
