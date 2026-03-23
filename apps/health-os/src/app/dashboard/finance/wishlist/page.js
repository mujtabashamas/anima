"use client";

import {
  RiHeartLine,
  RiAddLine,
  RiShoppingBagLine,
} from "react-icons/ri";

export default function WishlistPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-text-primary">
            Wishlist
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Keep track of items you want to purchase
          </p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover">
          <RiAddLine className="h-4 w-4" />
          Add Item
        </button>
      </div>

      {/* Empty State */}
      <div className="rounded-xl border border-border bg-surface p-12">
        <div className="flex flex-col items-center justify-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-pink-50">
            <RiHeartLine className="h-7 w-7 text-danger" />
          </div>
          <h3 className="mt-4 text-base font-display font-semibold text-text-primary">
            No wishlist items yet
          </h3>
          <p className="mt-1.5 max-w-sm text-sm text-text-muted">
            Save items you want to buy later with prices, priorities, and links
            so you can plan your purchases.
          </p>
          <button className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover">
            <RiShoppingBagLine className="h-4 w-4" />
            Add Your First Item
          </button>
        </div>
      </div>
    </div>
  );
}
