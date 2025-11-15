import React, { useState, useEffect } from 'react';
import { Plus, FileText, Eye, Edit2, Trash2, Loader } from 'lucide-react';
import { useApp } from '../context/AppContext';
import Modal from '../components/common/Modal';
import QuoteForm from '../components/quotes/QuoteForm';
import QuotePreview from '../components/quotes/QuotePreview';
import { formatCurrency, formatDate } from '../utils/helpers';
import Breadcrumbs from '../components/common/Breadcrumbs';

const Quotes = () => {
  const {
    quotes,
    addQuote,
    updateQuote,
    updateQuoteStatus,
    deleteQuote,
    clients,
    products,
    loading
  } = useApp();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [editingQuote, setEditingQuote] = useState(null);
  const [previewQuote, setPreviewQuote] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Calculate pagination
  const totalPages = Math.ceil(quotes.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentQuotes = quotes.slice(startIndex, endIndex);

  // Reset to page 1 when quotes change
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(1);
    }
  }, [quotes.length, currentPage, totalPages]);

  // ✅ Get client name
  const getClientName = (clientId) => {
    const client = clients.find((c) => c.id === clientId);
    return client?.name || 'Unknown Client';
  };

  // ✅ Extract product names
  const getProductNames = (quoteItems) => {
    if (!quoteItems || quoteItems.length === 0) return '-';
    return quoteItems
      .map((item) => item.product?.name || 'Unknown Product')
      .join(', ');
  };

  // ✅ Extract product quantities
  const getProductQuantities = (quoteItems) => {
    if (!quoteItems || quoteItems.length === 0) return '-';
    return quoteItems.map((item) => item.quantity).join(', ');
  };

  // ✅ Save quote (Create or Update)
  const handleSave = async (formData) => {
    try {
      setSaving(true);
      setError(null);

      const quoteData = {
        clientId: formData.clientId,
        quoteNumber: formData.quoteNumber,
        date: formData.date,
        validUntil: formData.validUntil,
        tax: formData.tax || 0,
        discount: formData.discount || 0,
        status: formData.status,
        notes: formData.notes || '',
        items: formData.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.price
        }))
      };

      if (editingQuote) {
        await updateQuote(editingQuote.id, quoteData);
      } else {
        await addQuote(quoteData);
      }

      setIsFormOpen(false);
      setEditingQuote(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // ✅ Change quote status
  const handleStatusChange = async (quoteId, newStatus) => {
    try {
      await updateQuoteStatus(quoteId, newStatus);
    } catch (err) {
      alert('Failed to update status: ' + err.message);
    }
  };

  // ✅ Delete quote
  const handleDelete = async (quoteId) => {
    if (window.confirm('Delete this quote?')) {
      try {
        await deleteQuote(quoteId);
      } catch (err) {
        alert('Failed to delete quote: ' + err.message);
      }
    }
  };

  // ✅ Open create modal
  const openCreateModal = () => {
    if (clients.length === 0) {
      alert('Please add at least one client first');
      return;
    }
    if (products.length === 0) {
      alert('Please add at least one product/service first');
      return;
    }
    setEditingQuote(null);
    setError(null);
    setIsFormOpen(true);
  };

  const openEditModal = (quote) => {
    setEditingQuote(quote);
    setError(null);
    setIsFormOpen(true);
  };

  const openPreviewModal = (quote) => {
    setPreviewQuote(quote);
    setIsPreviewOpen(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* ✅ Breadcrumb */}
      <Breadcrumbs
        items={[
          { label: 'Quotes', path: '/quotes' }
        ]}
      />
      {/* Scrollable Table Container */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {quotes.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No quotes yet
            </h3>
            <p className="text-gray-600 mb-6">
              Create your first quote to get started
            </p>
            <button
              onClick={openCreateModal}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              Create Your First Quote
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow flex flex-col flex-1 overflow-hidden">
            <div className="p-4 border-b bg-gray-50 flex items-center justify-between flex-shrink-0">
              <button
                onClick={openCreateModal}
                className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition-colors"
                title="Create Quote"
              >
                <Plus className="w-5 h-5" />
              </button>
              <div className="text-sm text-gray-600">
                Showing {startIndex + 1}-{Math.min(endIndex, quotes.length)} of {quotes.length} quotes
              </div>
            </div>

            <div className="flex-1 overflow-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b sticky top-0 z-10">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Quote
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Client
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Products
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Quantity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Valid Until
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200 bg-white">
                  {currentQuotes.map((quote) => (
                    <tr key={quote.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">
                          {quote.quoteNumber}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {getClientName(quote.client?.id || quote.clientId)}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {getProductNames(quote.items)}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {getProductQuantities(quote.items)}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {formatDate(quote.date)}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {formatDate(quote.validUntil)}
                      </td>

                      <td className="px-6 py-4">
                        <div className="font-semibold text-gray-900">
                          {formatCurrency(quote.total)}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => openPreviewModal(quote)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                            title="Preview"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => openEditModal(quote)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleDelete(quote.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-4 py-2 border-t bg-gray-50 flex items-center justify-between flex-shrink-0">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>

                <div className="flex items-center space-x-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-2.5 py-1 text-sm font-medium rounded-lg ${
                        currentPage === page
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            )}

            {/* Footer */}
            <div className="px-4 py-2 border-t bg-gray-50 text-center flex-shrink-0">
              <p className="text-xs text-gray-500">
                Powered by <span className="font-semibold text-gray-700">RA Software Solutions</span>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Form Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingQuote(null);
          setError(null);
        }}
        title={editingQuote ? 'Edit Quote' : 'Create New Quote'}
        size="lg"
      >
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}
        <QuoteForm
          quote={editingQuote}
          onSave={handleSave}
          onCancel={() => {
            setIsFormOpen(false);
            setEditingQuote(null);
            setError(null);
          }}
          loading={saving}
        />
      </Modal>

      {/* Preview Modal */}
      <Modal
        isOpen={isPreviewOpen}
        onClose={() => {
          setIsPreviewOpen(false);
          setPreviewQuote(null);
        }}
        title="Quote Preview"
        size="lg"
      >
        {previewQuote && <QuotePreview quote={previewQuote} />}
      </Modal>
    </div>
  );
};

export default Quotes;