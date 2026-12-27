import ProductGallery from "@/components/ProductGallery";
import AddToCartButton from "@/components/AddToCartButton";
import { notFound } from "next/navigation";
import type { Product } from "@/types/product";



import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import ProductDetails from "@/components/ProductDetails";


import { products } from "@/data/products";


const categoryLabels: Record<Product["category"], string> = {
  men: "مردانه",
  women: "زنانه",
  accessories: "اکسسوری",
};

const subcategoryLabels: Record<string, string> = {
  handbags: "کیف دستی",
  keychains: "جاسوییچی",
  "shoulder-bags": "کیف دوشی",
  cardholders: "جاکارتی",
  wallets: "کیف پول",
};



type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ProductPage({
  params,
}: ProductPageProps) {
  const { slug } = await params;

  const product = products.find((item) => item.slug === slug);

  if (!product) {
    notFound();
  }

 const relatedProducts = products
  .filter((item) => item.slug !== product.slug)
  .sort((a, b) => {
    const getRelevanceScore = (item: typeof product) => {
      let score = 0;

      // اولویت بالاتر برای محصولات هم‌زیر‌دسته
      if (
        product.subcategory &&
        item.subcategory === product.subcategory
      ) {
        score += 2;
      }

      // اولویت بیشتر برای محصولات هم‌دسته
      if (item.category === product.category) {
        score += 1;
      }

      return score;
    };

    return getRelevanceScore(b) - getRelevanceScore(a);
  })
  .slice(0, 4);

  const categoryPath = `/category/${product.category}`;

  const subcategoryPath = product.subcategory
    ? `${categoryPath}/${product.subcategory}`
    : categoryPath;

  const categoryLabel = categoryLabels[product.category];

  const subcategoryLabel = product.subcategory
    ? subcategoryLabels[product.subcategory] ?? product.subcategory
    : null;

  const hasDiscount =
    product.originalPrice !== undefined &&
    product.discountPercentage !== undefined;

  const finalPrice = hasDiscount
    ? Math.round(
        product.originalPrice! *
          (1 - product.discountPercentage! / 100)
      )
    : product.price;

  return (
    <>
      <Header />

      <main className=" text-[#1A1A1C]">

        {/* =====================================================
            PRODUCT TOP SECTION
        ====================================================== */}
       <section className="mx-auto max-w-[1440px] px-4 pb-8 pt-4 sm:px-6 sm:pt-5 lg:px-10">

          {/* Breadcrumb */}
         <div
            dir="rtl"
            className="mb-5 flex flex-wrap items-center justify-start gap-x-2 gap-y-1 text-xs leading-6 text-[#6E5A49] sm:mb-6 sm:text-sm"
          >
           <Link href="/" className="transition hover:text-[#4A2E19]">
                  خانه
                </Link>

                <span>/</span>

                <Link
                  href={categoryPath}
                  className="transition hover:text-[#4A2E19]"
                >
                  {categoryLabel}
                </Link>

                {product.subcategory && (
                  <>
                  <span>/</span>                
                    <Link
                      href={subcategoryPath}
                      className="transition hover:text-[#4A2E19]"
                    >
                      {subcategoryLabel}
                    </Link>
                  </>
                )}
                <span>/</span>

                <span className="text-black/80">{product.name}</span>
          </div>


          {/* Product Area */}
          <div
            dir="ltr"
           className="mx-auto grid w-full max-w-[1150px] min-w-0 gap-7 sm:gap-9 xl:grid-cols-[minmax(0,680px)_minmax(320px,380px)] xl:items-center xl:justify-center xl:gap-12"
          >

             {/* GALLERY */}
  <ProductGallery
    key={product.slug}
    productName={product.name}
    image={product.image}
    images={product.images}
  />



            {/* =================================================
    PRODUCT INFORMATION
================================================== */}
          <div
            dir="rtl"
            className="mx-auto flex w-full max-w-[680px] min-w-0 flex-col justify-start pt-1 sm:pt-2 lg:pt-4 xl:mx-0 xl:max-w-none xl:self-stretch xl:justify-center xl:py-8"
          >
            {/* Product Name and Price */}
            <div className="border-b border-[#D8C8B5] pb-5 sm:pb-6 xl:pb-7">
              <h1 className="text-2xl font-medium leading-[1.55] text-[#1D1B1C] sm:text-3xl sm:leading-[1.6] lg:text-[32px]">
                {product.name}
              </h1>

              <p className="mt-4 text-xl font-semibold text-[#1D1B1C] sm:mt-5 sm:text-2xl">
                {finalPrice.toLocaleString("fa-IR")} تومان
              </p>
            </div>

            {/* Purchase Information */}
            <div className="pt-5 sm:pt-6 xl:pt-7">
              {/* Stock */}
              <div className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                    product.stock === "in-stock"
                      ? "bg-green-500"
                      : "bg-red-500"
                  }`}
                />

                <span className="text-sm text-[#59483A]">
                  {product.stock === "in-stock"
                    ? "موجود در انبار"
                    : "ناموجود"}
                </span>
              </div>

               {/* SKU */}
               <p
                 dir="ltr"
                 className="mt-5 text-right text-xs text-black/65"
               >
                 SKU: {product.sku}
               </p>

               {/* Add to Cart */}
               <AddToCartButton
                 productSlug={product.slug}
                 stock={product.stock}
               />
             </div>
            </div>

          </div>
        </section>


         <ProductDetails product={product} />
         

        
         
{/* REVIEWS */}
<section className="mx-auto max-w-[1440px] border-t border-[#D8C8B5] px-6 py-10 sm:py-12 lg:px-10">
  <div dir="rtl" className="mx-auto max-w-3xl py-4 text-center">
    <h2 className="text-xl font-bold text-[#1D1B1C] sm:text-2xl">
      نظرات مشتریان
    </h2>

    <span className="mx-auto mt-5 block h-px w-12 bg-[#4A2E19]/50" />

    <div className="mx-auto mt-7 flex h-14 w-14 items-center justify-center rounded-full border border-[#D8C8B5] text-[#4A2E19]">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="25"
        height="25"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
      </svg>
    </div>

    <p className="mt-5 text-base font-medium text-[#1D1B1C]">
      هنوز نظری برای این محصول ثبت نشده است.
    </p>

    <p className="mt-2 text-sm leading-7 text-[#59483A]">
      دیدگاه‌های مشتریان پس از ثبت و تأیید، در این بخش نمایش داده می‌شوند.
    </p>
  </div>
</section>



        {/* =====================================================
            RELATED PRODUCTS
        ====================================================== */}
        {/* =====================================================
    RELATED PRODUCTS
====================================================== */}
<section
  id="related-products"
  className="mx-auto max-w-[1440px] border-t border-black/10 px-6 py-10 lg:px-10"
>

  {/* Section Header */}
  <div
    dir="rtl"
    className="mb-8 flex items-end justify-between border-b border-black/10 pb-5"
  >

    <div>
      <h2 className="text-2xl font-bold lg:text-3xl">
        محصولات مشابه
      </h2>
    </div>

    <Link
      href="/shop"
      className="text-sm text-[#4A2E19] transition hover:opacity-70"
    >
      مشاهده همه ←
    </Link>

  </div>


  {/* Product Grid */}
  <div
    dir="rtl"
    className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:gap-5"
  >

    {relatedProducts.map((relatedProduct) => (
      <ProductCard
        key={relatedProduct.id}
        product={relatedProduct}
      />
    ))}

  </div>

</section>

      </main>

      <Footer />
    </>
  );
}