import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { BrandStorySection } from '../features/home/BrandStorySection';
import { useCatalog } from '../hooks/useCatalog';
import { useStore } from '../hooks/useStore';
import { MainLayout } from '../layouts/MainLayout';

interface PromoSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaLink: string;
  imageUrl: string;
  insetImageUrl: string;
}

const PROMO_SLIDES: PromoSlide[] = [
  {
    id: 'electronics-gadgets',
    eyebrow: 'The Connected Edit · 01',
    title: 'Electronics for everyday life',
    subtitle:
      'Discover considered audio, smart devices, and useful technology chosen to make every day work a little better.',
    ctaLabel: 'Explore Electronics',
    ctaLink: '/products',
    imageUrl: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=1600&q=85',
    insetImageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=85',
  },
  {
    id: 'modern-clothing',
    eyebrow: 'Wardrobe Foundations · 02',
    title: 'Modern clothing, made to last',
    subtitle:
      'Build a more considered wardrobe with comfortable essentials, natural fabrics, and versatile everyday layers.',
    ctaLabel: 'Shop Clothing',
    ctaLink: '/products?categoryId=4',
    imageUrl: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1600&q=85',
    insetImageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&q=85',
  },
  {
    id: 'home-appliances',
    eyebrow: 'Considered Home · 03',
    title: 'Home appliances for better routines',
    subtitle:
      'Find dependable kitchen and home appliances that bring thoughtful design and everyday convenience together.',
    ctaLabel: 'Shop Appliances',
    ctaLink: '/products?categoryId=2',
    imageUrl: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1600&q=85',
    insetImageUrl: 'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?auto=format&fit=crop&w=700&q=85',
  },
  {
    id: 'vespera-home-living',
    eyebrow: 'Vespera Home & Living · 04',
    title: 'A more considered place to come home to',
    subtitle:
      'Explore furniture, soft furnishings, and useful objects in warm materials and lasting forms.',
    ctaLabel: 'Discover Home',
    ctaLink: '/products?categoryId=6',
    imageUrl: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1600&q=85',
    insetImageUrl: 'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=700&q=85',
  },
];

