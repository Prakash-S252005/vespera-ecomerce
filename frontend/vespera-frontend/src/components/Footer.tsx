import { ArrowRight, Check } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useStore } from '../hooks/useStore';

export function Footer() {
  const { categories } = useStore();
  const { isAdmin } = useAuth();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-[#232220] text-[#F7F4EE] border-t border-[#232220] pt-16 pb-10">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 pb-14 border-b border-[#F7F4EE]/15">
          {/* Newsletter Column */}
          <div className="lg:col-span-5 space-y-5">
            <p className="text-[11px] tracking-[0.18em] uppercase text-[#DFD7C8]">
              The Vespera Letter
            </p>
            <h3 className="font-serif text-3xl sm:text-4xl font-normal leading-tight text-[#F7F4EE]">
              Notes on quiet living, small-batch studio releases, and seasonal essays.
            </h3>

            {subscribed ? (
              <div className="inline-flex items-center gap-2.5 py-3 px-4 rounded-lg bg-[#4F5D42] text-[#FFFFFF] text-xs tracking-[0.12em] uppercase">
                <Check className="w-4 h-4 text-[#FFFFFF]" />
                <span>Welcome to the Vespera journal.</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 pt-2 max-w-md">
                <label htmlFor="footer-newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="footer-newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="flex-1 bg-transparent border-b border-[#DFD7C8]/40 focus:border-[#DFD7C8] outline-none py-2.5 text-sm text-[#F7F4EE] placeholder:text-[#DFD7C8]/65 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-[#4F5D42] text-xs tracking-[0.16em] uppercase text-[#FFFFFF] hover:bg-[#3F4B35] active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                >
                  <span>Subscribe</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>

          {/* Marketplace Navigation Columns */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 lg:pl-12">
            <div className="space-y-3.5">
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#DFD7C8]/75">Shop</p>
              <ul className="space-y-2 text-sm text-[#F7F4EE]/85">
                <li>
                  <Link to="/products" className="editorial-link hover:text-[#FFFFFF]">
                    All Products
                  </Link>
                </li>
                <li>
                  <Link to="/products?sort=discount" className="editorial-link hover:text-[#FFFFFF]">
                    Top Deals
                  </Link>
                </li>
                {categories.slice(0, 4).map((cat) => (
                  <li key={cat.categoryId}>
                    <Link to={`/products?categoryId=${cat.categoryId}`} className="editorial-link hover:text-[#FFFFFF]">
                      {cat.categoryName}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3.5">
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#DFD7C8]/75">Account</p>
              <ul className="space-y-2 text-sm text-[#F7F4EE]/85">
                <li>
                  <Link to="/account?tab=profile" className="editorial-link hover:text-[#FFFFFF]">
                    My Profile
                  </Link>
                </li>
                <li>
                  <Link to="/account?tab=orders" className="editorial-link hover:text-[#FFFFFF]">
                    My Orders
                  </Link>
                </li>
                <li>
                  <Link to="/wishlist" className="editorial-link hover:text-[#FFFFFF]">
                    Wishlist
                  </Link>
                </li>
                <li>
                  <Link to="/cart" className="editorial-link hover:text-[#FFFFFF]">
                    Shopping Bag
                  </Link>
                </li>
                <li>
                  <Link to="/compare" className="editorial-link hover:text-[#FFFFFF]">
                    Compare Products
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3.5">
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#DFD7C8]/75">Atelier</p>
              <ul className="space-y-2 text-sm text-[#F7F4EE]/85">
                <li>
                  <Link to="/#brand-story" className="editorial-link hover:text-[#FFFFFF]">
                    Philosophy
                  </Link>
                </li>
                <li>
                  <Link to="/#brands" className="editorial-link hover:text-[#FFFFFF]">
                    Partner Makers
                  </Link>
                </li>
                {isAdmin && (
                  <li>
                    <Link to="/admin" className="editorial-link text-[#DFD7C8]">
                      Admin Console
                    </Link>
                  </li>
                )}
                <li>
                  <span className="text-[#DFD7C8]/75">concierge@vespera.studio</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#DFD7C8]/80">
          <div className="flex items-center gap-4">
            <span className="font-serif text-base tracking-[0.22em] text-[#F7F4EE] uppercase">
              VESPERA
            </span>
            <span>&bull;</span>
            <span>Objects shaped for quiet living.</span>
          </div>
          <p>© 2026 Vespera</p>
        </div>
      </div>
    </footer>
  );
}
