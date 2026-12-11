import React, { useState } from 'react';
import {
  BarChart3,
  Boxes,
  FolderKanban,
  Menu,
  Package,
  Receipt,
  Settings as SettingsIcon,
  ShoppingBag,
  Store,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type { PageId, StaffMember, StoreSettings } from '../types';

interface AppShellProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  settings: StoreSettings;
  staff: StaffMember[];
  activeCashier: StaffMember;
  onChangeCashier: (staffId: string) => void;
  lowStockCount: number;
  cartItemCount: number;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: PageId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'pos', label: 'POS Terminal', icon: ShoppingBag },
  { id: 'sales', label: 'Sales History', icon: Receipt },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: FolderKanban },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'inventory', label: 'Inventory', icon: Boxes },
  { id: 'expenses', label: 'Expenses', icon: Wallet },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'staff', label: 'Staff', icon: UserCheck },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
];

export const AppShell: React.FC<AppShellProps> = ({
  activePage,
  onNavigate,
  settings,
  staff,
  activeCashier,
  onChangeCashier,
  lowStockCount,
  cartItemCount,
  children,
}) => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleSelectPage = (page: PageId) => {
    onNavigate(page);
    setMobileNavOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF7F0] text-[#241710]">
      {/* Compact Top Terminal Header */}
      <header className="h-[57px] bg-[#FFFDF9] border-b border-[#E5DBCE] px-4 sm:px-5 flex items-center justify-between gap-4 shrink-0 sticky top-0 z-30">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileNavOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 -ml-1 rounded-xl text-[#3D2C22] hover:bg-[#F3ECE1] transition-colors"
          >
            {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => handleSelectPage('pos')}
            className="flex items-center gap-2.5 text-left shrink-0"
          >
            <div className="w-8 h-8 rounded-xl bg-[#C44D18] text-white flex items-center justify-center shrink-0">
              <Store className="w-4 h-4" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-[#241710] whitespace-nowrap">
              QuickPOS
            </span>
          </button>

          <span className="hidden sm:inline text-[#C9B9A6]" aria-hidden="true">
            /
          </span>
          <span className="hidden sm:inline text-xs font-medium text-[#6B574B] truncate">
            {settings.storeName}
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:flex items-center gap-2 text-xs text-[#6B574B]">
            <label htmlFor="active-cashier-select" className="whitespace-nowrap">
              Cashier:
            </label>
            <select
              id="active-cashier-select"
              value={activeCashier.id}
              onChange={(e) => onChangeCashier(e.target.value)}
              className="rounded-lg bg-[#F7F1E7] border border-[#DFD3C3] px-2.5 py-1.5 text-xs font-semibold text-[#241710] focus:outline-none focus:ring-2 focus:ring-[#C44D18]/30"
            >
              {staff.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </div>

          {activePage !== 'pos' && (
            <button
              type="button"
              onClick={() => handleSelectPage('pos')}
              className="px-3.5 py-1.5 rounded-xl bg-[#C44D18] hover:bg-[#A83E10] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              Open Register{cartItemCount > 0 ? ` (${cartItemCount})` : ''}
            </button>
          )}
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        {/* Desktop Sidebar Rail */}
        <aside className="hidden md:flex flex-col w-[210px] bg-[#F5EFE5] border-r border-[#E5DBCE] py-4 px-3 shrink-0">
          <nav aria-label="Primary navigation" className="space-y-1 flex-1">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activePage === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectPage(id)}
                  className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#C44D18] text-white shadow-sm'
                      : 'text-[#4D3B30] hover:bg-[#EAE0D1] hover:text-[#241710]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{label}</span>
                  </span>
                  {id === 'inventory' && lowStockCount > 0 && (
                    <span
                      className={`text-[11px] font-mono font-semibold tabular-nums ${
                        active ? 'text-[#FFE2D4]' : 'text-[#B86314]'
                      }`}
                    >
                      {lowStockCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="pt-4 mt-4 border-t border-[#E2D6C5] px-2 text-[11px] text-[#7D6A5C] space-y-1">
            <p className="font-semibold text-[#3D2C22] truncate">{activeCashier.name}</p>
            <p className="truncate">{activeCashier.role}</p>
          </div>
        </aside>

        {/* Mobile Navigation Drawer */}
        {mobileNavOpen && (
          <div className="md:hidden fixed inset-0 top-[57px] z-40 flex bg-[#241710]/45 backdrop-blur-[2px]">
            <nav
              aria-label="Mobile navigation"
              className="w-64 bg-[#F5EFE5] border-r border-[#E5DBCE] h-full p-4 space-y-1 overflow-y-auto"
            >
              <div className="pb-3 mb-3 border-b border-[#E2D6C5]">
                <label className="block text-[11px] text-[#6B574B] mb-1">Active Cashier</label>
                <select
                  value={activeCashier.id}
                  onChange={(e) => onChangeCashier(e.target.value)}
                  className="w-full rounded-lg bg-[#FFFDF9] border border-[#DDD0BF] px-2.5 py-2 text-xs font-semibold text-[#241710]"
                >
                  {staff.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name}
                    </option>
                  ))}
                </select>
              </div>

              {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                const active = activePage === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectPage(id)}
                    className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#C44D18] text-white'
                        : 'text-[#4D3B30] hover:bg-[#EAE0D1]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{label}</span>
                    </span>
                    {id === 'inventory' && lowStockCount > 0 && (
                      <span className="text-xs font-mono tabular-nums">{lowStockCount}</span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="flex-1" onClick={() => setMobileNavOpen(false)} />
          </div>
        )}

        {/* Main Viewport */}
        <main className="flex-1 min-w-0 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
};
