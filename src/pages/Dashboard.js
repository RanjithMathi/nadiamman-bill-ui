import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  BatteryFull,
  BatteryWarning,
  BatteryLow,
  Loader,
  TrendingUp,
  FileText,
  Users,
  PackageCheck,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { formatCurrency, getInvoiceStats } from "../utils/helpers";
import RecentActivity from "../components/dashboard/RecentActivity";
import { invoiceApi } from "../services/api";

const Dashboard = () => {
  const { invoices, clients, products, loading } = useApp();
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setStatsLoading(true);
        const backendStats = await invoiceApi.getStats();
        setStats(backendStats);
      } catch (err) {
        console.error("Failed to fetch stats:", err);
        setStats(getInvoiceStats(invoices));
      } finally {
        setStatsLoading(false);
      }
    };
    if (!loading) fetchStats();
  }, [invoices, loading]);

  const totalStock = products.reduce(
    (sum, p) => sum + (p.stock || p.quantity || 0),
    0
  );
  const lowStock = products.filter((p) => {
    const qty = p.stock || p.quantity || 0;
    return qty > 0 && qty <= 5;
  }).length;
  const outOfStock = products.filter(
    (p) => (p.stock || p.quantity || 0) === 0
  ).length;

  if (loading || statsLoading || !stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  const stockCards = [
    {
      title: "Total Stock Units",
      value: totalStock,
      icon: BatteryFull,
      iconBg: "bg-indigo-100 text-indigo-600",
    },
    {
      title: "Low Stock Items",
      value: lowStock,
      icon: BatteryWarning,
      iconBg: "bg-blue-100 text-blue-600",
    },
    {
      title: "Out of Stock",
      value: outOfStock,
      icon: BatteryLow,
      iconBg: "bg-violet-100 text-violet-600",
    },
  ];

  const quickStats = [
    { label: "Total Invoices", value: stats.count, icon: FileText },
    { label: "Active Clients", value: clients.length, icon: Users },
    { label: "Products/Services", value: products.length, icon: PackageCheck },
    {
      label: "Overdue Amount",
      value: formatCurrency(stats.overdue),
      icon: TrendingUp,
    },
  ];

  return (
    <div className="space-y-10 px-4 sm:px-6 md:px-8 pb-16 text-gray-800">
      {/* Header Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between mt-6"
      >
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-indigo-600 to-blue-500 bg-clip-text text-transparent drop-shadow-md">
            SRI NADIAMMAN BATTERIES
          </h1>
          <p className="text-gray-600 mt-2 text-sm md:text-base">
            Track invoices, revenue, and stock performance in one elegant view.
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="mt-4 sm:mt-0 px-6 py-3 bg-gradient-to-r from-indigo-600 to-blue-500 text-white font-medium rounded-xl shadow-md hover:shadow-lg transition-all duration-300"
        >
          + New Invoice
        </motion.button>
      </motion.div>

      {/* Stock Cards Section */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-800 mb-5">
          Stock Overview
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {stockCards.map((card, i) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i }}
            >
              <div className="relative p-6 rounded-2xl bg-gradient-to-br from-indigo-50 to-white shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 text-gray-800 border border-gray-100">
                <div className="flex items-center justify-between mb-3">
                  <div
                    className={`p-2 rounded-lg flex items-center justify-center ${card.iconBg}`}
                  >
                    <card.icon size={26} />
                  </div>
                </div>
                <h3 className="text-sm text-gray-600">{card.title}</h3>
                <p className="text-3xl font-bold mt-1 text-gray-900">
                  {card.value}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <motion.div
          className="lg:col-span-2 border border-gray-100 rounded-2xl bg-gradient-to-br from-indigo-50 to-white shadow-lg p-6 hover:shadow-xl transition"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <h3 className="text-xl font-semibold mb-4 text-indigo-700">
            Recent Activity
          </h3>
          <RecentActivity />
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          className="border border-gray-100 rounded-2xl bg-gradient-to-br from-indigo-50 to-white shadow-lg p-6 hover:shadow-xl transition"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <h3 className="text-xl font-semibold mb-4 text-indigo-700">
            Quick Stats
          </h3>
          <div className="space-y-4 text-sm">
            {quickStats.map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="flex justify-between items-center border-b border-gray-200 pb-3"
              >
                <div className="flex items-center gap-2 text-gray-700">
                  <Icon size={16} />
                  <span>{label}</span>
                </div>
                <span className="font-semibold text-gray-900">{value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
