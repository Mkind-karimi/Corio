
"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  normalizeIranianMobile,
  toEnglishDigits,
} from "@/lib/iranian-mobile";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useCart } from "@/components/CartProvider";
import { products } from "@/data/products";

type CheckoutForm = {
  fullName: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
  notes: string;
};

type CheckoutErrors = Partial<
  Record<keyof CheckoutForm, string>
>;

const initialForm: CheckoutForm = {
  fullName: "",
  phone: "",
  province: "",
  city: "",
  address: "",
  postalCode: "",
  notes: "",
};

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


function hasEnglishLetters(value: string) {
  return /[A-Za-z]/.test(value);
}

function hasPersianLetters(value: string) {
  return /[\u0621-\u063A\u0641-\u064A\u067E\u0686\u0698\u06A9\u06AF\u06CC]/.test(
    value
  );
}

const inputClassName =
  "mt-2 min-h-11 w-full border border-[#D8C8B5] bg-white px-3 text-sm text-[#1A1A1C] outline-none transition placeholder:text-black/35 focus:border-[#4A2E19] focus:ring-1 focus:ring-[#4A2E19]";

const labelClassName =
  "block text-sm font-medium text-[#1A1A1C]";

const errorClassName =
  "mt-2 text-xs leading-5 text-red-700";