export function HomePage() {
  const { products, categories, brands, isLoading, usingFallback } = useCatalog();
  const { recentlyViewed } = useStore();
  const [activeSlide, setActiveSlide] = useState(0);
  const dealsScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % PROMO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  const dealProducts = useMemo(
    () =>
      products
        .filter((p) => p.discountPercentage > 0)
        .sort((a, b) => b.discountPercentage - a.discountPercentage),
    [products]
  );

  const featuredProducts = useMemo(() => products.slice(0, 8), [products]);

  const scrollDeals = (direction: 'left' | 'right') => {
    if (!dealsScrollRef.current) return;
    const offset = direction === 'left' ? -340 : 340;
    dealsScrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  const currentSlide = PROMO_SLIDES[activeSlide];

  return (
    <MainLayout>
      {/* Subtle Offline Preview Indicator when Spring Boot isn't running */}
      {usingFallback && (
        <div className="bg-[#DFD7C8] border-b border-[#232220]/10 px-4 py-2 text-center text-[11px] text-[#5F5B55]">
          Preview catalog active — start your Spring Boot server at{' '}
          <code className="text-[#232220]">http://localhost:8080/api</code> to sync live inventory,
          cart, and orders.
        </div>
      )}

      {/* 1. Full-Width Editorial Promotional Banner Slider */}
      <section className="border-b border-[#232220]/10 bg-[#F7F4EE]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-5 space-y-6">
              <div className="flex items-center gap-3 text-[11px] tracking-[0.2em] uppercase text-[#4F5D42]">
                <span className="w-6 h-px bg-[#4F5D42]" />
                <span>{currentSlide.eyebrow}</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[60px] font-normal leading-[1.04] tracking-[-0.01em] text-[#232220]">
                {currentSlide.title}
              </h1>

              <p className="text-sm sm:text-base text-[#5F5B55] leading-relaxed max-w-md font-light">
                {currentSlide.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  to={currentSlide.ctaLink}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-lg bg-[#4F5D42] text-[#F7F4EE] text-xs tracking-[0.18em] uppercase hover:bg-[#3F4B35] active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                >
                  <span>{currentSlide.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/products?sort=discount"
                  className="px-6 py-3.5 rounded-lg border border-[#232220]/30 text-xs tracking-[0.18em] uppercase text-[#232220] hover:border-[#4F5D42] hover:text-[#4F5D42] active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                >
                  View Deals
                </Link>
              </div>

              {/* Slider Controls */}
              <div className="flex items-center gap-4 pt-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveSlide(
                        (prev) => (prev - 1 + PROMO_SLIDES.length) % PROMO_SLIDES.length
                      )
                    }
                    aria-label="Previous banner"
                    className="p-2 rounded-lg border border-[#232220]/20 text-[#232220] hover:bg-[#DFD7C8] active:scale-95 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSlide((prev) => (prev + 1) % PROMO_SLIDES.length)}
                    aria-label="Next banner"
                    className="p-2 rounded-lg border border-[#232220]/20 text-[#232220] hover:bg-[#DFD7C8] active:scale-95 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {PROMO_SLIDES.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      aria-label={`Go to slide ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                        idx === activeSlide ? 'w-8 bg-[#4F5D42]' : 'w-3 bg-[#232220]/20'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Right Asymmetrical Editorial Photo Pair */}
            <div className="lg:col-span-7 relative">
              <div className="relative ml-auto w-full lg:w-[90%]">
                <div className="aspect-[16/11] sm:aspect-[4/3] rounded-xl bg-[#DFD7C8] border border-[#232220]/10 overflow-hidden">
                  <SafeImage
                    src={currentSlide.imageUrl}
                    alt={currentSlide.title}
                    fallbackLabel={currentSlide.title}
                    className="w-full h-full object-cover object-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  />
                </div>
                <div className="hidden sm:block absolute -bottom-6 -left-8 w-40 md:w-48 rounded-xl bg-[#F7F4EE] p-2 border border-[#232220]/12 shadow-sm">
                  <div className="aspect-square rounded-lg bg-[#DFD7C8] overflow-hidden">
                    <SafeImage
                      src={currentSlide.insetImageUrl}
                      alt="Material texture detail"
                      fallbackLabel="Vespera"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Category Horizontal Strip */}
      <section className="py-14 sm:py-16 border-b border-[#232220]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#4F5D42]">
                01 / Categories
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#232220]">
                Shop by Category
              </h2>
            </div>
            <Link
              to="/products"
              className="editorial-link text-xs tracking-[0.16em] uppercase text-[#232220]"
            >
              Browse All &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-4 sm:gap-5">
            {categories.map((cat) => (
              <Link
                key={cat.categoryId}
                to={`/products?categoryId=${cat.categoryId}`}
                className="group min-w-0 p-3 sm:p-4 rounded-xl bg-[#DFD7C8]/45 border border-[#232220]/10 hover:border-[#4F5D42] hover:bg-[#DFD7C8]/80 hover:-translate-y-0.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
              >
                <div className="w-full aspect-[4/3] rounded-lg bg-[#DFD7C8] overflow-hidden border border-[#232220]/8">
                  <SafeImage
                    src={cat.imageUrl}
                    alt={cat.categoryName}
                    categoryName={cat.categoryName}
                    className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 will-change-transform"
                  />
                </div>
                <div className="min-w-0 space-y-1.5 pt-3">
                  <h3 className="font-serif text-lg sm:text-xl text-[#232220] group-hover:text-[#4F5D42] transition-colors leading-tight min-h-[2.5rem]">
                    {cat.categoryName}
                  </h3>
                  <p className="text-xs text-[#5F5B55] line-clamp-2 leading-relaxed min-h-[2rem]">
                    {cat.description}
                  </p>
                  <span className="inline-flex items-center gap-1 text-[11px] tracking-[0.14em] uppercase text-[#4F5D42] pt-1">
                    <span>Explore</span>
                    <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Today's Deals / Best Discounts Carousel */}
      {dealProducts.length > 0 && (
        <section className="py-14 sm:py-16 bg-[#DFD7C8] border-b border-[#CFC5B4]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.2em] uppercase text-[#4F5D42]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>02 / Limited Archive Pricing</span>
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#232220]">
                  Today&apos;s Deals &amp; Best Discounts
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollDeals('left')}
                  aria-label="Scroll deals left"
                  className="p-2 rounded-lg border border-[#232220]/20 bg-[#F7F4EE] hover:bg-[#4F5D42] hover:text-[#F7F4EE] hover:border-[#4F5D42] active:scale-95 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollDeals('right')}
                  aria-label="Scroll deals right"
                  className="p-2 rounded-lg border border-[#232220]/20 bg-[#F7F4EE] hover:bg-[#4F5D42] hover:text-[#F7F4EE] hover:border-[#4F5D42] active:scale-95 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <Link
                  to="/products?sort=discount"
                  className="ml-2 text-xs tracking-[0.16em] uppercase text-[#232220] editorial-link"
                >
                  All Deals &rarr;
                </Link>
              </div>
            </div>

            <div
              ref={dealsScrollRef}
              className="flex items-stretch gap-6 overflow-x-auto pb-4 snap-x snap-mandatory no-scrollbar scroll-smooth"
            >
              {dealProducts.map((product) => (
                <div
                  key={product.productId}
                  className="w-[270px] sm:w-[295px] shrink-0 snap-start flex flex-col"
                >
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Featured & All Products 4-Column Grid */}
      <section className="py-16 sm:py-20 border-b border-[#232220]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#4F5D42]">
                03 / The Ceramic &amp; Linen Edit
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#232220]">
                Featured Products
              </h2>
            </div>

            <Link
              to="/products"
              className="px-6 py-2.5 rounded-lg border border-[#232220] text-xs tracking-[0.16em] uppercase text-[#232220] hover:bg-[#4F5D42] hover:border-[#4F5D42] hover:text-[#F7F4EE] active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            >
              View Full Catalog &rarr;
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="animate-pulse space-y-3 rounded-xl border border-[#232220]/10 p-3">
                  <div className="aspect-[4/5] rounded-lg bg-[#DFD7C8]" />
                  <div className="h-3 w-24 rounded bg-[#DFD7C8]" />
                  <div className="h-5 w-44 rounded bg-[#DFD7C8]" />
                  <div className="h-9 w-full rounded-lg bg-[#DFD7C8]" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
              {featuredProducts.map((product) => (
                <ProductCard key={product.productId} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. Shop by Brand Strip */}
      <section id="brands" className="py-14 sm:py-16 bg-[#DFD7C8] border-b border-[#CFC5B4]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#4F5D42]">
                04 / Partner Ateliers
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#232220]">
                Shop by Brand
              </h2>
            </div>
            <Link
              to="/products"
              className="editorial-link text-xs tracking-[0.16em] uppercase text-[#232220]"
            >
              All Makers &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {brands.map((brand) => (
              <Link
                key={brand.brandId}
                to={`/products?brandId=${brand.brandId}`}
                className="group flex items-center justify-between gap-3 p-4 rounded-xl bg-[#F7F4EE] border border-[#232220]/10 hover:border-[#4F5D42] hover:-translate-y-0.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <BrandLogo
                    brandName={brand.brandName}
                    logoUrl={brand.logoUrl}
                    className="w-12 h-12"
                    textClassName="text-lg"
                  />
                  <div className="min-w-0">
                    <p className="text-[9.5px] tracking-[0.14em] uppercase text-[#4F5D42]">
                      Studio Partner
                    </p>
                    <h3 className="font-serif text-xl text-[#232220] group-hover:text-[#4F5D42] transition-colors truncate">
                      {brand.brandName}
                    </h3>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#5F5B55] group-hover:text-[#4F5D42] group-hover:translate-x-1 transition-all shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Recently Viewed Strip (localStorage) */}
      {recentlyViewed.length > 0 && (
        <section className="py-14 sm:py-16 border-b border-[#232220]/10">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
            <div className="flex items-end justify-between gap-4 mb-8">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.2em] uppercase text-[#4F5D42]">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Your Archive</span>
                </p>
                <h2 className="font-serif text-3xl font-normal text-[#232220]">
                  Recently Viewed
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
              {recentlyViewed.slice(0, 4).map((product) => (
                <ProductCard key={product.productId} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Brand Story Split Section */}
      <BrandStorySection />
    </MainLayout>
  );
}
