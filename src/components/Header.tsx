import CartHeaderLink from "@/components/CartHeaderLink";
import Link from "next/link";
import Image from "next/image";
import MobileMenu from "@/components/MobileMenu";
import DesktopNavigation from "@/components/DesktopNavigation";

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

export default function Header() {
  return (
    <header
      dir="rtl"
      className="sticky top-0 z-50 border-b border-[#D8C8B5] bg-[#E9D8C4]/95 backdrop-blur-md"
    >
      <div className="relative mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-4 sm:h-[72px] sm:px-6 lg:px-10">
       {/* Desktop navigation */}
<DesktopNavigation />

        {/* Mobile navigation */}
        <MobileMenu />

        {/* Logo */}
        <Link
          href="/"
          className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4A2E19]"
          aria-label="Corio - صفحه اصلی"
        >
          <Image
            src="/Images/corio123456.png"
            alt="Corio"
            width={160}
            height={60}
            priority
            sizes="(max-width: 639px) 104px, 120px"
            className="h-auto w-[104px] object-contain sm:w-[112px] lg:w-[120px]"
          />
        </Link>

        {/* Search / Account / Cart */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <Link
            href="/search"
            aria-label="جستجو"
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#4A2E19] transition hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A2E19]"
          >
            <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <line x1="16.65" y1="16.65" x2="21" y2="21" />
            </svg>
          </Link>

          <Link
            href="/account"
            aria-label="حساب کاربری"
            className="hidden h-11 w-11 items-center justify-center rounded-full text-[#4A2E19] transition hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A2E19] sm:flex"
          >
            <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <circle cx="12" cy="8" r="3.2" />
              <path d="M5.5 20c.7-3.7 2.8-5.5 6.5-5.5s5.8 1.8 6.5 5.5" />
            </svg>
          </Link>

          <CartHeaderLink />
        </div>
      </div>
    </header>
  );
}
