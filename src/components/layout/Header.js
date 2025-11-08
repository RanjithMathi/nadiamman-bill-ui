// src/components/layout/Header.js

import React from 'react';
import { Settings, Bell } from 'lucide-react';
import logo from '../../assets/images/logo.jpg'; // 👈 adjust path to your actual logo file

const Header = () => {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
      <div className="flex items-center justify-between px-6 py-4">
        {/* Left Section */}
        <div className="flex items-center">
          <h2 className="text-xl font-semibold text-gray-800">
            Welcome to <span className="text-orange-600">SRI NADIAMMAN BATTERIES</span>
          </h2>
        </div>

        {/* Right Section */}
        <div className="flex items-center space-x-4">
          {/* Notifications */}
          <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          {/* Settings */}
          <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition">
            <Settings className="w-5 h-5" />
          </button>

          {/* Company Logo + Name */}
          <div className="flex items-center space-x-3 pl-4 border-l border-gray-200">
            <div className="w-10 h-10 rounded-full overflow-hidden shadow-sm border border-gray-200">
              <img
                src={logo}
                alt="RA Software Solutions Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="hidden md:block">
              <p className="text-sm font-semibold text-gray-800">RA Software Solutions</p>
              <p className="text-xs text-gray-500">IT & Billing Solutions</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
