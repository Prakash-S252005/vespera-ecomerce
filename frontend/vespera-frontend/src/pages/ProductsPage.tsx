import { Filter, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../hooks/useStore';
import { MainLayout } from '../layouts/MainLayout';
import {
  fetchProducts,
  fetchProductsByBrand,
  fetchProductsByCategory,
  getApiErrorMessage,
  searchProducts,
} from '../services/api';
import type { Product } from '../types';
import { formatINR } from '../utils/formatters';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'discount';

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories, brands } = useStore();

  const urlKeyword = searchParams.get('keyword') ?? '';
  const urlCategoryId = searchParams.get('categoryId');
  const urlCategoryName = searchParams.get('category');
  const urlBrandId = searchParams.get('brandId');
  const urlSort = (searchParams.get('sort') as SortOption | null) ?? 'featured';

  const resolveInitialCategoryIds = () => {
    if (urlCategoryId) {
      const parsed = Number(urlCategoryId);
      if (!Number.isNaN(parsed) && parsed > 0) return [parsed];
    }
    if (urlCategoryName) {
      const matched = categories.find(
        (c) => c.categoryName.toLowerCase() === urlCategoryName.trim().toLowerCase()
      );
      if (matched) return [matched.categoryId];
    }
    return [];
  };

  const resolveInitialBrandIds = () => {
    if (!urlBrandId) return [];
    const parsed = Number(urlBrandId);
    return !Number.isNaN(parsed) && parsed > 0 ? [parsed] : [];
  };

  const [baseProducts, setBaseProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Interactive filter state
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<number[]>(() =>
    resolveInitialCategoryIds()
  );
  const [selectedBrandIds, setSelectedBrandIds] = useState<number[]>(() =>
    resolveInitialBrandIds()
  );
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [minPrice, setMinPrice] = useState<number>(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>(urlSort);

  const [prevUrlKey, setPrevUrlKey] = useState(
    `${urlCategoryId ?? ''}|${urlCategoryName ?? ''}|${urlBrandId ?? ''}|${urlSort}`
  );
  const currentUrlKey = `${urlCategoryId ?? ''}|${urlCategoryName ?? ''}|${urlBrandId ?? ''}|${urlSort}`;
  if (prevUrlKey !== currentUrlKey) {
    setPrevUrlKey(currentUrlKey);
    setSelectedCategoryIds(resolveInitialCategoryIds());
    setSelectedBrandIds(resolveInitialBrandIds());
    setSortBy(urlSort);
  }

  // Fetch products using appropriate Spring Boot REST endpoint
  useEffect(() => {
    let active = true;
    const fetchCatalogSlice = async () => {
      if (urlKeyword.trim()) {
        return searchProducts(urlKeyword.trim());
      }
      if (selectedCategoryIds.length === 1 && selectedBrandIds.length === 0) {
        return fetchProductsByCategory(selectedCategoryIds[0]);
      }
      if (selectedBrandIds.length === 1 && selectedCategoryIds.length === 0) {
        return fetchProductsByBrand(selectedBrandIds[0]);
      }
      const res = await fetchProducts();
      return res.data;
    };

    fetchCatalogSlice()
      .then((items) => {
        if (!active) return;
        setBaseProducts(items);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Failed to load products.'));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [urlKeyword, selectedCategoryIds, selectedBrandIds]);

  const ceilingPrice = useMemo(() => {
    const highest = baseProducts.reduce((max, p) => Math.max(max, p.finalPrice), 10000);
    return Math.max(10000, Math.ceil(highest / 1000) * 1000);
  }, [baseProducts]);

  // Apply multi-criteria client refinements + sorting
  const filteredProducts = useMemo(() => {
    const selectedCatNames = new Set(
      categories
        .filter((c) => selectedCategoryIds.includes(c.categoryId))
        .map((c) => c.categoryName.toLowerCase())
    );
    const selectedBrandNames = new Set(
      brands
        .filter((b) => selectedBrandIds.includes(b.brandId))
        .map((b) => b.brandName.toLowerCase())
    );

    const list = baseProducts.filter((p) => {
      if (selectedCategoryIds.length > 0) {
        const matchesId =
          p.categoryId !== undefined && selectedCategoryIds.includes(p.categoryId);
        const matchesName = selectedCatNames.has(p.categoryName.toLowerCase());
        if (!matchesId && !matchesName) return false;
      }

      if (selectedBrandIds.length > 0) {
        const matchesId = p.brandId !== undefined && selectedBrandIds.includes(p.brandId);
        const matchesName = selectedBrandNames.has(p.brandName.toLowerCase());
        if (!matchesId && !matchesName) return false;
      }

      if (p.finalPrice < minPrice || p.finalPrice > (maxPrice ?? ceilingPrice)) return false;
      if (inStockOnly && (p.productStatus === 'OUT_OF_STOCK' || p.quantity <= 0)) return false;
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.finalPrice - b.finalPrice);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.finalPrice - a.finalPrice);
    } else if (sortBy === 'discount') {
      sorted.sort((a, b) => b.discountPercentage - a.discountPercentage);
    }
    return sorted;
  }, [
    baseProducts,
    categories,
    brands,
    selectedCategoryIds,
    selectedBrandIds,
    minPrice,
    maxPrice,
    ceilingPrice,
    inStockOnly,
    sortBy,
  ]);

  const toggleCategory = (id: number) => {
    setSelectedCategoryIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleBrand = (id: number) => {
    setSelectedBrandIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const clearAllFilters = () => {
    setSelectedCategoryIds([]);
    setSelectedBrandIds([]);
    setMinPrice(0);
    setMaxPrice(null);
    setInStockOnly(false);
    setSortBy('featured');
    setSearchParams({});
  };

  const hasActiveFilters =
    Boolean(urlKeyword) ||
    selectedCategoryIds.length > 0 ||
    selectedBrandIds.length > 0 ||
    minPrice > 0 ||
    (maxPrice !== null && maxPrice < ceilingPrice) ||
    inStockOnly;

  const quickPriceRanges = [
    { label: 'Under ₹1,500', min: 0, max: 1499 },
    { label: '₹1,500 – ₹5,000', min: 1500, max: 5000 },
    { label: '₹5,000 – ₹15,000', min: 5000, max: 15000 },
    { label: 'Above ₹15,000', min: 15001, max: ceilingPrice },
  ];

  const filterSidebarContent = (
    <div className="space-y-8">
      <div className="flex items-center justify-between pb-3 border-b border-[#232220]/12">
        <div className="flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#232220] font-medium">
          <Filter className="w-3.5 h-3.5" />
          <span>Filters</span>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-[11px] tracking-[0.12em] uppercase text-[#4F5D42] hover:underline cursor-pointer"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Category Checkboxes */}
      <div className="space-y-3">
        <p className="text-[11px] tracking-[0.18em] uppercase text-[#5F5B55]">Category</p>
        <div className="space-y-2">
          {categories.map((cat) => (
            <label
              key={cat.categoryId}
              className="flex items-center gap-2.5 text-sm text-[#232220] cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedCategoryIds.includes(cat.categoryId)}
                onChange={() => toggleCategory(cat.categoryId)}
                className="accent-[#4F5D42] w-4 h-4"
              />
              <span>{cat.categoryName}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Brand Checkboxes */}
      <div className="space-y-3">
        <p className="text-[11px] tracking-[0.18em] uppercase text-[#5F5B55]">Brand</p>
        <div className="space-y-2">
          {brands.map((brand) => (
            <label
              key={brand.brandId}
              className="flex items-center gap-2.5 text-sm text-[#232220] cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedBrandIds.includes(brand.brandId)}
                onChange={() => toggleBrand(brand.brandId)}
                className="accent-[#4F5D42] w-4 h-4"
              />
              <span>{brand.brandName}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-[11px] tracking-[0.18em] uppercase text-[#5F5B55]">
          <span>Price Range</span>
          <span className="text-[#232220]">{formatINR(maxPrice ?? ceilingPrice)}</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {quickPriceRanges.map((range) => {
            const rangeMax = Math.min(range.max, ceilingPrice);
            const isSelected =
              minPrice === range.min && (maxPrice ?? ceilingPrice) === rangeMax;
            return (
              <button
                key={range.label}
                type="button"
                onClick={() => {
                  setMinPrice(range.min);
                  setMaxPrice(rangeMax);
                }}
                aria-pressed={isSelected}
                className={`px-2 py-2 rounded-lg border text-[11px] leading-tight active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isSelected
                    ? 'border-[#4F5D42] bg-[#4F5D42] text-[#F7F4EE]'
                    : 'border-[#232220]/15 text-[#232220] hover:border-[#4F5D42] hover:text-[#4F5D42]'
                }`}
              >
                {range.label}
              </button>
            );
          })}
        </div>
        <input
          type="range"
          min={0}
          max={ceilingPrice}
          step={250}
          value={Math.min(maxPrice ?? ceilingPrice, ceilingPrice)}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#4F5D42] cursor-pointer"
          aria-label="Maximum price filter"
        />
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-[#5F5B55] mb-1">
              Min ₹
            </label>
            <input
              type="number"
              min={0}
              value={minPrice}
              onChange={(e) => setMinPrice(Math.max(0, Number(e.target.value)))}
              className="w-full px-2.5 py-1.5 rounded-lg bg-[#F7F4EE] border border-[#232220]/20 text-xs outline-none focus:border-[#4F5D42]"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-[#5F5B55] mb-1">
              Max ₹
            </label>
            <input
              type="number"
              min={0}
              value={maxPrice ?? ceilingPrice}
              onChange={(e) => setMaxPrice(Math.max(0, Number(e.target.value)))}
              className="w-full px-2.5 py-1.5 rounded-lg bg-[#F7F4EE] border border-[#232220]/20 text-xs outline-none focus:border-[#4F5D42]"
            />
          </div>
        </div>
      </div>

      {/* Availability Toggle */}
      <div className="pt-2 border-t border-[#232220]/12">
        <label className="flex items-center justify-between gap-3 cursor-pointer">
          <span className="text-xs tracking-[0.12em] uppercase text-[#232220]">
            In Stock Only
          </span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="accent-[#4F5D42] w-4 h-4"
          />
        </label>
      </div>
    </div>
  );

  return (
    <MainLayout>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-4 pb-12 sm:pt-5 sm:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 overflow-visible">
          {/* Desktop Sticky Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-[130px] self-start">
            <div className="max-h-[calc(100vh-146px)] overflow-y-auto overscroll-contain sidebar-scroll p-5 pb-6 rounded-xl bg-[#DFD7C8] border border-[#CFC5B4]">
              {filterSidebarContent}
            </div>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9 space-y-4">
            {/* Compact Toolbar Row: Filter Chips + Sort Dropdown */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(true)}
                  className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#232220]/20 bg-[#F7F4EE] text-xs tracking-[0.12em] uppercase active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Filters</span>
                </button>

                {urlKeyword && (
                  <button
                    type="button"
                    onClick={() => {
                      const next = new URLSearchParams(searchParams);
                      next.delete('keyword');
                      setSearchParams(next);
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#DFD7C8] text-xs text-[#232220] hover:bg-[#CFC5B4]/80 transition-colors duration-200 cursor-pointer"
                  >
                    <span>{urlKeyword}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}

                {selectedCategoryIds.map((id) => {
                  const cat = categories.find((c) => c.categoryId === id);
                  if (!cat) return null;
                  return (
                    <button
                      key={`cat-${id}`}
                      type="button"
                      onClick={() => toggleCategory(id)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#DFD7C8] text-xs text-[#232220] hover:bg-[#CFC5B4]/80 transition-colors duration-200 cursor-pointer"
                    >
                      <span>{cat.categoryName}</span>
                      <X className="w-3 h-3" />
                    </button>
                  );
                })}

                {selectedBrandIds.map((id) => {
                  const brand = brands.find((b) => b.brandId === id);
                  if (!brand) return null;
                  return (
                    <button
                      key={`brand-${id}`}
                      type="button"
                      onClick={() => toggleBrand(id)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#DFD7C8] text-xs text-[#232220] hover:bg-[#CFC5B4]/80 transition-colors duration-200 cursor-pointer"
                    >
                      <span>{brand.brandName}</span>
                      <X className="w-3 h-3" />
                    </button>
                  );
                })}

                {inStockOnly && (
                  <button
                    type="button"
                    onClick={() => setInStockOnly(false)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#DFD7C8] text-xs text-[#232220] hover:bg-[#CFC5B4]/80 transition-colors duration-200 cursor-pointer"
                  >
                    <span>In Stock Only</span>
                    <X className="w-3 h-3" />
                  </button>
                )}

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="text-xs text-[#4F5D42] hover:underline ml-1 cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0 ml-auto">
                <label
                  htmlFor="catalog-sort"
                  className="text-[11px] tracking-[0.08em] text-[#5F5B55]"
                >
                  Sort:
                </label>
                <select
                  id="catalog-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="w-auto min-w-[130px] px-2.5 py-1.5 rounded-lg bg-[#FFFFFF] border border-[#CFC5B4] text-xs text-[#232220] outline-none focus:border-[#4F5D42] focus:ring-2 focus:ring-[#4F5D42]/15 cursor-pointer transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="discount">Biggest Discount</option>
                </select>
              </div>
            </div>
            {error ? (
              <div className="p-8 rounded-xl bg-[#DFD7C8]/50 border border-[#232220]/15 text-center space-y-3">
                <p className="font-serif text-2xl text-[#232220]">Unable to fetch catalog</p>
                <p className="text-xs text-[#5F5B55]">{error}</p>
              </div>
            ) : isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="animate-pulse space-y-3 rounded-xl border border-[#232220]/10 p-3">
                    <div className="aspect-[4/5] rounded-lg bg-[#DFD7C8]" />
                    <div className="h-4 w-32 rounded bg-[#DFD7C8]" />
                    <div className="h-6 w-48 rounded bg-[#DFD7C8]" />
                    <div className="h-9 w-full rounded-lg bg-[#DFD7C8]" />
                  </div>
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="py-20 px-6 rounded-xl text-center bg-[#DFD7C8]/40 border border-[#232220]/10 space-y-4">
                <p className="font-serif text-3xl text-[#232220]">No products match your selection</p>
                <p className="text-sm text-[#5F5B55] max-w-md mx-auto">
                  Try widening your price range or clearing active category and brand filters.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="px-6 py-2.5 rounded-lg bg-[#232220] text-[#F7F4EE] text-xs tracking-[0.16em] uppercase hover:bg-[#4F5D42] active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.productId} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#232220]/35 animate-backdrop-enter"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative w-80 max-w-full bg-[#F7F4EE] h-full overflow-y-auto no-scrollbar p-6 border-r border-[#232220]/15 z-10 animate-drawer-enter">
            <div className="flex items-center justify-between mb-6">
              <span className="font-serif text-2xl">Filter Products</span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close filters"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterSidebarContent}
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="mt-8 w-full py-3 rounded-lg bg-[#232220] text-[#F7F4EE] text-xs tracking-[0.16em] uppercase active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </MainLayout>
  );
}
