// src/components/layout/Sidebar.js
import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  Users,
  Package,
  FileText,
  Receipt,
  Shield,
  Zap,
  LogOut,
} from 'lucide-react';

const Sidebar = () => {
  const { currentView, setCurrentView } = useApp();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'clients', label: 'Customers', icon: Users },
    { id: 'products', label: 'Stocks', icon: Package },
    { id: 'invoices', label: 'Invoices', icon: FileText },
    // { id: 'quotes', label: 'Quotes', icon: Receipt },
    { id: 'warranty', label: 'Warranty', icon: Shield },
  ];

  return (
    <aside className="w-64 bg-white text-gray-800 shadow-lg fixed left-0 top-0 h-screen flex flex-col border-r border-gray-200">
      {/* Logo + Header */}
      <div className="p-6 border-b border-gray-200 flex-shrink-0 bg-gradient-to-r from-orange-50 to-amber-100">
        <div className="flex items-center space-x-3">
          <div className="bg-gradient-to-r from-orange-500 to-amber-400 p-2 rounded-xl shadow-sm">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-gray-900">
              SRI NADIAMMAN BATTERIES
            </h1>
            <p className="text-xs text-gray-600 font-medium">
              Shop Management
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="mt-6 flex-1 overflow-y-auto">
        <ul className="space-y-1 px-3">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;

            return (
              <li key={item.id}>
                <button
                  onClick={() => setCurrentView(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 group
                    ${
                      isActive
                        ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm'
                        : 'text-gray-700 hover:text-orange-600 hover:bg-orange-50'
                    }`}
                >
                  <Icon
                    className={`w-5 h-5 transition-transform duration-200 ${
                      isActive ? 'scale-110' : 'group-hover:scale-110'
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
     <div className="p-5 border-t border-gray-200 bg-gradient-to-t from-orange-50 to-white flex flex-col items-center text-center">
  {/* Logo + Company Name */}
  <div className="mb-2 flex flex-col items-center space-y-2">
    <div className="flex items-center gap-3 bg-white px-3 py-2 rounded-full shadow-sm border border-orange-100">
      {/* Company Logo */}
      <img
        src="/logo.png" // ✅ use public path
        alt="RA Software Solutions"
        className="w-10 h-10 object-cover rounded-full border border-orange-200 shadow-sm"
      />
      <span className="text-sm font-semibold text-orange-600 tracking-wide">
        RA Software Solutions
      </span>
    </div>
  </div>
</div>


    </aside>
  );
};

export default Sidebar;
