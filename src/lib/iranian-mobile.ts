
export function toEnglishDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (digit) =>
      String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit))
    )
    .replace(/[٠-٩]/g, (digit) =>
      String("٠١٢٣٤٥٦٧٨٩".indexOf(digit))
    );
}

export function normalizeIranianMobile(
  value: string
): string | null {
  const input = toEnglishDigits(value).trim();

  // فقط ارقام، فاصله، خط تیره، پرانتز و + ابتدایی مجازند.
  if (!/^\+?[\d\s()-]+$/.test(input)) {
    return null;
  }

  const compact = input.replace(/[\s()-]/g, "");

  if (!/^\+?\d+$/.test(compact)) {
    return null;
  }

  let mobileDigits: string;

  if (compact.startsWith("+98")) {
    mobileDigits = compact.slice(3);
  } else if (compact.startsWith("98")) {
    if (compact.length !== 12) {
      return null;
    }

    mobileDigits = compact.slice(2);
  } else if (compact.startsWith("0")) {
    if (compact.length !== 11) {
      return null;
    }

    mobileDigits = compact.slice(1);
  } else {
    if (compact.length !== 10) {
      return null;
    }

    mobileDigits = compact;
  }

  // شمارهٔ موبایل ایران باید با 9 شروع شود و 10 رقم داشته باشد.
  if (!/^9\d{9}$/.test(mobileDigits)) {
    return null;
  }

  // خروجی همیشه به شکل 09xxxxxxxxx خواهد بود.
  return `0${mobileDigits}`;
}
