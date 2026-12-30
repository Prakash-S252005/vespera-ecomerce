import { GitCompareArrows, Plus, Trash2, X } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { SafeImage } from '../components/SafeImage';
import { useCatalog } from '../hooks/useCatalog';
import { useStore } from '../hooks/useStore';
import { MainLayout } from '../layouts/MainLayout';
import { formatINR, getStockLabel } from '../utils/formatters';

export function ComparePage() {
  const { compareItems, removeFromCompare, clearCompare, addToCart, toggleCompare } = useStore();
  const { products } = useCatalog();

  const allSpecKeys = useMemo(() => {
    const keys = new Set<string>();
    compareItems.forEach((item) => {
      item.specifications?.forEach((spec) => {
        if (spec.specKey) keys.add(spec.specKey);
      });
    });
    return Array.from(keys);
  }, [compareItems]);

  const availableSuggestions = useMemo(
    () =>
      products
        .filter((p) => !compareItems.some((c) => c.productId === p.productId))
        .slice(0, 6),
    [products, compareItems]
  );

  return (
    <MainLayout>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#232220]/12">
          <div>
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#4F5D42]">
              Side-by-Side Comparison
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#232220]">
              Compare Products
            </h1>
          </div>

          {compareItems.length > 0 && (
            <button
              type="button"
              onClick={clearCompare}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#232220]/25 text-xs tracking-[0.14em] uppercase hover:border-[#232220] active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Comparison</span>
            </button>
          )}
        </div>

        {compareItems.length === 0 ? (
          <div className="py-16 px-6 rounded-xl text-center bg-[#DFD7C8]/40 border border-[#232220]/10 space-y-4">
            <GitCompareArrows className="w-8 h-8 text-[#4F5D42] mx-auto stroke-[1.4]" />
            <h2 className="font-serif text-3xl text-[#232220]">No products selected to compare</h2>
            <p className="text-sm text-[#5F5B55] max-w-md mx-auto">
              Select the compare icon on up to 3 products from the catalog to evaluate pricing,
              materials, and specifications side by side.
            </p>
            <Link
              to="/products"
              className="inline-block px-7 py-3 rounded-lg bg-[#232220] text-[#F7F4EE] text-xs tracking-[0.16em] uppercase hover:bg-[#4F5D42] active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            >
              Browse Catalog
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[#232220]/12 bg-[#F7F4EE]">
            <table className="w-full min-w-[720px] border-collapse">
              <thead>
                <tr className="border-b border-[#232220]/12">
                  <th className="w-48 p-5 text-left align-top bg-[#DFD7C8]/55 text-xs tracking-[0.16em] uppercase text-[#5F5B55] font-medium">
                    Object
                  </th>
                  {compareItems.map((item) => (
                    <th key={item.productId} className="p-5 text-left align-top w-1/3 border-l border-[#232220]/10">
                      <div className="relative space-y-3">
                        <button
                          type="button"
                          onClick={() => removeFromCompare(item.productId)}
                          aria-label={`Remove ${item.productName}`}
                          className="absolute top-2 right-2 p-1.5 rounded-lg bg-[#F7F4EE]/90 border border-[#232220]/15 text-[#232220] hover:text-red-700 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                        <Link
                          to={`/products/${item.productId}`}
                          className="block aspect-[4/3] rounded-lg bg-[#DFD7C8] overflow-hidden border border-[#232220]/10"
                        >
                          <SafeImage
                            src={item.imageUrl}
                            alt={item.productName}
                            categoryName={item.categoryName}
                            className="w-full h-full object-cover"
                          />
                        </Link>
                        <Link
                          to={`/products/${item.productId}`}
                          className="block font-serif text-2xl font-normal text-[#232220] hover:text-[#4F5D42]"
                        >
                          {item.productName}
                        </Link>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#232220]/10 text-sm">
                <tr>
                  <th className="p-4 text-left bg-[#DFD7C8]/55 text-xs tracking-[0.14em] uppercase text-[#5F5B55] font-medium">
                    Price
                  </th>
                  {compareItems.map((item) => (
                    <td key={item.productId} className="p-4 border-l border-[#232220]/10">
                      <span className="font-medium text-[#232220]">{formatINR(item.finalPrice)}</span>
                      {item.discountPercentage > 0 && (
                        <span className="ml-2 text-xs text-[#5F5B55] line-through">
                          {formatINR(item.basePrice)}
                        </span>
                      )}
                    </td>
                  ))}
                </tr>

                <tr>
                  <th className="p-4 text-left bg-[#DFD7C8]/55 text-xs tracking-[0.14em] uppercase text-[#5F5B55] font-medium">
                    Discount
                  </th>
                  {compareItems.map((item) => (
                    <td key={item.productId} className="p-4 border-l border-[#232220]/10">
                      {item.discountPercentage > 0 ? (
                        <span className="px-2 py-0.5 rounded-md bg-[#4F5D42] text-[#F7F4EE] text-xs">
                          {item.discountPercentage}% OFF
                        </span>
                      ) : (
                        <span className="text-[#5F5B55]">—</span>
                      )}
                    </td>
                  ))}
                </tr>

                <tr>
                  <th className="p-4 text-left bg-[#DFD7C8]/55 text-xs tracking-[0.14em] uppercase text-[#5F5B55] font-medium">
                    Brand
                  </th>
                  {compareItems.map((item) => (
                    <td key={item.productId} className="p-4 border-l border-[#232220]/10">
                      {item.brandName}
                    </td>
                  ))}
                </tr>

                <tr>
                  <th className="p-4 text-left bg-[#DFD7C8]/55 text-xs tracking-[0.14em] uppercase text-[#5F5B55] font-medium">
                    Category
                  </th>
                  {compareItems.map((item) => (
                    <td key={item.productId} className="p-4 border-l border-[#232220]/10">
                      {item.categoryName}
                    </td>
                  ))}
                </tr>

                <tr>
                  <th className="p-4 text-left bg-[#DFD7C8]/55 text-xs tracking-[0.14em] uppercase text-[#5F5B55] font-medium">
                    Availability
                  </th>
                  {compareItems.map((item) => (
                    <td key={item.productId} className="p-4 border-l border-[#232220]/10">
                      {getStockLabel(item.productStatus, item.quantity)}
                    </td>
                  ))}
                </tr>

                {allSpecKeys.map((specKey) => (
                  <tr key={specKey}>
                    <th className="p-4 text-left bg-[#DFD7C8]/55 text-xs tracking-[0.14em] uppercase text-[#5F5B55] font-medium">
                      {specKey}
                    </th>
                    {compareItems.map((item) => {
                      const found = item.specifications?.find((s) => s.specKey === specKey);
                      return (
                        <td key={item.productId} className="p-4 border-l border-[#232220]/10 text-[#5F5B55]">
                          {found?.specValue ?? '—'}
                        </td>
                      );
                    })}
                  </tr>
                ))}

                <tr>
                  <th className="p-4 text-left bg-[#DFD7C8]/55 text-xs tracking-[0.14em] uppercase text-[#5F5B55] font-medium">
                    Action
                  </th>
                  {compareItems.map((item) => {
                    const out = item.productStatus === 'OUT_OF_STOCK' || item.quantity <= 0;
                    return (
                      <td key={item.productId} className="p-4 border-l border-[#232220]/10">
                        <button
                          type="button"
                          disabled={out}
                          onClick={() => void addToCart(item, 1)}
                          className={`w-full py-2.5 px-4 rounded-lg text-xs tracking-[0.14em] uppercase transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            out
                              ? 'bg-[#DFD7C8] text-[#5F5B55] cursor-not-allowed'
                              : 'bg-[#232220] text-[#F7F4EE] hover:bg-[#4F5D42] active:scale-[0.98] cursor-pointer'
                          }`}
                        >
                          {out ? 'Out of Stock' : 'Add to Bag'}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* Quick Add Another Object to Compare */}
        {compareItems.length < 3 && availableSuggestions.length > 0 && (
          <div className="pt-4 space-y-4">
            <h2 className="font-serif text-2xl text-[#232220]">
              Add another product to compare
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {availableSuggestions.map((product) => (
                <div
                  key={product.productId}
                  className="p-3 rounded-xl bg-[#DFD7C8]/45 border border-[#232220]/10 flex items-center gap-3"
                >
                  <SafeImage
                    src={product.imageUrl}
                    alt={product.productName}
                    categoryName={product.categoryName}
                    className="w-14 h-16 rounded-lg object-cover bg-[#DFD7C8] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-lg text-[#232220] truncate">
                      {product.productName}
                    </p>
                    <p className="text-xs text-[#5F5B55]">{formatINR(product.finalPrice)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleCompare(product)}
                    className="px-3 py-1.5 rounded-lg border border-[#232220] text-[10px] tracking-[0.14em] uppercase hover:bg-[#4F5D42] hover:border-[#4F5D42] hover:text-[#F7F4EE] active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer shrink-0 inline-flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Compare</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