export default function CheckoutPage() {
  const { items, isHydrated, totalItems, subtotal } = useCart();

  const [form, setForm] = useState<CheckoutForm>(initialForm);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [previewConfirmed, setPreviewConfirmed] =
    useState(false);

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

  function handleChange(
    field: keyof CheckoutForm,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setErrors((current) => ({
      ...current,
      [field]: undefined,
    }));

    setPreviewConfirmed(false);
  }

 
function handleSubmit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();

  const nextErrors: CheckoutErrors = {};

  const fullName = form.fullName.trim();
  const normalizedPhone = normalizeIranianMobile(form.phone);
  const province = form.province.trim();
  const city = form.city.trim();
  const address = form.address.trim();
  const postalCode = toEnglishDigits(
    form.postalCode.trim()
  );
  const notes = form.notes.trim();

  // نام و نام خانوادگی
  if (hasEnglishLetters(fullName)) {
    nextErrors.fullName =
      "نام و نام خانوادگی را با حروف فارسی وارد کنید.";
  } else if (
    fullName.length < 3 ||
    !hasPersianLetters(fullName)
  ) {
    nextErrors.fullName =
      "لطفاً نام و نام خانوادگی را به‌درستی و به فارسی وارد کنید.";
  }

 // اعتبارسنجی شماره موبایل با تابع مشترک سایت
if (!normalizedPhone) {
  nextErrors.phone =
    "شماره موبایل معتبر نیست. شماره را با ۰۹، با ۹۸، با ‎+۹۸ یا به‌صورت ۱۰ رقمی که با ۹ شروع می‌شود وارد کنید. ارقام فارسی و انگلیسی هر دو پذیرفته می‌شوند.";
}

  // استان
  if (!province) {
    nextErrors.province = "لطفاً استان را وارد کنید.";
  } else if (
    hasEnglishLetters(province) ||
    !hasPersianLetters(province)
  ) {
    nextErrors.province =
      "نام استان را با حروف فارسی وارد کنید.";
  }

  // شهر
  if (!city) {
    nextErrors.city = "لطفاً شهر را وارد کنید.";
  } else if (
    hasEnglishLetters(city) ||
    !hasPersianLetters(city)
  ) {
    nextErrors.city =
      "نام شهر را با حروف فارسی وارد کنید.";
  }

  // نشانی
  if (hasEnglishLetters(address)) {
    nextErrors.address =
      "نشانی را به فارسی بنویسید و از حروف انگلیسی استفاده نکنید.";
  } else if (address.length < 10) {
    nextErrors.address =
      "لطفاً نشانی کامل‌تری وارد کنید.";
  } else if (!hasPersianLetters(address)) {
    nextErrors.address =
      "نشانی باید شامل حروف فارسی باشد.";
  }

  // کد پستی: دقیقاً ۱۰ رقم
  // ارقام فارسی و انگلیسی هر دو به رقم انگلیسی تبدیل می‌شوند.
  if (!/^\d{10}$/.test(postalCode)) {
    nextErrors.postalCode =
      "کد پستی باید دقیقاً ۱۰ رقم باشد. ارقام فارسی و انگلیسی هر دو پذیرفته می‌شوند.";
  }

  // توضیحات اختیاری: در صورت تکمیل، حروف انگلیسی مجاز نیستند.
  if (notes && hasEnglishLetters(notes)) {
    nextErrors.notes =
      "توضیحات سفارش را به فارسی وارد کنید.";
  }

  setErrors(nextErrors);

  if (Object.keys(nextErrors).length > 0) {
    setPreviewConfirmed(false);
    return;
  }

  setPreviewConfirmed(true);
}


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
              تسویه‌حساب
            </h1>

            <p className="mt-3 text-sm leading-7 text-black/55">
              اطلاعات گیرنده و نشانی ارسال سفارش را وارد کنید.
            </p>
          </div>

          {!isHydrated ? (
            <div
              role="status"
              className="py-20 text-center text-sm text-black/55"
            >
              در حال بارگذاری اطلاعات سبد خرید...
            </div>
          ) : cartRows.length === 0 ? (
            <div className="border border-[#D8C8B5] px-5 py-16 text-center sm:py-20">
              <h2 className="text-lg font-bold text-[#1A1A1C]">
                سبد خرید شما خالی است
              </h2>

              <p className="mt-3 text-sm leading-7 text-black/55">
                برای ادامهٔ تسویه‌حساب، ابتدا محصولی به سبد خرید
                اضافه کنید.
              </p>

              <Link
                href="/shop"
                className="mt-7 inline-flex min-h-11 items-center justify-center bg-[#4A2E19] px-7 text-sm font-medium text-white transition hover:bg-[#352012] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A2E19]"
              >
                مشاهدهٔ محصولات
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-6 border border-[#D8C8B5] bg-white/60 px-4 py-4 text-sm leading-7 text-black/65 sm:px-5">
                <strong className="font-semibold text-[#4A2E19]">
                  نسخهٔ آزمایشی تسویه‌حساب
                </strong>
                <p className="mt-1">
                  در این مرحله، فرم و بررسی اطلاعات فعال است؛
                  اما سفارش ثبت نمی‌شود، پرداختی انجام نمی‌گیرد
                  و اطلاعات به سرور ارسال یا ذخیره نمی‌شود.
                </p>
              </div>
              

              <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="min-w-0"
                >
                  <section className="border border-[#D8C8B5] bg-white/50 p-5 sm:p-7">
                    <div className="border-b border-[#D8C8B5] pb-4">
                      <h2 className="text-lg font-bold text-[#1A1A1C]">
                        اطلاعات گیرنده
                      </h2>

                      <p className="mt-2 text-sm leading-6 text-black/50">
                        اطلاعات فردی را وارد کنید که سفارش به نام
                        او ارسال خواهد شد.
                      </p>
                    </div>

                    <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="fullName"
                          className={labelClassName}
                        >
                          نام و نام خانوادگی
                        </label>

                        <input
                          id="fullName"
                          name="fullName"
                          type="text"
                          autoComplete="name"
                          required
                          maxLength={100}
                          value={form.fullName}
                          onChange={(event) =>
                            handleChange(
                              "fullName",
                              event.target.value
                            )
                          }
                          placeholder="نام کامل گیرنده"
                          aria-invalid={Boolean(errors.fullName)}
                          aria-describedby={
                            errors.fullName
                              ? "fullName-error"
                              : undefined
                          }
                          className={inputClassName}
                        />

                        {errors.fullName && (
                          <p
                            id="fullName-error"
                            className={errorClassName}
                          >
                            {errors.fullName}
                          </p>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="phone"
                          className={labelClassName}
                        >
                          شماره موبایل
                        </label>

                        <input
                          id="phone"
                          name="phone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          required
                          maxLength={18}
                          dir="ltr"
                          value={form.phone}
                          onChange={(event) =>
                            handleChange(
                              "phone",
                              event.target.value
                            )
                          }
                          placeholder="09123456789"
                          aria-invalid={Boolean(errors.phone)}
                          aria-describedby={
                            errors.phone
                              ? "phone-error"
                              : undefined
                          }
                          className={inputClassName}
                        />

                        {errors.phone && (
                          <p
                            id="phone-error"
                            className={errorClassName}
                          >
                            {errors.phone}
                          </p>
                        )}

                        <p className="mt-2 text-xs leading-6 text-black/45">
                          در نسخهٔ نهایی، ورود و تأیید شماره موبایل
                          پیش از پرداخت پیاده‌سازی خواهد شد.
                        </p>
                      </div>
                    </div>
                  </section>

                  <section className="mt-6 border border-[#D8C8B5] bg-white/50 p-5 sm:p-7">
                    <div className="border-b border-[#D8C8B5] pb-4">
                      <h2 className="text-lg font-bold text-[#1A1A1C]">
                        نشانی ارسال
                      </h2>

                      <p className="mt-2 text-sm leading-6 text-black/50">
                        نشانی دقیق را وارد کنید تا اطلاعات ارسال
                        سفارش در مراحل بعد کامل شود.
                      </p>
                    </div>

                    <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="province"
                          className={labelClassName}
                        >
                          استان
                        </label>

                        <input
                          id="province"
                          name="province"
                          type="text"
                          autoComplete="address-level1"
                          required
                          maxLength={80}
                          value={form.province}
                          onChange={(event) =>
                            handleChange(
                              "province",
                              event.target.value
                            )
                          }
                          placeholder="مثلاً خراسان رضوی"
                          aria-invalid={Boolean(errors.province)}
                          aria-describedby={
                            errors.province
                              ? "province-error"
                              : undefined
                          }
                          className={inputClassName}
                        />

                        {errors.province && (
                          <p
                            id="province-error"
                            className={errorClassName}
                          >
                            {errors.province}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="city"
                          className={labelClassName}
                        >
                          شهر
                        </label>

                        <input
                          id="city"
                          name="city"
                          type="text"
                          autoComplete="address-level2"
                          required
                          maxLength={80}
                          value={form.city}
                          onChange={(event) =>
                            handleChange(
                              "city",
                              event.target.value
                            )
                          }
                          placeholder="نام شهر"
                          aria-invalid={Boolean(errors.city)}
                          aria-describedby={
                            errors.city
                              ? "city-error"
                              : undefined
                          }
                          className={inputClassName}
                        />

                        {errors.city && (
                          <p
                            id="city-error"
                            className={errorClassName}
                          >
                            {errors.city}
                          </p>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="address"
                          className={labelClassName}
                        >
                          نشانی کامل
                        </label>

                        <textarea
                          id="address"
                          name="address"
                          autoComplete="street-address"
                          required
                          rows={4}
                          maxLength={500}
                          value={form.address}
                          onChange={(event) =>
                            handleChange(
                              "address",
                              event.target.value
                            )
                          }
                          placeholder="نام خیابان، کوچه، پلاک، واحد و سایر جزئیات ضروری"
                          aria-invalid={Boolean(errors.address)}
                          aria-describedby={
                            errors.address
                              ? "address-error"
                              : undefined
                          }
                          className={`${inputClassName} min-h-28 resize-y py-3 leading-7`}
                          
                        />
                        

                        {errors.address && (
                          <p
                            id="address-error"
                            className={errorClassName}
                          >
                            {errors.address}
                          </p>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="postalCode"
                          className={labelClassName}
                        >
                          کد پستی
                        </label>

                        <input
                          id="postalCode"
                          name="postalCode"
                          type="text"
                          inputMode="numeric"
                          autoComplete="postal-code"
                          required
                          maxLength={10}
                          dir="ltr"
                          value={form.postalCode}
                          onChange={(event) =>
                            handleChange(
                              "postalCode",
                              event.target.value
                            )
                          }
                          placeholder="۱۰ رقم"
                          aria-invalid={Boolean(errors.postalCode)}
                          aria-describedby={
                            errors.postalCode
                              ? "postalCode-error"
                              : undefined
                          }
                          className={inputClassName}
                        />

                        {errors.postalCode && (
                          <p
                            id="postalCode-error"
                            className={errorClassName}
                          >
                            {errors.postalCode}
                          </p>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="notes"
                          className={labelClassName}
                        >
                          توضیحات سفارش{" "}
                          <span className="font-normal text-black/45">
                            (اختیاری)
                          </span>
                        </label>

                        <textarea
                          id="notes"
                          name="notes"
                          rows={3}
                          maxLength={500}
                          value={form.notes}
                          onChange={(event) =>
                            handleChange(
                              "notes",
                              event.target.value
                            )
                          }
                          placeholder="توضیحات تکمیلی دربارهٔ تحویل سفارش"
                          aria-invalid={Boolean(errors.notes)}
                          aria-describedby={
                            errors.notes ? "notes-error" : undefined
                          }
                          className={`${inputClassName} resize-y py-3 leading-7`}
                        />
                        {errors.notes && (
                          <p id="notes-error" className={errorClassName}>
                            {errors.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  </section>

                  <button
                    type="submit"
                    className="mt-6 flex min-h-12 w-full items-center justify-center bg-[#4A2E19] px-5 text-sm font-medium text-white transition hover:bg-[#352012] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A2E19]"
                  >
                    بررسی اطلاعات سفارش
                  </button>

                  {previewConfirmed && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="mt-5 border border-[#D8C8B5] bg-white/60 p-5"
                    >
                      <h3 className="font-bold text-[#4A2E19]">
                        بررسی فرم انجام شد
                      </h3>

                      <p className="mt-2 text-sm leading-7 text-black/65">
                        فیلدهای ضروری از نظر قالب ورودی قابل قبول
                        هستند. این بررسی به معنای تأیید هویت یا ثبت
                        سفارش نیست.
                      </p>

                      <p className="mt-2 text-sm leading-7 text-black/65">
                        هیچ سفارشی ثبت نشده و اطلاعات به سرور
                        ارسال یا ذخیره نشده‌اند.
                      </p>
                    </div>
                  )}
                </form>

                <aside className="border border-[#D8C8B5] bg-white/60 p-5 sm:p-6 lg:sticky lg:top-28">
                  <h2 className="text-lg font-bold text-[#1A1A1C]">
                    خلاصهٔ سفارش
                  </h2>

                  <p className="mt-2 text-sm text-black/50">
                    {totalItems.toLocaleString("fa-IR")} عدد کالا
                  </p>

                  <div className="mt-5 divide-y divide-[#D8C8B5] border-y border-[#D8C8B5]">
                    {cartRows.map((row) => (
                      <div
                        key={row.slug}
                        className="flex gap-3 py-4"
                      >
                        <Link
                          href={`/product/${row.product.slug}`}
                          className="relative h-16 w-16 shrink-0 overflow-hidden bg-[#DCC5AA]"
                          aria-label={`مشاهده ${row.product.name}`}
                        >
                          <Image
                            src={row.product.image}
                            alt={row.product.name}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        </Link>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium leading-6 text-[#1A1A1C]">
                            {row.product.name}
                          </p>

                          <p className="mt-1 text-xs text-black/50">
                            تعداد:{" "}
                            {row.quantity.toLocaleString("fa-IR")}
                          </p>

                          <p className="mt-2 text-sm font-semibold text-[#4A2E19]">
                            {formatPrice(row.lineTotal)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 flex items-start justify-between gap-3 text-sm">
                    <span className="text-black/55">
                      جمع محصولات
                    </span>

                    <span className="text-left font-medium">
                      {formatPrice(subtotal)}
                    </span>
                  </div>

                  <div className="mt-4 flex items-start justify-between gap-3 text-sm">
                    <span className="text-black/55">
                      هزینهٔ ارسال
                    </span>

                    <span className="text-left font-medium">
                      محاسبه نشده
                    </span>
                  </div>

                  <div className="my-5 border-t border-[#D8C8B5]" />

                  <p className="text-sm leading-7 text-black/60">
                    مبلغ نهایی پس از مشخص‌شدن هزینهٔ ارسال و پیش از
                    پرداخت باید محاسبه شود.
                  </p>

                  <Link
                    href="/cart"
                    className="mt-5 inline-flex min-h-10 items-center text-sm text-[#4A2E19] underline underline-offset-4 transition hover:text-[#1A1A1C] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4A2E19]"
                  >
                    بازگشت به سبد خرید
                  </Link>
                </aside>
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
