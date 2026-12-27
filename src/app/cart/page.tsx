"use client";

import Image from "next/image";
import Link from "next/link";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useCart } from "@/components/CartProvider";
import { products } from "@/data/products";

function formatPrice(price: number) {
  return `${price.toLocaleString("fa-IR")} تومان`;
}

function getFinalPrice(product: (typeof products)[number]) {
  if (
    product.originalPrice !== undefined &&
    product.discountPercentage !== undefined
  ) {
    return Math.round(
      product.originalPrice *
        (1 - product.discountPercentage / 100)
    );
  }

  return product.price;
}

export default function CartPage() {
  const {
    items,
    isHydrated,
    totalItems,
    subtotal,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const cartRows = items.flatMap((item) => {
    const product = products.find(
      (candidate) => candidate.slug === item.slug
    );

    if (!product) {
      return [];
    }

    const unitPrice = getFinalPrice(product);

    return [
      {
        ...item,
        product,
        unitPrice,
        lineTotal: unitPrice * item.quantity,
      },
    ];
  });

  return (
    <>
      <Header />

      <main
        dir="rtl"
        className="min-h-[60vh] flex-1 bg-[#FFF9F1]"
      >
        <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-12 lg:px-10 lg:py-16">
          <div className="mb-8 border-b border-[#D8C8B5] pb-5 sm:mb-10">
            <h1 className="text-2xl font-bold text-[#1A1A1C] sm:text-3xl">
              سبد خرید
            </h1>

            <p className="mt-3 text-sm leading-7 text-black/55">
              محصولات انتخاب‌شده را بررسی کنید و برای ادامهٔ خرید
              آماده شوید.
            </p>
          </div>

          {!isHydrated ? (
            <div
              role="status"
              className="py-20 text-center text-sm text-black/55"
            >
              در حال بارگذاری سبد خرید...
            </div>
          ) : cartRows.length === 0 ? (
            <div className="flex flex-col items-center justify-center border border-[#D8C8B5] px-5 py-16 text-center sm:py-20">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="44"
                height="44"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#4A2E19"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M7.5 9V7a4.5 4.5 0 0 1 9 0v2" />
                <path d="M4.5 9h15l-1.1 9.2a2 2 0 0 1-2 1.8H7.6a2 2 0 0 1-2-1.8L4.5 9Z" />
              </svg>

              <h2 className="mt-5 text-lg font-bold text-[#1A1A1C]">
                سبد خرید شما خالی است
              </h2>

              <p className="mt-3 max-w-md text-sm leading-7 text-black/55">
                هنوز محصولی به سبد خرید اضافه نکرده‌اید.
                محصولات Corio را ببینید و محصول موردنظرتان را انتخاب کنید.
              </p>

              <Link
                href="/"
                className="mt-7 inline-flex min-h-11 items-center justify-center bg-[#4A2E19] px-7 text-sm font-medium text-white transition hover:bg-[#352012] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A2E19]"
              >
                مشاهده محصولات
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
              {/* محصولات سبد خرید */}
              <section
                aria-label="محصولات انتخاب‌شده"
                className="min-w-0"
              >
                <div className="mb-4 flex items-center justify-between gap-3">
                  <p className="text-sm text-black/60">
                    {totalItems.toLocaleString("fa-IR")} عدد کالا
                  </p>

                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-xs text-black/55 underline underline-offset-4 transition hover:text-[#4A2E19] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4A2E19]"
                  >
                    خالی کردن سبد
                  </button>
                </div>

                <div className="divide-y divide-[#D8C8B5] border-y border-[#D8C8B5]">
                  {cartRows.map((row) => (
                    <article
                      key={row.slug}
                      className="flex min-w-0 gap-4 py-5 sm:gap-5 sm:py-6"
                    >
                      <Link
                        href={`/product/${row.product.slug}`}
                        className="relative aspect-square h-24 w-24 shrink-0 overflow-hidden bg-[#DCC5AA] sm:h-32 sm:w-32"
                        aria-label={`مشاهده ${row.product.name}`}
                      >
                        <Image
                          src={row.product.image}
                          alt={row.product.name}
                          fill
                          sizes="(max-width: 639px) 96px, 128px"
                          className="object-cover"
                        />
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <Link
                              href={`/product/${row.product.slug}`}
                              className="text-sm font-bold leading-7 text-[#1A1A1C] transition hover:text-[#4A2E19] sm:text-base"
                            >
                              {row.product.name}
                            </Link>

                            <p className="mt-1 text-xs text-black/45">
                              کد محصول: {row.product.sku}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(row.slug)}
                            aria-label={`حذف ${row.product.name} از سبد خرید`}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-black/45 transition hover:bg-black/5 hover:text-[#4A2E19] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A2E19]"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="18"
                              height="18"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M3 6h18" />
                              <path d="M8 6V4h8v2" />
                              <path d="m19 6-1 14H6L5 6" />
                              <path d="M10 10v6M14 10v6" />
                            </svg>
                          </button>
                        </div>

                        <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-5">
                          <div>
                            {row.product.originalPrice !== undefined &&
                              row.product.originalPrice > row.unitPrice && (
                                <p className="mb-1 text-xs text-black/40 line-through">
                                  {formatPrice(row.product.originalPrice)}
                                </p>
                              )}

                            <p className="text-sm font-semibold text-[#4A2E19]">
                              {formatPrice(row.unitPrice)}
                            </p>
                          </div>

                          <div className="flex items-center border border-[#D8C8B5]">
                            <button
                              type="button"
                              aria-label={`کاهش تعداد ${row.product.name}`}
                              onClick={() =>
                                updateQuantity(
                                  row.slug,
                                  row.quantity - 1
                                )
                              }
                              className="flex h-9 w-9 items-center justify-center text-lg transition hover:bg-[#E9D8C4] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#4A2E19]"
                            >
                              −
                            </button>

                            <span
                              aria-label="تعداد"
                              className="min-w-9 text-center text-sm tabular-nums"
                            >
                              {row.quantity.toLocaleString("fa-IR")}
                            </span>

                            <button
                              type="button"
                              aria-label={`افزایش تعداد ${row.product.name}`}
                              onClick={() =>
                                updateQuantity(
                                  row.slug,
                                  row.quantity + 1
                                )
                              }
                              className="flex h-9 w-9 items-center justify-center text-lg transition hover:bg-[#E9D8C4] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#4A2E19]"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        <p className="mt-3 text-left text-xs text-black/55">
                          جمع این محصول:{" "}
                          <span className="font-semibold text-[#1A1A1C]">
                            {formatPrice(row.lineTotal)}
                          </span>
                        </p>
                      </div>
                    </article>
                  ))}
                </div>

                <Link
                  href="/"
                  className="mt-6 inline-flex text-sm text-[#4A2E19] underline underline-offset-4 transition hover:text-[#1A1A1C]"
                >
                  ادامهٔ خرید
                </Link>
              </section>

              {/* خلاصه سفارش */}
              <aside className="border border-[#D8C8B5] bg-white/60 p-5 sm:p-6 lg:sticky lg:top-28">
                <h2 className="text-lg font-bold text-[#1A1A1C]">
                  خلاصهٔ سبد خرید
                </h2>

                <div className="mt-6 flex items-center justify-between gap-3 text-sm">
                  <span className="text-black/55">
                    تعداد کالاها
                  </span>

                  <span className="font-medium">
                    {totalItems.toLocaleString("fa-IR")}
                  </span>
                </div>

                <div className="mt-4 flex items-start justify-between gap-3 text-sm">
                  <span className="text-black/55">
                    جمع محصولات
                  </span>

                  <span className="text-left font-medium leading-7">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <div className="my-5 border-t border-[#D8C8B5]" />

                <div className="flex items-start justify-between gap-3">
                  <span className="pt-1 text-sm font-bold">
                    مبلغ کل
                  </span>

                  <span className="text-left text-lg font-bold text-[#4A2E19]">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <p className="mt-4 text-xs leading-6 text-black/50">
                  هزینهٔ ارسال و اطلاعات نهایی سفارش باید در مرحلهٔ
                  تسویه‌حساب مشخص شوند.
                </p>

                <Link
                    href="/checkout"
                    className="mt-6 flex min-h-12 w-full items-center justify-center bg-[#4A2E19] px-4 text-sm font-medium text-white transition hover:bg-[#352012] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A2E19]"
                  >
                    ادامه برای تسویه‌حساب
                  </Link>
                                  
                  <p className="mt-3 text-center text-xs leading-6 text-black/45">
                    در مرحلهٔ بعد، اطلاعات ارسال را وارد خواهید کرد.
                  </p>
              </aside>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}