import React from 'react';
import {
  LayoutDashboard,
  TrendingUp,
  Package,
  Users,
  ShoppingCart,
  Database,
  Lightbulb,
  Settings,
  ChevronLeft,
  ChevronRight,
  Activity
} from 'lucide-react';

export type PageId =
  | 'overview'
  | 'sales'
  | 'products'
  | 'customers'
  | 'orders'
  | 'data'
  | 'insights'
  | 'settings';

interface SidebarProps {
  currentPage: PageId;
  onPageChange: (page: PageId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  onPageChange,
  collapsed,
  onToggleCollapse,
}) => {
  const navItems: { id: PageId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'sales', label: 'Sales Analytics', icon: TrendingUp },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'data', label: 'Data Management', icon: Database },
    { id: 'insights', label: 'Business Insights', icon: Lightbulb },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside
      className={`fixed top-0 left-0 h-screen bg-[#151819] border-r border-white/[0.08] flex flex-col justify-between transition-all duration-300 z-40 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Top Header / Brand Logo */}
      <div>
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/[0.08]">
          <div className="flex items-center space-x-3 overflow-hidden cursor-pointer" onClick={() => onPageChange('overview')}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#10B981] to-[#0d9467] flex items-center justify-center text-[#111315] font-black shadow-lg shadow-[#10B981]/25 shrink-0">
              <Activity className="w-5 h-5 text-[#111315]" />
            </div>
            {!collapsed && (
              <div className="flex flex-col">
                <span className="font-extrabold font-heading text-lg tracking-tight text-[#E8EAE6]">
                  Retail<span className="text-[#10B981]">Pulse</span>
                </span>
                <span className="text-[10px] text-[#929B95] font-semibold tracking-wider uppercase -mt-1">
                  Intelligence
                </span>
              </div>
            )}
          </div>
          <button
            onClick={onToggleCollapse}
            className="p-1.5 rounded-lg text-[#929B95] hover:text-[#E8EAE6] hover:bg-white/5 transition-colors cursor-pointer"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="p-3 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onPageChange(item.id)}
                className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 shadow-lg shadow-[#10B981]/10 font-semibold'
                    : 'text-[#929B95] hover:text-[#E8EAE6] hover:bg-white/[0.04]'
                }`}
                title={collapsed ? item.label : undefined}
              >
                <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-[#10B981]' : 'text-[#929B95]'}`} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile / Quick Info */}
      <div className="p-4 border-t border-white/[0.08]">
        {!collapsed ? (
          <div className="flex items-center space-x-3 p-2 rounded-xl bg-[#1B1F20] border border-white/[0.05]">
            <div className="w-8 h-8 rounded-full bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/30 flex items-center justify-center font-bold text-xs shrink-0">
              RP
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-[#E8EAE6] truncate">E-comm Analyst</p>
              <p className="text-[10px] text-[#929B95] truncate">Portfolio Demo</p>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="w-8 h-8 rounded-full bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/30 flex items-center justify-center font-bold text-xs">
              RP
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
