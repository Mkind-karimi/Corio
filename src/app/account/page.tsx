
"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  normalizeIranianMobile,
  toEnglishDigits,
} from "@/lib/iranian-mobile";

import Header from "@/components/Header";
import Footer from "@/components/Footer";

type AccountStep = "phone" | "code";



function toPersianDigits(value: string): string {
  return value.replace(
    /\d/g,
    (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]
  );
}

const inputClassName =
  "mt-2 min-h-12 w-full border border-[#D8C8B5] bg-white px-4 text-sm text-[#1A1A1C] outline-none transition placeholder:text-black/35 focus:border-[#4A2E19] focus:ring-1 focus:ring-[#4A2E19]";

const labelClassName =
  "block text-sm font-medium text-[#1A1A1C]";

const errorClassName =
  "mt-2 text-xs leading-6 text-red-700";

  
export default function AccountPage() {
  const [step, setStep] = useState<AccountStep>("phone");

  const [phone, setPhone] = useState("");
  const [verifiedPhone, setVerifiedPhone] = useState("");

  const [code, setCode] = useState("");

  const [phoneError, setPhoneError] = useState("");
  const [codeError, setCodeError] = useState("");
  const [codeMessage, setCodeMessage] = useState("");
 

  function handlePhoneSubmit(
  event: FormEvent<HTMLFormElement>
) {
  event.preventDefault();

  setPhoneError("");
  setCodeError("");
  setCodeMessage("");

  const normalizedPhone = normalizeIranianMobile(phone);

  if (!normalizedPhone) {
    setPhoneError(
      "شماره موبایل معتبر نیست. شماره را با ۰۹ و ۱۱ رقم، با ۹۸، با ‎+۹۸ یا به‌صورت ۱۰ رقمی که با ۹ شروع می‌شود وارد کنید."
    );
    return;
  }

  setVerifiedPhone(normalizedPhone);
  setCode("");
  setStep("code");
}

  function handleCodeSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setCodeError("");
    setCodeMessage("");

    const normalizedCode = toEnglishDigits(code);

    if (!/^\d{6}$/.test(normalizedCode)) {
      setCodeError(
        "کد باید دقیقاً ۶ رقم باشد. ارقام فارسی و انگلیسی هر دو پذیرفته می‌شوند."
      );
      return;
    }

    setCodeMessage(
      "قالب کد واردشده صحیح است؛ اما چون سرویس پیامکی و احراز هویت هنوز متصل نشده‌اند، کد بررسی نمی‌شود و ورود به حساب انجام نمی‌گیرد."
    );
  }

  function handleEditPhone() {
    setStep("phone");
    setCode("");
    setCodeError("");
    setCodeMessage("");
    
  }

  return (
    <>
      <Header />

      <main
        dir="rtl"
        className="min-h-[65vh] flex-1 bg-[#FFF9F1]"
      >
        <div className="mx-auto max-w-[1100px] px-4 py-10 sm:px-6 sm:py-14 lg:px-10 lg:py-16">
          {/* عنوان صفحه */}
          <div className="mb-8 border-b border-[#D8C8B5] pb-5 sm:mb-10">
            <p className="text-xs font-medium tracking-[0.18em] text-[#4A2E19]/70">
              CORIO ACCOUNT
            </p>

            <h1 className="mt-3 text-2xl font-bold text-[#1A1A1C] sm:text-3xl">
              حساب کاربری
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-black/55">
              برای مدیریت خریدها و استفاده از امکانات حساب کاربری
              Corio، با شماره موبایل خود وارد شوید یا حساب بسازید.
            </p>
          </div>

          <div className="mx-auto max-w-2xl">
            {/* فرم ورود */}
            <section className="border border-[#D8C8B5] bg-white/70 p-5 sm:p-8">
              <h2 className="text-xl font-bold text-[#1A1A1C]">
                {step === "phone"
                  ? "ورود یا ثبت‌نام"
                  : "تأیید شماره موبایل"}
              </h2>

              <p className="mt-3 text-sm leading-7 text-black/55">
                {step === "phone"
                  ? "شماره موبایل خود را وارد کنید تا در نسخهٔ نهایی، کد تأیید برای شما ارسال شود."
                  : "شمارهٔ واردشده را بررسی کنید و مرحلهٔ نمایشی ورود را ادامه دهید."}
              </p>

              {/* هشدار نسخهٔ فعلی */}
              <div
                role="note"
                className="mt-6 border border-[#D8C8B5] bg-[#E9D8C4]/35 p-4"
              >
                <p className="text-sm font-semibold text-[#4A2E19]">
                  نسخهٔ فعلی در حالت رابط کاربری است
                </p>

                <p className="mt-2 text-xs leading-6 text-black/65">
                  ارسال پیامک، تأیید واقعی شماره و ورود به حساب
                  هنوز فعال نیست. هیچ اطلاعاتی به سرور ارسال
                  نمی‌شود و حساب کاربری ساخته نمی‌شود.
                </p>
              </div>

              {step === "phone" ? (
                <form
                  onSubmit={handlePhoneSubmit}
                  noValidate
                  className="mt-7"
                >
                  <label
                    htmlFor="account-phone"
                    className={labelClassName}
                  >
                    شماره موبایل
                  </label>

                  <input
                    id="account-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    dir="ltr"
                    required
                    maxLength={18}
                    value={phone}
                    onChange={(event) => {
                      setPhone(event.target.value);
                      setPhoneError("");
                    }}
                    placeholder="09123456789"
                    aria-invalid={Boolean(phoneError)}
                    aria-describedby={
                      phoneError
                        ? "account-phone-error"
                        : "account-phone-help"
                    }
                    className={inputClassName}
                  />

                  {phoneError ? (
                    <p
                      id="account-phone-error"
                      role="alert"
                      className={errorClassName}
                    >
                      {phoneError}
                    </p>
                  ) : (
                    <p
                      id="account-phone-help"
                      className="mt-2 text-xs leading-6 text-black/45"
                    >
                      شماره باید ۱۱ رقم باشد و با ۰۹ شروع شود.
                      ارقام فارسی و انگلیسی پذیرفته می‌شوند.
                    </p>
                  )}

                  <button
                    type="submit"
                    className="mt-7 flex min-h-12 w-full items-center justify-center bg-[#4A2E19] px-5 text-sm font-medium text-white transition hover:bg-[#352012] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A2E19]"
                  >
                    ادامه به مرحلهٔ تأیید
                  </button>
                </form>
              ) : (
                <form
                  onSubmit={handleCodeSubmit}
                  noValidate
                  className="mt-7"
                >
                  <div>
                    <label
                      htmlFor="account-confirmation-phone"
                      className={labelClassName}
                    >
                      شماره موبایل
                    </label>

                    <div className="mt-2 flex min-h-12 items-center justify-between gap-3 border border-[#D8C8B5] bg-white px-4">
                      <span
                        id="account-confirmation-phone"
                        dir="ltr"
                        className="text-sm font-medium text-[#1A1A1C]"
                      >
                        {toPersianDigits(verifiedPhone)}
                      </span>

                      <button
                        type="button"
                        onClick={handleEditPhone}
                        className="shrink-0 text-xs text-[#4A2E19] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A2E19]"
                      >
                        ویرایش شماره
                      </button>
                    </div>
                  </div>

                  <div className="mt-6">
                    <label
                      htmlFor="account-code"
                      className={labelClassName}
                    >
                      کد تأیید شش‌رقمی
                    </label>

                    <input
                      id="account-code"
                      name="code"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      dir="ltr"
                      required
                      maxLength={6}
                      value={code}
                      onChange={(event) => {
                        const numericValue =
                          event.target.value.replace(
                            /[^0-9۰-۹٠-٩]/g,
                            ""
                          );

                        setCode(numericValue.slice(0, 6));
                        setCodeError("");
                        setCodeMessage("");
                      }}
                      placeholder="------"
                      aria-invalid={Boolean(codeError)}
                      aria-describedby={
                        codeError
                          ? "account-code-error"
                          : "account-code-help"
                      }
                      className={`${inputClassName} text-center text-lg tracking-[0.35em]`}
                    />

                    {codeError ? (
                      <p
                        id="account-code-error"
                        role="alert"
                        className={errorClassName}
                      >
                        {codeError}
                      </p>
                    ) : (
                      <p
                        id="account-code-help"
                        className="mt-2 text-xs leading-6 text-black/45"
                      >
                        این کادر برای طراحی مرحلهٔ تأیید ساخته
                        شده است؛ در حال حاضر پیامکی ارسال نشده
                        و کدی برای بررسی وجود ندارد.
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="mt-7 flex min-h-12 w-full items-center justify-center bg-[#4A2E19] px-5 text-sm font-medium text-white transition hover:bg-[#352012] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A2E19]"
                  >
                    بررسی کد در حالت نمایشی
                  </button>

                  {codeMessage && (
                    <p
                      role="status"
                      aria-live="polite"
                      className="mt-4 border border-[#D8C8B5] bg-[#E9D8C4]/35 p-4 text-xs leading-7 text-[#4A2E19]"
                    >
                      {codeMessage}
                    </p>
                  )}
                  

                  <button
                    type="button"
                    onClick={handleEditPhone}
                    className="mt-5 w-full py-2 text-sm text-black/60 underline underline-offset-4 transition hover:text-[#4A2E19] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A2E19]"
                  >
                    بازگشت به ورود با شماره موبایل
                  </button>
                </form>
              )}
            </section>

           
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
