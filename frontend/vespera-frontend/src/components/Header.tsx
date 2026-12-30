import {
  ChevronDown,
  GitCompareArrows,
  Heart,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useStore } from '../hooks/useStore';
import { SafeImage } from './SafeImage';
import { searchProducts } from '../services/api';
import type { Product } from '../types';
import { formatINR } from '../utils/formatters';

export function Header() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { categories, cartCount, wishlistCount, compareItems } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  const urlKeyword =
    location.pathname === '/products'
      ? new URLSearchParams(location.search).get('keyword')
      : null;

  const [prevUrlKeyword, setPrevUrlKeyword] = useState<string | null>(urlKeyword);
  const [searchTerm, setSearchTerm] = useState(() => urlKeyword ?? '');
  const [liveResults, setLiveResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const searchBoxRef = useRef<HTMLDivElement>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  if (prevUrlKeyword !== urlKeyword) {
    setPrevUrlKeyword(urlKeyword);
    if (urlKeyword !== null) {
      setSearchTerm(urlKeyword);
    }
  }

  // Close popovers on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced live search calling GET /products/search?keyword=
  useEffect(() => {
    const trimmed = searchTerm.trim();
    if (!trimmed) return;

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setIsSearching(true);
      try {
        const matches = await searchProducts(trimmed);
        if (!cancelled) {
          setLiveResults(matches.slice(0, 6));
        }
      } catch {
        if (!cancelled) {
          setLiveResults([]);
        }
      } finally {
        if (!cancelled) {
          setIsSearching(false);
        }
      }
    }, 240);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [searchTerm]);

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    if (q) {
      navigate(`/products?keyword=${encodeURIComponent(q)}`);
    } else {
      navigate('/products');
    }
  };

  const activeCategoryId = new URLSearchParams(location.search).get('categoryId');
  const activeSort = new URLSearchParams(location.search).get('sort');

  return (
    <header className="sticky top-0 z-40 bg-[#F7F4EE]/98 backdrop-blur-sm border-b border-[#232220]/12">
      {/* Row 1: Top Marketplace Bar */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-[70px] flex items-center justify-between gap-3 sm:gap-6">
        {/* Left: Hamburger + Brand Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden p-1.5 -ml-1 rounded-lg text-[#232220] hover:bg-[#DFD7C8]/70 hover:text-[#4F5D42] active:scale-95 transition-[background-color,color,transform] duration-300 ease-[var(--ease-butter)] cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link
            to="/"
            className="font-serif text-2xl sm:text-[28px] tracking-[0.24em] font-normal text-[#232220] uppercase select-none transition-opacity duration-300 ease-[var(--ease-butter)] hover:opacity-80"
          >
            VESPERA
          </Link>
        </div>

        {/* Center: Prominent Search Bar with Live Dropdown */}
        <div ref={searchBoxRef} className="hidden md:block flex-1 max-w-2xl relative">
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-stretch rounded-xl overflow-hidden border border-[#232220]/20 focus-within:border-[#4F5D42] focus-within:ring-2 focus-within:ring-[#4F5D42]/20 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-within:shadow-sm"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#5F5B55] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchTerm}
                onFocus={() => setDropdownOpen(true)}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchTerm(val);
                  if (!val.trim()) {
                    setLiveResults([]);
                    setIsSearching(false);
                  }
                  setDropdownOpen(true);
                }}
                placeholder="Search electronics, appliances, clothing, gadgets, brands..."
                className="w-full h-10 pl-10 pr-4 bg-[#FFFFFF] text-sm text-[#232220] placeholder:text-[#5F5B55]/80 outline-none transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                aria-label="Search products"
              />
            </div>
            <button
              type="submit"
              className="h-10 px-5 bg-[#4F5D42] text-[#FFFFFF] text-[11px] tracking-[0.16em] uppercase hover:bg-[#3F4B35] active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer shrink-0"
            >
              Search
            </button>
          </form>

          {/* Live Search Results Dropdown */}
          {dropdownOpen && searchTerm.trim().length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1.5 rounded-xl bg-[#F7F4EE] border border-[#232220]/15 shadow-xl z-50 max-h-[420px] overflow-y-auto no-scrollbar animate-modal-in">
              <div className="px-4 py-2.5 bg-[#DFD7C8]/50 border-b border-[#232220]/10 flex items-center justify-between text-[11px] tracking-[0.14em] uppercase text-[#5F5B55]">
                <span>{isSearching ? 'Searching catalog...' : `Results for "${searchTerm.trim()}"`}</span>
                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate(`/products?keyword=${encodeURIComponent(searchTerm.trim())}`);
                  }}
                  className="text-[#4F5D42] hover:underline cursor-pointer"
                >
                  View all results &rarr;
                </button>
              </div>

              {!isSearching && liveResults.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-[#5F5B55]">
                  No products matched &ldquo;{searchTerm.trim()}&rdquo;. Press Enter to browse all filters.
                </div>
              ) : (
                <ul className="divide-y divide-[#232220]/8">
                  {liveResults.map((product) => (
                    <li key={product.productId}>
                      <button
                        type="button"
                        onClick={() => {
                          setDropdownOpen(false);
                          navigate(`/products/${product.productId}`);
                        }}
                        className="w-full px-4 py-3 flex items-center gap-3.5 text-left hover:bg-[#DFD7C8]/50 transition-colors cursor-pointer"
                      >
                        <SafeImage
                          src={product.imageUrl}
                          alt={product.productName}
                          categoryName={product.categoryName}
                          className="w-11 h-14 object-cover bg-[#DFD7C8] border border-[#232220]/10 rounded-lg shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-serif text-base text-[#232220] truncate">
                            {product.productName}
                          </p>
                          <p className="text-[11px] tracking-[0.1em] uppercase text-[#5F5B55] truncate">
                            {product.brandName} &bull; {product.categoryName}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-medium text-[#232220]">
                            {formatINR(product.finalPrice)}
                          </p>
                          {product.discountPercentage > 0 && (
                            <p className="text-[10px] text-[#4F5D42]">
                              {product.discountPercentage}% OFF
                            </p>
                          )}
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Right Quick Actions */}
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          {/* Account Dropdown */}
          <div ref={accountMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setAccountMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs text-[#232220] hover:bg-[#DFD7C8]/70 active:scale-[0.97] transition-[background-color,color,transform] duration-300 ease-[var(--ease-butter)] cursor-pointer"
              aria-expanded={accountMenuOpen}
              aria-label="Account menu"
            >
              <User className="w-[18px] h-[18px] stroke-[1.6]" />
              <span className="hidden sm:inline max-w-[110px] truncate font-medium">
                {isAuthenticated ? user?.fullName.split(' ')[0] : 'Sign In'}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#5F5B55] transition-transform duration-300 ease-[var(--ease-butter)] ${
                  accountMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {accountMenuOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-60 rounded-xl bg-[#F7F4EE] border border-[#232220]/15 shadow-xl z-50 py-2 overflow-hidden animate-modal-in">
                {isAuthenticated ? (
                  <>
                    <div className="px-4 py-2.5 border-b border-[#232220]/10">
                      <p className="font-serif text-lg text-[#232220] leading-tight truncate">
                        {user?.fullName}
                      </p>
                      <p className="text-[11px] text-[#5F5B55] truncate">{user?.email}</p>
                      <span className="inline-block mt-1.5 px-2 py-0.5 bg-[#DFD7C8] rounded-md text-[10px] tracking-[0.14em] uppercase text-[#4F5D42]">
                        {user?.role}
                      </span>
                    </div>

                    <Link
                      to="/account?tab=profile"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-[#232220] hover:bg-[#DFD7C8]/60 transition-colors"
                    >
                      <User className="w-4 h-4 text-[#5F5B55]" />
                      <span>My Profile</span>
                    </Link>

                    <Link
                      to="/account?tab=addresses"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-[#232220] hover:bg-[#DFD7C8]/60 transition-colors"
                    >
                      <MapPin className="w-4 h-4 text-[#5F5B55]" />
                      <span>Saved Addresses</span>
                    </Link>

                    <Link
                      to="/account?tab=orders"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-[#232220] hover:bg-[#DFD7C8]/60 transition-colors"
                    >
                      <Package className="w-4 h-4 text-[#5F5B55]" />
                      <span>My Orders</span>
                    </Link>

                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-[#4F5D42] font-medium hover:bg-[#DFD7C8]/60 transition-colors border-t border-[#232220]/10"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>Admin Dashboard</span>
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        logout();
                        navigate('/');
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-[#232220] hover:bg-[#DFD7C8]/60 transition-colors border-t border-[#232220]/10 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 text-[#5F5B55]" />
                      <span>Sign Out</span>
                    </button>
                  </>
                ) : (
                  <div className="p-4 space-y-2.5">
                    <p className="font-serif text-lg text-[#232220]">Welcome to Vespera</p>
                    <p className="text-xs text-[#5F5B55] leading-relaxed">
                      Sign in to sync your bag, wishlist, saved addresses, and orders.
                    </p>
                    <div className="pt-1 flex flex-col gap-2">
                      <Link
                        to="/login"
                        onClick={() => setAccountMenuOpen(false)}
                        className="w-full py-2.5 bg-[#232220] text-[#F7F4EE] rounded-lg text-center text-[11px] tracking-[0.16em] uppercase hover:bg-[#4F5D42] active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] flex items-center justify-center gap-1.5"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        <span>Sign In</span>
                      </Link>
                      <Link
                        to="/register"
                        onClick={() => setAccountMenuOpen(false)}
                        className="w-full py-2 border border-[#232220]/30 rounded-lg text-center text-[11px] tracking-[0.16em] uppercase text-[#232220] hover:border-[#4F5D42] active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      >
                        Create Account
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Orders Shortcut */}
          <Link
            to="/account?tab=orders"
            className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs text-[#232220] hover:bg-[#DFD7C8]/70 active:scale-[0.97] transition-[background-color,color,transform] duration-300 ease-[var(--ease-butter)]"
            title="My Orders"
          >
            <Package className="w-[18px] h-[18px] stroke-[1.6]" />
            <span>Orders</span>
          </Link>

          {/* Wishlist Link */}
          <Link
            to="/wishlist"
            className="relative inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs text-[#232220] hover:bg-[#DFD7C8]/70 active:scale-[0.97] transition-[background-color,color,transform] duration-300 ease-[var(--ease-butter)]"
            aria-label="Wishlist"
          >
            <Heart className="w-[18px] h-[18px] stroke-[1.6]" />
            <span className="hidden lg:inline">Wishlist</span>
            {wishlistCount > 0 && (
              <span className="min-w-[18px] h-[18px] px-1 bg-[#4F5D42] text-[#FFFFFF] text-[10px] font-medium flex items-center justify-center rounded-full">
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* Cart Link */}
          <Link
            to="/cart"
            className="relative inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs text-[#232220] hover:bg-[#DFD7C8]/75 active:scale-[0.97] transition-[background-color,color,transform] duration-300 ease-[var(--ease-butter)]"
            aria-label="Shopping Bag"
          >
            <ShoppingBag className="w-[18px] h-[18px] stroke-[1.6]" />
            <span className="hidden sm:inline font-medium">Bag</span>
            {cartCount > 0 && (
              <span className="min-w-[18px] h-[18px] px-1 bg-[#4F5D42] text-[#FFFFFF] text-[10px] font-medium flex items-center justify-center rounded-full">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="md:hidden px-4 pb-3">
        <form
          onSubmit={handleSearchSubmit}
          className="flex items-stretch rounded-xl overflow-hidden border border-[#232220]/15 focus-within:border-[#4F5D42] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#5F5B55] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search electronics, appliances, clothing, gadgets, brands..."
              className="w-full h-9 pl-9 pr-3 bg-[#DFD7C8]/60 focus:bg-[#F7F4EE] text-sm text-[#232220] outline-none transition-colors duration-300 ease-[var(--ease-butter)]"
            />
          </div>
          <button
            type="submit"
            className="h-9 px-4 bg-[#232220] text-[#F7F4EE] text-[11px] tracking-[0.14em] uppercase hover:bg-[#4F5D42] transition-colors duration-300 ease-[var(--ease-butter)]"
          >
            Go
          </button>
        </form>
      </div>

      {/* Row 2: Live Category Strip */}
      <div className="bg-[#DFD7C8] border-t border-[#CFC5B4]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-11 flex items-center justify-between gap-4 overflow-x-auto no-scrollbar scroll-smooth">
          <nav className="flex items-center gap-1 shrink-0" aria-label="Category navigation">
            <Link
              to="/products"
              className={`relative text-[10.5px] tracking-[0.12em] uppercase whitespace-nowrap px-2.5 py-1.5 rounded-lg transition-[background-color,color,transform] duration-300 ease-[var(--ease-butter)] active:scale-[0.97] ${
                location.pathname === '/products' && !activeCategoryId && activeSort !== 'discount'
                  ? 'text-[#4F5D42] font-semibold bg-[#F7F4EE] shadow-[inset_0_-2px_0_#4F5D42]'
                  : 'text-[#232220] hover:text-[#4F5D42] hover:bg-[#F7F4EE]/60'
              }`}
            >
              All Products
            </Link>

            {categories.map((cat) => {
              const isActive =
                location.pathname === '/products' &&
                activeCategoryId === String(cat.categoryId);
              return (
                <Link
                  key={cat.categoryId}
                  to={`/products?categoryId=${cat.categoryId}`}
                  className={`relative text-[10.5px] tracking-[0.12em] uppercase whitespace-nowrap px-2.5 py-1.5 rounded-lg transition-[background-color,color,transform] duration-300 ease-[var(--ease-butter)] active:scale-[0.97] ${
                    isActive
                      ? 'text-[#4F5D42] font-semibold bg-[#F7F4EE] shadow-[inset_0_-2px_0_#4F5D42]'
                      : 'text-[#232220] hover:text-[#4F5D42] hover:bg-[#F7F4EE]/60'
                  }`}
                >
                  {cat.categoryName}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 shrink-0 pl-3 border-l border-[#232220]/12">
            <Link
              to="/products?sort=discount"
              className={`text-[10.5px] tracking-[0.12em] uppercase whitespace-nowrap px-2.5 py-1.5 rounded-lg transition-[background-color,color,transform] duration-300 ease-[var(--ease-butter)] active:scale-[0.97] ${
                activeSort === 'discount'
                  ? 'text-[#4F5D42] font-semibold bg-[#F7F4EE]/80'
                  : 'text-[#4F5D42] hover:text-[#232220] hover:bg-[#DFD7C8]/70'
              }`}
            >
              Top Deals
            </Link>
            <Link
              to="/#brands"
              className="text-[10.5px] tracking-[0.12em] uppercase whitespace-nowrap px-2.5 py-1.5 rounded-lg text-[#232220]/80 hover:text-[#4F5D42] hover:bg-[#DFD7C8]/70 transition-[background-color,color,transform] duration-300 ease-[var(--ease-butter)] active:scale-[0.97]"
            >
              Brands
            </Link>
            <Link
              to="/compare"
              className="inline-flex items-center gap-1.5 text-[10.5px] tracking-[0.12em] uppercase whitespace-nowrap px-2.5 py-1.5 rounded-lg text-[#232220]/80 hover:text-[#4F5D42] hover:bg-[#DFD7C8]/70 transition-[background-color,color,transform] duration-300 ease-[var(--ease-butter)] active:scale-[0.97]"
            >
              <GitCompareArrows className="w-3.5 h-3.5" />
              <span>Compare</span>
              {compareItems.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#4F5D42] text-[#F7F4EE] text-[9px] font-medium">
                  {compareItems.length}
                </span>
              )}
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                className="text-[10.5px] tracking-[0.12em] uppercase whitespace-nowrap px-2.5 py-1.5 rounded-lg text-[#4F5D42] font-medium hover:text-[#232220] hover:bg-[#DFD7C8]/70 transition-[background-color,color,transform] duration-300 ease-[var(--ease-butter)] active:scale-[0.97]"
              >
                Admin
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#F7F4EE] border-t border-[#232220]/12 px-5 py-5 space-y-4 animate-dropdown-enter">
          <div className="space-y-2">
            <p className="text-[10px] tracking-[0.18em] uppercase text-[#4F5D42]">Browse</p>
            <Link
              to="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-sm text-[#232220] border-b border-[#232220]/8"
            >
              All Products
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.categoryId}
                to={`/products?categoryId=${cat.categoryId}`}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1.5 text-sm text-[#232220] border-b border-[#232220]/8"
              >
                {cat.categoryName}
              </Link>
            ))}
          </div>

          <div className="space-y-2 pt-2">
            <p className="text-[10px] tracking-[0.18em] uppercase text-[#4F5D42]">Account &amp; Tools</p>
            <Link
              to="/wishlist"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-sm text-[#232220]"
            >
              Wishlist ({wishlistCount})
            </Link>
            <Link
              to="/cart"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-sm text-[#232220]"
            >
              Shopping Bag ({cartCount})
            </Link>
            <Link
              to="/compare"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-sm text-[#232220]"
            >
              Compare Products
            </Link>
            <Link
              to="/account?tab=orders"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-sm text-[#232220]"
            >
              My Orders
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1.5 text-sm text-[#4F5D42] font-medium"
              >
                Admin Dashboard
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
