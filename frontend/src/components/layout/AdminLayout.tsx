import { useState } from 'react';
import {
  Award,
  ExternalLink,
  FolderTree,
  Images,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Package,
  PhoneCall,
  Settings,
  UserCircle,
  Wrench,
  X,
} from 'lucide-react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BrandLogo } from '@/components/common';
import { useAuth } from '@/contexts/AuthContext';
import { resolveMediaUrl } from '@/utils/formatters';

const ADMIN_NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products Management', icon: Package },
  { to: '/admin/categories', label: 'Categories Management', icon: FolderTree },
  { to: '/admin/brands', label: 'Brands Management', icon: Award },
  { to: '/admin/services', label: 'Services Management', icon: Wrench },
  { to: '/admin/gallery', label: 'Gallery Management', icon: Images },
  { to: '/admin/enquiries', label: 'Customer Enquiries', icon: MessageSquareText },
  { to: '/admin/contact-info', label: 'Contact Information', icon: PhoneCall },
  { to: '/admin/settings', label: 'Website Settings', icon: Settings },
  { to: '/admin/profile', label: 'Admin Profile', icon: UserCircle },
  { to: '/admin/change-password', label: 'Change Password', icon: KeyRound },
];

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const avatarSrc = resolveMediaUrl(admin?.avatarUrl);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#05271D] text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <Link to="/admin" onClick={() => setSidebarOpen(false)}>
          <BrandLogo variant="light" size="sm" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {ADMIN_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#43B02A] text-white shadow-sm'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3 space-y-2">
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between rounded-xl bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-[#C69A48] transition hover:bg-white/10"
        >
          <span>View Customer Website</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-500/15 hover:text-red-200"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F5F8F4] text-[#05271D]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-72 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#05271D]/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#073B28]/10 bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-[#073B28]/15 p-2 text-[#073B28] hover:bg-[#073B28]/5 lg:hidden"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#168A3D]">
                T.S Power Tools
              </p>
              <h1 className="font-display text-base font-bold text-[#073B28] sm:text-lg">
                Administration Console
              </h1>
            </div>
          </div>

          <Link
            to="/admin/profile"
            className="flex items-center gap-2.5 rounded-xl border border-[#073B28]/10 bg-[#F5F8F4] px-3 py-1.5 transition hover:border-[#43B02A]"
          >
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt={admin?.name || 'Admin'}
                className="h-8 w-8 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#073B28] text-xs font-bold text-white">
                {(admin?.name || 'A').slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="hidden text-left sm:block">
              <p className="text-xs font-bold text-[#05271D]">
                {admin?.name || 'Administrator'}
              </p>
              <p className="text-[11px] text-[#05271D]/60">{admin?.email}</p>
            </div>
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
