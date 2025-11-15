import React, { useState, useEffect } from 'react';
import { Shield, Search, Loader } from 'lucide-react';
import { useApp } from '../context/AppContext';
import WarrantyCard from '../components/warranty/WarrantyCard';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { warrantyApi } from '../services/api';

const Warranty = () => {
  const { products } = useApp();

  const [warranties, setWarranties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [error, setError] = useState(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  useEffect(() => {
    fetchWarranties();
  }, []);

  const fetchWarranties = async () => {
    try {
      setLoading(true);
      const response = await warrantyApi.getAll();
      setWarranties(response);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (serialNumber, status) => {
    await warrantyApi.updateStatus(serialNumber, status);
    // Refresh warranties
    fetchWarranties();
  };

  // Filtering
  let filteredWarranties = warranties.filter((warranty) => {
    const matchesSearch = warranty.serialNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || warranty.warrantyStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Sort by purchase date descending (newest first)
  filteredWarranties = [...filteredWarranties].sort((a, b) => new Date(b.purchaseDate) - new Date(a.purchaseDate));

  // Pagination
  const totalPages = Math.ceil(filteredWarranties.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentWarranties = filteredWarranties.slice(startIndex, endIndex);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <Breadcrumbs items={[{ label: 'Warranty Management' }]} />

      <div className="flex-1 overflow-hidden flex flex-col">
        {warranties.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No warranties found</h3>
            <p className="text-gray-600">
              Warranties will appear here once batteries are sold
            </p>
          </div>
        ) : filteredWarranties.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No warranties match your filters</h3>
            <p className="text-gray-600">Try adjusting your search or filter criteria</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow flex flex-col h-full">
            {/* Header */}
            <div className="p-4 border-b bg-gray-50 flex items-center gap-4">
              {/* Search */}
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search by serial number..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="expired">Expired</option>
                <option value="voided">Voided</option>
              </select>

              {/* Count */}
              <div className="text-sm text-gray-600">
                Showing {startIndex + 1}-{Math.min(endIndex, filteredWarranties.length)} of {filteredWarranties.length} warranties
              </div>
            </div>

            {/* Warranty Grid */}
            <div className="flex-1 overflow-auto p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {currentWarranties.map((warranty) => (
                  <WarrantyCard
                    key={warranty.serialNumber}
                    warranty={warranty}
                    onUpdateStatus={handleUpdateStatus}
                  />
                ))}
              </div>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-4 py-2 border-t bg-gray-50 flex items-center justify-between">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>

                <div className="flex items-center space-x-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-2.5 py-1 text-sm font-medium rounded-lg transition-colors ${
                        currentPage === page
                          ? "bg-blue-600 text-white"
                          : "text-gray-700 bg-white border border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            )}

            {/* Footer */}
            <div className="px-4 py-2 border-t bg-gray-50 text-center">
              <p className="text-xs text-gray-500">
                Powered by <span className="font-semibold text-gray-700">RA Software Solutions</span>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Warranty;