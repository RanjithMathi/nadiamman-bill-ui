import React, { useState, useEffect } from 'react';
import { Plus, FileText, Eye, Edit2, Trash2, Loader } from 'lucide-react';
import { useApp } from '../context/AppContext';
import Modal from '../components/common/Modal';
import InvoiceForm from '../components/invoices/InvoiceForm';
import InvoicePreview from '../components/invoices/InvoicePreview';
import { formatCurrency, formatDate } from '../utils/helpers';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { invoiceApi, clientApi } from '../services/api';

const Invoices = () => {
  const {
    invoices,
    addInvoice,
    updateInvoice,
    updateInvoiceStatus,
    deleteInvoice,
    clients,
    products,
    loading,
    getInvoices,
    getClients
  } = useApp();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [previewInvoice, setPreviewInvoice] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [serialSearch, setSerialSearch] = useState('');
  const [isSerialSearch, setIsSerialSearch] = useState(false);
  const [searchedInvoices, setSearchedInvoices] = useState([]);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Calculate pagination
  const displayInvoices = isSerialSearch ? searchedInvoices : invoices;
  // Sort by date descending (newest first)
  const sortedInvoices = [...displayInvoices].sort((a, b) => new Date(b.date) - new Date(a.date));
  const totalPages = Math.ceil(sortedInvoices.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentInvoices = sortedInvoices.slice(startIndex, endIndex);

  // Reset to page 1 when invoices change
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(1);
    }
  }, [displayInvoices.length, currentPage, totalPages]);

  // ✅ Get client name
  const getClientName = (clientId) => {
    const client = clients.find((c) => c.id === clientId);
    return client?.name || 'Unknown Client';
  };

  // ✅ Extract product names
  const getProductNames = (invoiceItems) => {
    if (!invoiceItems || invoiceItems.length === 0) return '-';
    return invoiceItems
      .map((item) => item.product?.name || 'Unknown Product')
      .join(', ');
  };

  // ✅ Extract product quantities
  const getProductQuantities = (invoiceItems) => {
    if (!invoiceItems || invoiceItems.length === 0) return '-';
    return invoiceItems.map((item) => item.quantity).join(', ');
  };

  // ✅ Extract serial numbers
  const getSerialNumbers = (invoiceItems) => {
    if (!invoiceItems || invoiceItems.length === 0) return '-';
    const serials = invoiceItems.flatMap((item) => item.serialNumbers || []);
    return serials.length > 0 ? serials.join(', ') : '-';
  };

  // ✅ Save invoice (Create or Update)
  const handleSave = async (formData) => {
    console.log('handleSave called with formData:', formData);
    try {
      setSaving(true);
      setError(null);

      // Find or create customer
      let clientId = null;
      console.log('formData.clientPhone:', formData.clientPhone);
      if (formData.clientPhone) {
        const existingClient = clients.find(client => client.phone === formData.clientPhone);
        console.log('existingClient:', existingClient);
        if (existingClient) {
          clientId = existingClient.id;
          console.log('clientId from existing:', clientId);
        } else {
          console.log('Creating new customer...');
          // Create new customer
          const createResult = await clientApi.create({
            name: formData.clientName,
            phone: formData.clientPhone,
            email: '', // Optional
            address: '' // Optional
          });
          console.log('Customer created:', createResult);
          // Refresh clients list
          console.log('Fetching clients...');
          const clientsData = await clientApi.getAll();
          console.log('Clients data:', clientsData);
          const newClient = clientsData.find(client => client.phone === formData.clientPhone);
          console.log('newClient found:', newClient);
          clientId = newClient?.id;
          console.log('clientId from new:', clientId);
        }
      } else {
        console.log('No clientPhone provided');
      }

      const invoiceData = {
        clientId,
        invoiceNumber: formData.invoiceNumber,
        date: formData.date,
        tax: formData.tax || 0,
        discount: formData.discount || 0,
        status: formData.status,
        items: formData.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.price,
          serialNumbers: item.serialNumbers || []
        }))
      };
      console.log('invoiceData to send:', invoiceData);

      if (editingInvoice) {
        console.log('Updating invoice...');
        await updateInvoice(editingInvoice.id, invoiceData);
      } else {
        console.log('Adding invoice...');
        await addInvoice(invoiceData);
      }

      setIsFormOpen(false);
      setEditingInvoice(null);
    } catch (err) {
      console.error('Error in handleSave:', err);
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // ✅ Change invoice status
  const handleStatusChange = async (invoiceId, newStatus) => {
    try {
      await updateInvoiceStatus(invoiceId, newStatus);
    } catch (err) {
      alert('Failed to update status: ' + err.message);
    }
  };

  // ✅ Delete invoice
  const handleDelete = async (invoiceId) => {
    if (window.confirm('Delete this invoice?')) {
      try {
        await deleteInvoice(invoiceId);
      } catch (err) {
        alert('Failed to delete invoice: ' + err.message);
      }
    }
  };

  // ✅ Search by serial number
  const handleSerialSearch = async () => {
    if (!serialSearch.trim()) {
      setIsSerialSearch(false);
      setSearchedInvoices([]);
      return;
    }
    try {
      const results = await invoiceApi.getBySerialNumber(serialSearch.trim());
      setSearchedInvoices(Array.isArray(results) ? results : [results]);
      setIsSerialSearch(true);
    } catch (err) {
      alert('Failed to search by serial number: ' + err.message);
    }
  };

  // ✅ Open create modal
  const openCreateModal = () => {
    // if (clients.length === 0) {
    //   alert('Please add at least one client first');
    //   return;
    // }
    if (products.length === 0) {
      alert('Please add at least one product/service first');
      return;
    }
    setEditingInvoice(null);
    setError(null);
    setIsFormOpen(true);
  };

  const openEditModal = (invoice) => {
    setEditingInvoice(invoice);
    setError(null);
    setIsFormOpen(true);
  };

  const openPreviewModal = (invoice) => {
    setPreviewInvoice(invoice);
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
          { label: 'Invoices', path: '/invoices' }
        ]}
      />
      {/* Scrollable Table Container */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {invoices.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No invoices yet
            </h3>
            <p className="text-gray-600 mb-6">
              Create your first invoice to get started
            </p>
            <button
              onClick={openCreateModal}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              Create Your First Invoice
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow flex flex-col flex-1 overflow-hidden">
            <div className="p-4 border-b bg-gray-50 flex items-center justify-between flex-shrink-0">
              <button
                onClick={openCreateModal}
                className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition-colors"
                title="Create Invoice"
              >
                <Plus className="w-5 h-5" />
              </button>

              {/* Serial Number Search */}
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  placeholder="Search by serial number"
                  value={serialSearch}
                  onChange={(e) => setSerialSearch(e.target.value)}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
                <button
                  onClick={handleSerialSearch}
                  className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Search
                </button>
                {isSerialSearch && (
                  <button
                    onClick={() => {
                      setIsSerialSearch(false);
                      setSerialSearch('');
                      getInvoices();
                    }}
                    className="px-3 py-2 text-sm bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="text-sm text-gray-600">
                Showing {startIndex + 1}-{Math.min(endIndex, displayInvoices.length)} of {displayInvoices.length} invoices
                {isSerialSearch && ` (searched by serial: ${serialSearch})`}
              </div>
            </div>
            
            <div className="flex-1 overflow-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b sticky top-0 z-10">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Invoice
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
                      Serial Numbers
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Date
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
                  {currentInvoices.map((invoice) => (
                    <tr key={invoice.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">
                          {invoice.invoiceNumber}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {getClientName(invoice.client?.id || invoice.clientId)}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {getProductNames(invoice.items)}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {getProductQuantities(invoice.items)}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {getSerialNumbers(invoice.items)}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {formatDate(invoice.date)}
                      </td>

                      <td className="px-6 py-4">
                        <div className="font-semibold text-gray-900">
                          {formatCurrency(invoice.total)}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => openPreviewModal(invoice)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                            title="Preview"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => openEditModal(invoice)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleDelete(invoice.id)}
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
          setEditingInvoice(null);
          setError(null);
        }}
        title={editingInvoice ? 'Edit Invoice' : 'Create New Invoice'}
        size="lg"
      >
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}
        <InvoiceForm
          invoice={editingInvoice}
          onSave={handleSave}
          onCancel={() => {
            setIsFormOpen(false);
            setEditingInvoice(null);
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
          setPreviewInvoice(null);
        }}
        title="Invoice Preview"
        size="lg"
      >
        {previewInvoice && <InvoicePreview invoice={previewInvoice} />}
      </Modal>
    </div>
  );
};

export default Invoices;