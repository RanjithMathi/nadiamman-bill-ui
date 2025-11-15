// src/components/dashboard/RecentActivity.js

import React from 'react';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDate, getStatusColor } from '../../utils/helpers';

const RecentActivity = () => {
  const { invoices, clients } = useApp();
  
  const recentInvoices = [...invoices]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);
  
  const getClientName = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    return client?.name || 'Unknown';
  };

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="px-6 py-4 border-b">
        <h3 className="text-lg font-semibold">Recent Invoices</h3>
      </div>
      
      <div className="p-6 space-y-4">
        {recentInvoices.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            No invoices yet. Create your first invoice!
          </p>
        ) : (
          recentInvoices.map((invoice) => (
            <div 
              key={invoice.id} 
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
            >
              <div className="flex-1">
                <div className="flex items-center space-x-3">
                  <p className="font-medium">{invoice.invoiceNumber}</p>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(invoice.status)}`}>
                    {invoice.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {getClientName(invoice.client.id)}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {formatDate(invoice.date)}
                </p>
              </div>
              <p className="text-lg font-bold">
                {formatCurrency(invoice.total)}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default RecentActivity;