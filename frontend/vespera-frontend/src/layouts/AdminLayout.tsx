import {
  ArrowLeft,
  FolderTree,
  LayoutDashboard,
  Menu,
  Package,
  ShoppingCart,
  Tag,
  TicketPercent,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export type AdminTabKey =
  | 'overview'
  | 'products'
  | 'categories'
  | 'brands'
  | 'coupons'
  | 'orders'
  | 'users';

interface AdminLayoutProps {
  activeTab: AdminTabKey;
  onSelectTab: (tab: AdminTabKey) => void;
  children: ReactNode;
}

const ADMIN_NAV_ITEMS: { key: AdminTabKey; label: string; icon: typeof LayoutDashboard }[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'products', label: 'Products', icon: Package },
  { key: 'categories', label: 'Categories', icon: FolderTree },
  { key: 'brands', label: 'Brands', icon: Tag },
  { key: 'coupons', label: 'Coupons', icon: TicketPercent },
  { key: 'orders', label: 'Orders', icon: ShoppingCart },
  { key: 'users', label: 'Users', icon: Users },
];

export function AdminLayout({ activeTab, onSelectTab, children }: AdminLayoutProps) {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[#F7F4EE] text-[#232220]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#232220]/30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Editorial Admin Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#E6E0D6] border-r border-[#232220]/12 flex flex-col justify-between transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="px-6 py-6 border-b border-[#232220]/12 flex items-center justify-between">
            <div>
              <Link
                to="/"
                className="font-serif text-2xl tracking-[0.22em] uppercase text-[#232220]"
              >
                VESPERA
              </Link>
              <p className="text-[10px] tracking-[0.18em] uppercase text-[#5B634E] mt-1">
                Atelier Admin Console
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 text-[#232220]"
              aria-label="Close sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="p-4 space-y-1" aria-label="Admin sections">
            {ADMIN_NAV_ITEMS.map(({ key, label, icon: Icon }) => {
              const active = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    onSelectTab(key);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 text-xs tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#232220] text-[#F7F4EE]'
                      : 'text-[#232220] hover:bg-[#F7F4EE]/70'
                  }`}
                >
                  <Icon className="w-4 h-4 stroke-[1.6]" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-5 border-t border-[#232220]/12 space-y-3">
          {user && (
            <div className="text-xs">
              <p className="font-medium text-[#232220] truncate">{user.fullName}</p>
              <p className="text-[11px] text-[#5F5B55] truncate">{user.email}</p>
            </div>
          )}
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs tracking-[0.14em] uppercase text-[#5B634E] hover:text-[#232220] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Storefront</span>
          </Link>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-5 sm:px-8 border-b border-[#232220]/12 bg-[#F7F4EE] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 text-[#232220]"
              aria-label="Open admin sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-serif text-2xl capitalize text-[#232220]">
              {activeTab} Management
            </h1>
          </div>

          <Link
            to="/products"
            className="text-xs tracking-[0.14em] uppercase text-[#5F5B55] hover:text-[#232220]"
          >
            View Live Catalog &rarr;
          </Link>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-[1320px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
