
"use client";

import { useState } from "react";
import Link from "next/link";

const navigation = [
  {
    label: "کالکشن",
    href: "/#bestsellers",
    items: [{ label: "گیمینگ", href: "/shop?collection=gaming" }],
  },
  {
    label: "مردانه",
    href: "/category/men",
    items: [
      { label: "کیف پول مردانه", href: "/category/men?subcategory=wallets" },
      { label: "کیف دستی مردانه", href: "/category/men?subcategory=handbags" },
      { label: "کیف دوشی مردانه", href: "/category/men?subcategory=shoulder-bags" },
    ],
  },
  {
    label: "زنانه",
    href: "/category/women",
    items: [
      { label: "کیف پول زنانه", href: "/category/women?subcategory=wallets" },
      { label: "کیف دستی زنانه", href: "/category/women?subcategory=handbags" },
      { label: "کیف دوشی زنانه", href: "/category/women?subcategory=shoulder-bags" },
    ],
  },
  {
    label: "اکسسوری",
    href: "/category/accessories",
    items: [
      { label: "بوک‌مارک", href: "/category/accessories?subcategory=bookmarks" },
      { label: "جاکلیدی", href: "/category/accessories?subcategory=keychains" },
    ],
  },
];

export default function DesktopNavigation() {
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  return (
    <nav
      className="hidden items-center gap-5 lg:flex xl:gap-7"
      aria-label="منوی اصلی"
    >
      {navigation.map((item) => {
        const isOpen = openMenu === item.label;

        return (
          <div
            key={item.label}
            className="relative h-full"
            onMouseEnter={() => setOpenMenu(item.label)}
            onMouseLeave={() => setOpenMenu(null)}
            onFocusCapture={() => setOpenMenu(item.label)}
            onBlurCapture={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                setOpenMenu(null);
              }
            }}
          >
            <Link
              href={item.href}
              aria-haspopup="true"
              aria-expanded={isOpen}
              onClick={() => setOpenMenu(null)}
              className="flex h-[68px] items-center gap-1.5 border-b-2 border-transparent px-1 text-sm font-medium text-[#1D1B1C] transition-colors hover:border-[#4A2E19] hover:text-[#4A2E19] focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#4A2E19] sm:h-[72px]"
            >
              {item.label}

              <svg
                viewBox="0 0 20 20"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
                className={`transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              >
                <path d="m5 7.5 5 5 5-5" />
              </svg>
            </Link>

            <div
              className={`absolute right-0 top-full z-[70] w-60 rounded-b-md border border-[#D8C8B5] bg-[#FFF9F1] p-2 shadow-lg transition-[opacity,transform,visibility] duration-200 ${
                isOpen
                  ? "visible translate-y-0 opacity-100"
                  : "invisible translate-y-2 opacity-0"
              }`}
            >
              <Link
                href={item.href}
                onClick={() => setOpenMenu(null)}
                className="flex min-h-11 items-center rounded px-3 text-sm font-semibold text-[#4A2E19] transition-colors hover:bg-[#E9D8C4]/60 focus-visible:outline-2 focus-visible:outline-[#4A2E19]"
              >
                مشاهده همه محصولات {item.label}
              </Link>

              <div className="my-1 border-t border-[#D8C8B5]" />

              {item.items.map((subItem) => (
                <Link
                  key={subItem.href}
                  href={subItem.href}
                  onClick={() => setOpenMenu(null)}
                  className="flex min-h-11 items-center rounded px-3 text-sm text-[#59483A] transition-colors hover:bg-[#E9D8C4]/60 hover:text-[#4A2E19] focus-visible:outline-2 focus-visible:outline-[#4A2E19]"
                >
                  {subItem.label}
                </Link>
              ))}
            </div>
          </div>
        );
      })}
    </nav>
  );
}
