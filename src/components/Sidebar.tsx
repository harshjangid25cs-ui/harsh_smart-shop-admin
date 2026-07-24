import { 
  LayoutDashboard, ShoppingBag, Settings as SettingsIcon, LogOut,
  Package, Ticket, Star, BarChart3, Headphones, ChevronDown, ChevronRight
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useState } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

interface SidebarProps {
  appName: string;
  onLogout: () => void;
}

export default function Sidebar({ appName, onLogout }: SidebarProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    products: false,
    settings: false,
  });

  const toggleExpand = (key: string) => {
    setExpanded(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const NavItem = ({ to, icon: Icon, label, exact = false, nested = false }: any) => (
    <NavLink
      to={to}
      end={exact}
      className={({ isActive }) => cn(
        "flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors",
        nested ? "pl-11 pr-4 py-2 text-sm" : "",
        isActive 
          ? "bg-white text-black shadow-sm" 
          : "text-gray-500 hover:bg-black/5 hover:text-gray-900"
      )}
    >
      {!nested && <Icon size={18} className="text-inherit opacity-70" />}
      {label}
    </NavLink>
  );

  return (
    <aside className="flex w-64 flex-col bg-[#F5F5F7] border-r border-gray-200/60 h-screen overflow-y-auto">
      <div className="flex h-16 shrink-0 items-center px-8 border-b border-gray-200/60 sticky top-0 bg-[#F5F5F7] z-10">
        <h2 className="text-lg font-semibold tracking-tight text-gray-900">{appName}</h2>
      </div>
      
      <nav className="flex-1 space-y-1 p-4">
        <NavItem to="/admin" exact icon={LayoutDashboard} label="Dashboard" />
        
        {/* Products Group */}
        <div className="pt-2">
          <button 
            onClick={() => toggleExpand('products')}
            className="flex w-full items-center justify-between px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-900"
          >
            <div className="flex items-center gap-3">
              <Package size={18} className="opacity-70" />
              Products
            </div>
            {expanded.products ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
          
          {expanded.products && (
            <div className="mt-1 space-y-1">
              <NavItem to="/admin/products" exact nested label="All Products" />
              <NavItem to="/admin/products/add" nested label="Add Product" />
              <NavItem to="/admin/products/alerts" nested label="Inventory Alerts" />
            </div>
          )}
        </div>

        <NavItem to="/admin/orders" icon={ShoppingBag} label="Orders" />
        
        <NavItem to="/admin/promotions" icon={Ticket} label="Promotions" />
        <NavItem to="/admin/reviews" icon={Star} label="Reviews" />
        <NavItem to="/admin/analytics" icon={BarChart3} label="Analytics" />
        <NavItem to="/admin/support" icon={Headphones} label="Support" />
        
        {/* Settings Group */}
        <div className="pt-2">
          <button 
            onClick={() => toggleExpand('settings')}
            className="flex w-full items-center justify-between px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-900"
          >
            <div className="flex items-center gap-3">
              <SettingsIcon size={18} className="opacity-70" />
              Settings
            </div>
            {expanded.settings ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
          
          {expanded.settings && (
            <div className="mt-1 space-y-1">
              <NavItem to="/admin/settings" exact nested label="General Settings" />
              <NavItem to="/admin/settings/profile" nested label="Store Profile" />
              <NavItem to="/admin/settings/notifications" nested label="Notifications" />
            </div>
          )}
        </div>
      </nav>
      
      <div className="p-4 shrink-0 border-t border-gray-200/60 sticky bottom-0 bg-[#F5F5F7]">
        <button
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-500 transition-colors hover:bg-black/5 hover:text-gray-900"
        >
          <LogOut size={18} className="opacity-70" />
          Log Out
        </button>
      </div>
    </aside>
  );
}

