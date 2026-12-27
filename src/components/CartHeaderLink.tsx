"use client";

import Link from "next/link";
import { useCart } from "@/components/CartProvider";

export default function CartHeaderLink() {
  const { totalItems, isHydrated } = useCart();

  const countLabel = !isHydrated
    ? "0"
    : totalItems > 99
      ? "۹۹+"
      : totalItems.toLocaleString("fa-IR");

  return (
    <Link
      href="/cart"
      aria-label={
        isHydrated
          ? `سبد خرید، ${totalItems.toLocaleString("fa-IR")} کالا`
          : "سبد خرید"
      }
      className="relative flex h-11 w-11 items-center justify-center rounded-full text-[#4A2E19] transition hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A2E19]"
    >
      <svg
        viewBox="0 0 24 24"
        width="24"
        height="24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M7.5 9V7a4.5 4.5 0 0 1 9 0v2" />
        <path d="M4.5 9h15l-1.1 9.2a2 2 0 0 1-2 1.8H7.6a2 2 0 0 1-2-1.8L4.5 9Z" />
        <path d="M8.5 13h7" />
      </svg>

      <span
        aria-hidden="true"
        className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#4A2E19] px-0.5 text-[9px] text-white"
      >
        {countLabel}
      </span>
    </Link>
  );
}