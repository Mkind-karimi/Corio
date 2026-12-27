"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

type ProductGalleryProps = {
  productName: string;
  image: string;
  images: string[];
};

export default function ProductGallery({
  productName,
  image,
  images,
}: ProductGalleryProps) {
  const [mobilePosition, setMobilePosition] = useState(1);
const [dragOffset, setDragOffset] = useState(0);
const [isDragging, setIsDragging] = useState(false);
const [mobileTransitionEnabled, setMobileTransitionEnabled] =
  useState(true);

const activeIndexRef = useRef(0);
const gestureDirectionRef = useRef<"horizontal" | "vertical" | null>(
  null
);
  const sourceImages = images.length > 0 ? images : [image];
  const galleryImages = Array.from(new Set(sourceImages.filter(Boolean)));

  const [activeIndex, setActiveIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const suppressClickUntilRef = useRef(0);

  const thumbnailContainerRef = useRef<HTMLDivElement>(null);
  const mainImageRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const fullscreenRef = useRef<HTMLDivElement>(null);

  const imageCount = galleryImages.length;
  const hasMultipleImages = imageCount > 1;
  const activeImage = galleryImages[activeIndex] ?? image;
  const mobileTrackPosition = hasMultipleImages ? mobilePosition : 0;

// برای اینکه حرکت از آخرین تصویر به اولین تصویر هم نرم باشد،
// در دو انتهای نوار یک اسلاید تکراری قرار می‌دهیم.
const mobileSlides = hasMultipleImages
  ? [
      {
        src: galleryImages[imageCount - 1],
        imageIndex: imageCount - 1,
        key: "clone-last",
      },
      ...galleryImages.map((src, index) => ({
        src,
        imageIndex: index,
        key: `image-${index}`,
      })),
      {
        src: galleryImages[0],
        imageIndex: 0,
        key: "clone-first",
      },
    ]
  : galleryImages.map((src, index) => ({
      src,
      imageIndex: index,
      key: `image-${index}`,
    }));

const selectImage = useCallback(
  (index: number) => {
    activeIndexRef.current = index;
    setActiveIndex(index);
    setMobilePosition(hasMultipleImages ? index + 1 : 0);
  },
  [hasMultipleImages]
);

  const showPrevious = useCallback(() => {
  if (imageCount < 2) return;

  const previousIndex =
    (activeIndexRef.current - 1 + imageCount) % imageCount;

  activeIndexRef.current = previousIndex;
  setActiveIndex(previousIndex);
  setMobilePosition(previousIndex + 1);
}, [imageCount]);

const showNext = useCallback(() => {
  if (imageCount < 2) return;

  const nextIndex = (activeIndexRef.current + 1) % imageCount;

  activeIndexRef.current = nextIndex;
  setActiveIndex(nextIndex);
  setMobilePosition(nextIndex + 1);
}, [imageCount]);
  // کنترل صفحه‌کلید و اسکرول در حالت تمام‌صفحه
  useEffect(() => {
    if (!isFullscreen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsFullscreen(false);
        return;
      }

      if (event.key === "ArrowLeft" && hasMultipleImages) {
        event.preventDefault();
        showPrevious();
        return;
      }

      if (event.key === "ArrowRight" && hasMultipleImages) {
        event.preventDefault();
        showNext();
        return;
      }

      if (event.key === "Tab") {
        const buttons =
          fullscreenRef.current?.querySelectorAll<HTMLButtonElement>(
            "button:not([disabled])"
          );

        if (!buttons || buttons.length === 0) return;

        const firstButton = buttons[0];
        const lastButton = buttons[buttons.length - 1];

        if (
          event.shiftKey &&
          document.activeElement === firstButton
        ) {
          event.preventDefault();
          lastButton.focus();
        } else if (
          !event.shiftKey &&
          document.activeElement === lastButton
        ) {
          event.preventDefault();
          firstButton.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      mainImageRef.current?.focus();
    };
  }, [isFullscreen, hasMultipleImages, showNext, showPrevious]);

  const scrollThumbnails = () => {
    thumbnailContainerRef.current?.scrollBy({
      top: 180,
      behavior: "smooth",
    });
  };

  return (
    <>
     {/* موبایل و تبلت: گالری با حرکت واقعی و نرم */}
<div
  dir="ltr"
  className="block min-w-0 [@media(hover:hover)_and_(pointer:fine)_and_(min-width:1280px)]:hidden"
>
  <div
    className="relative mx-auto h-[min(125vw,68svh,520px)] min-h-[300px] w-full max-w-[680px] touch-pan-y overflow-hidden bg-[#DCC5AA] sm:h-[min(88vw,72svh,620px)] sm:min-h-[380px] md:h-[min(78vw,78svh,680px)] md:min-h-[420px]"
    onTouchStart={(event) => {
      if (!hasMultipleImages) return;

      const touch = event.touches[0];

      touchStartRef.current = touch
        ? { x: touch.clientX, y: touch.clientY }
        : null;

      gestureDirectionRef.current = null;
      setIsDragging(true);
    }}
    onTouchMove={(event) => {
      const start = touchStartRef.current;
      const touch = event.touches[0];

      if (!start || !touch || !hasMultipleImages) return;

      const deltaX = touch.clientX - start.x;
      const deltaY = touch.clientY - start.y;

      // ابتدا مشخص می‌کنیم حرکت کاربر افقی است یا عمودی.
      if (
        gestureDirectionRef.current === null &&
        (Math.abs(deltaX) > 8 || Math.abs(deltaY) > 8)
      ) {
        gestureDirectionRef.current =
          Math.abs(deltaX) > Math.abs(deltaY)
            ? "horizontal"
            : "vertical";
      }

      // در حرکت افقی، نوار دقیقاً همراه انگشت جابه‌جا می‌شود.
      if (gestureDirectionRef.current === "horizontal") {
        setDragOffset(deltaX);
      }
    }}
    onTouchEnd={(event) => {
      const start = touchStartRef.current;
      const end = event.changedTouches[0];

      touchStartRef.current = null;
      gestureDirectionRef.current = null;
      setIsDragging(false);

      if (!start || !end || !hasMultipleImages) {
        setDragOffset(0);
        return;
      }

      const deltaX = end.clientX - start.x;
      const deltaY = end.clientY - start.y;

      // اگر حرکت کوتاه یا عمودی بوده، به تصویر فعلی برمی‌گردیم.
      if (
        Math.abs(deltaX) < 45 ||
        Math.abs(deltaX) <= Math.abs(deltaY)
      ) {
        setDragOffset(0);
        return;
      }

      // از بازشدن تمام‌صفحه بعد از سوایپ جلوگیری می‌کند.
      suppressClickUntilRef.current = Date.now() + 500;

      const currentIndex = activeIndexRef.current;

      if (deltaX < 0) {
        // حرکت به سمت تصویر بعدی
        if (currentIndex === imageCount - 1) {
          // رفتن نرم از آخرین تصویر به اولین تصویر
          activeIndexRef.current = 0;
          setActiveIndex(0);
          setMobilePosition(imageCount + 1);
        } else {
          const nextIndex = currentIndex + 1;

          activeIndexRef.current = nextIndex;
          setActiveIndex(nextIndex);
          setMobilePosition(nextIndex + 1);
        }
      } else {
        // حرکت به سمت تصویر قبلی
        if (currentIndex === 0) {
          // رفتن نرم از اولین تصویر به آخرین تصویر
          const lastIndex = imageCount - 1;

          activeIndexRef.current = lastIndex;
          setActiveIndex(lastIndex);
          setMobilePosition(0);
        } else {
          const previousIndex = currentIndex - 1;

          activeIndexRef.current = previousIndex;
          setActiveIndex(previousIndex);
          setMobilePosition(previousIndex + 1);
        }
      }

      setDragOffset(0);
    }}
    onTouchCancel={() => {
      touchStartRef.current = null;
      gestureDirectionRef.current = null;
      setDragOffset(0);
      setIsDragging(false);
    }}
  >
    {/* نوار افقی تصاویر */}
    <div
      dir="ltr"
      onTransitionEnd={(event) => {
        if (event.target !== event.currentTarget) return;
        if (!hasMultipleImages) return;

        // پس از پایان حرکت روی اسلاید تکراری،
        // بدون انیمیشن به اسلاید واقعی منتقل می‌شویم.
        if (
          mobileTrackPosition === 0 ||
          mobileTrackPosition === imageCount + 1
        ) {
          const resetPosition =
            mobileTrackPosition === 0 ? imageCount : 1;

          setMobileTransitionEnabled(false);
          setMobilePosition(resetPosition);

          requestAnimationFrame(() => {
            setMobileTransitionEnabled(true);
          });
        }
      }}
      className={`flex h-full w-full ${
        isDragging || !mobileTransitionEnabled
          ? "transition-none"
          : "transition-transform duration-[380ms] ease-out motion-reduce:transition-none"
      }`}
      style={{
        transform: `translate3d(calc(-${mobileTrackPosition * 100}% + ${dragOffset}px), 0, 0)`,
        willChange: "transform",
      }}
    >
      {mobileSlides.map((slide, slidePosition) => {
  const isVisible = slidePosition === mobileTrackPosition;

  return (
    <button
      key={slide.key}
      type="button"
      aria-label={`نمایش تمام‌صفحه ${productName}، تصویر ${slide.imageIndex + 1}`}
      aria-hidden={!isVisible}
      tabIndex={isVisible ? 0 : -1}
      onClick={(event) => {
        if (Date.now() < suppressClickUntilRef.current) return;

        mainImageRef.current = event.currentTarget;
        setIsFullscreen(true);
      }}
      className="relative block h-full w-full shrink-0 cursor-zoom-in"
    >
      <Image
        src={slide.src}
        alt={`${productName}، تصویر ${slide.imageIndex + 1}`}
        fill
        sizes="(max-width: 639px) 100vw, (max-width: 1279px) 680px"
        preload={slide.key === "image-0"}
        loading={
          slide.key === "image-0"
            ? undefined
            : Math.abs(slide.imageIndex - activeIndex) <= 1
              ? "eager"
              : "lazy"
        }
        className="object-cover object-center"
      />
    </button>
  );
})}
    </div>

    {/* نقطه‌های انتخاب تصویر */}
    {hasMultipleImages && (
      <div
        dir="ltr"
        role="group"
        aria-label="انتخاب تصویر محصول"
        className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1"
      >
        {galleryImages.map((imageSrc, index) => {
          const isActive = activeIndex === index;

          return (
            <button
              key={imageSrc}
              type="button"
              aria-label={`نمایش تصویر ${index + 1} از ${imageCount}`}
              aria-pressed={isActive}
              onClick={() => selectImage(index)}
              className="flex h-8 w-7 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A2E19]"
            >
              <span
                className={`block h-2 rounded-full transition-[width,background-color,box-shadow] duration-300 ease-out ${
                  isActive
                    ? "w-5 bg-[#4A2E19] ring-2 ring-white shadow-md"
                    : "w-2 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.7)]"
                }`}
              />
            </button>
          );
        })}
      </div>
    )}

    {/* دکمه نمایش تمام‌صفحه */}
    <button
      type="button"
      aria-label="نمایش تمام‌صفحه"
      onClick={(event) => {
        if (Date.now() < suppressClickUntilRef.current) return;

        mainImageRef.current = event.currentTarget;
        setIsFullscreen(true);
      }}
      className="absolute bottom-3 right-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/25 text-white backdrop-blur-sm transition hover:bg-black/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A2E19]"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polyline points="8 3 3 3 3 8" />
        <polyline points="16 3 21 3 21 8" />
        <polyline points="8 21 3 21 3 16" />
        <polyline points="21 16 21 21 16 21" />
      </svg>
    </button>
  </div>
</div>

        {/* دسکتاپ: بندانگشتی‌ها در سمت چپ تصویر اصلی */}
<div
  dir="ltr"
  className="hidden min-w-0 grid-cols-[76px_minmax(0,1fr)] gap-5 [@media(hover:hover)_and_(pointer:fine)_and_(min-width:1280px)]:grid"
>
  {/* نوار تصاویر کوچک */}
  <div className="flex min-w-0 flex-col items-center gap-3 pt-1">
    <div
      ref={thumbnailContainerRef}
      aria-label="تصاویر محصول"
      className="flex max-h-[min(72vh,520px)] flex-col items-center gap-2 overflow-y-auto px-1 py-1"
    >
      {galleryImages.map((imageSrc, index) => {
        const isActive = activeIndex === index;

        return (
          <button
            key={imageSrc}
            type="button"
            aria-label={`نمایش تصویر ${index + 1} ${productName}`}
            aria-pressed={isActive}
            onClick={() => selectImage(index)}
            className={`relative aspect-[4/5] w-[64px] shrink-0 overflow-hidden rounded-sm bg-[#FFF9F1] transition duration-200 ${
              isActive
                ? "border-2 border-[#4A2E19] shadow-sm"
                : "border border-[#D8C8B5] hover:border-[#8C7762]"
            }`}
          >
            <Image
              src={imageSrc}
              alt={`${productName}، تصویر کوچک ${index + 1}`}
              fill
              sizes="64px"
              className="object-contain"
            />
          </button>
        );
      })}
    </div>

    {imageCount > 5 && (
      <button
        type="button"
        aria-label="نمایش تصاویر بیشتر"
        onClick={scrollThumbnails}
        className="flex h-8 w-8 items-center justify-center rounded-full text-[#4A2E19] transition hover:bg-[#E9D8C4] focus-visible:outline-2 focus-visible:outline-[#4A2E19]"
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
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
    )}
  </div>

  {/* تصویر اصلی دسکتاپ */}
  {/* تصویر اصلی دسکتاپ */}
<div
  className="relative w-full min-w-0 overflow-hidden bg-[#DCC5AA]"
  style={{ aspectRatio: "1 / 1" }}
>
    <button
      type="button"
      aria-label={`نمایش تمام‌صفحه ${productName}`}
      onClick={(event) => {
        mainImageRef.current = event.currentTarget;
        setIsFullscreen(true);
      }}
      className="absolute inset-0 block h-full w-full cursor-zoom-in"
    >
      <Image
        src={activeImage}
        alt={`${productName}، تصویر ${activeIndex + 1}`}
        fill
        sizes="(min-width: 1280px) 48vw, 80vw"
        preload={activeIndex === 0}
        className="object-contain"
      />
    </button>

    {hasMultipleImages && (
      <>
        <button
          type="button"
          aria-label="تصویر قبلی"
          onClick={showPrevious}
          className="absolute left-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-black/20 text-white backdrop-blur-sm transition hover:bg-black/40"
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
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <button
          type="button"
          aria-label="تصویر بعدی"
          onClick={showNext}
          className="absolute right-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-black/20 text-white backdrop-blur-sm transition hover:bg-black/40"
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
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </>
    )}

    <button
      type="button"
      aria-label="نمایش تمام‌صفحه"
      onClick={(event) => {
        mainImageRef.current = event.currentTarget;
        setIsFullscreen(true);
      }}
      className="absolute bottom-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/20 text-white transition hover:bg-black/40"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polyline points="8 3 3 3 3 8" />
        <polyline points="16 3 21 3 21 8" />
        <polyline points="8 21 3 21 3 16" />
        <polyline points="21 16 21 21 16 21" />
      </svg>
    </button>
  </div>
</div>
      {/* نمایش تمام‌صفحه */}
      {isFullscreen && (
        <div
          ref={fullscreenRef}
          role="dialog"
          aria-modal="true"
          aria-label={`نمایش تصاویر ${productName}`}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsFullscreen(false);
            }
          }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 sm:p-8"
        >
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="بستن نمایش تمام‌صفحه"
            onClick={() => setIsFullscreen(false)}
            className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/30 text-white transition hover:bg-white/10"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m18 6-12 12" />
              <path d="M6 6l12 12" />
            </svg>
          </button>

          <div className="relative flex w-full max-w-7xl items-center justify-center">
            {hasMultipleImages && (
              <button
                type="button"
                aria-label="تصویر قبلی"
                onClick={showPrevious}
                className="absolute left-0 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/30 text-white transition hover:bg-white/10 sm:left-3"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
            )}

            <div className="relative h-[75vh] w-full">
              <Image
                src={activeImage}
                alt={`${productName}، تصویر ${activeIndex + 1}`}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>

            {hasMultipleImages && (
              <button
                type="button"
                aria-label="تصویر بعدی"
                onClick={showNext}
                className="absolute right-0 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/30 text-white transition hover:bg-white/10 sm:right-3"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            )}
          </div>

          <p
            dir="rtl"
            aria-live="polite"
            className="absolute bottom-4 text-sm text-white/80"
          >
            تصویر {activeIndex + 1} از {imageCount}
          </p>
        </div>
      )}
    </>
  );
}