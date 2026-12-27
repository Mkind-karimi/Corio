"use client";

import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import type { Product } from "@/types/product";

type ProductCardCartButtonProps = {
  productSlug: string;
  productName: string;
  stock: Product["stock"];
};

export default function ProductCardCartButton({
  productSlug,
  productName,
  stock,
}: ProductCardCartButtonProps) {
  const { addItem, isHydrated } = useCart();
  const [message, setMessage] = useState("");

  const isAvailable = stock === "in-stock";
  const isDisabled = !isHydrated || !isAvailable;

  function handleAddToCart() {
    const success = addItem(productSlug);

    setMessage(
      success
        ? `${productName} به سبد خرید اضافه شد.`
        : "افزودن محصول امکان‌پذیر نیست. دوباره تلاش کنید."
    );
  }

  return (
    <>
      <button
        type="button"
        disabled={isDisabled}
        onClick={handleAddToCart}
        aria-label={`افزودن ${productName} به سبد خرید`}
        title={
          !isAvailable
            ? "این محصول ناموجود است"
            : "افزودن به سبد خرید"
        }
        className="flex h-9 w-9 items-center justify-center rounded-xl border border-black/10 transition duration-300 hover:bg-[#4A2E19] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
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
      </button>

      <span
        role="status"
        aria-live="polite"
        className="sr-only"
      >
        {message}
      </span>
    </>
  );
}