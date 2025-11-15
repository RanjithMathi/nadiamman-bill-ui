import React from 'react';
import { Shield, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { formatDate } from '../../utils/helpers';

const WarrantyCard = ({ warranty, onUpdateStatus }) => {
  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'expired':
        return <AlertTriangle className="w-5 h-5 text-red-500" />;
      case 'voided':
        return <Clock className="w-5 h-5 text-gray-500" />;
      default:
        return <Shield className="w-5 h-5 text-blue-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'expired':
        return 'bg-red-100 text-red-800';
      case 'voided':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (window.confirm(`Change warranty status to ${newStatus}?`)) {
      try {
        await onUpdateStatus(warranty.serialNumber, newStatus);
      } catch (error) {
        alert('Failed to update warranty status: ' + error.message);
      }
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6 border">
      <div className="flex items-start justify-between">
        <div className="flex items-center">
          {getStatusIcon(warranty.warrantyStatus)}
          <div className="ml-3">
            <h3 className="text-lg font-semibold text-gray-900">
              Serial: {warranty.serialNumber}
            </h3>
            <p className="text-sm text-gray-600">
              Product: {warranty.product?.name || 'Unknown Product'}
            </p>
          </div>
        </div>
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(warranty.warrantyStatus)}`}>
          {warranty.warrantyStatus}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <p className="text-sm text-gray-500">Purchase Date</p>
          <p className="text-sm font-medium">{formatDate(warranty.purchaseDate)}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500">Warranty End</p>
          <p className="text-sm font-medium">{formatDate(warranty.warrantyEndDate)}</p>
        </div>
      </div>

      {warranty.warrantyStatus === 'active' && (
        <div className="mt-4 flex space-x-2">
          <button
            onClick={() => handleStatusChange('voided')}
            className="px-3 py-1 text-xs bg-gray-600 text-white rounded hover:bg-gray-700"
          >
            Void Warranty
          </button>
        </div>
      )}

      {warranty.warrantyStatus === 'voided' && (
        <div className="mt-4 flex space-x-2">
          <button
            onClick={() => handleStatusChange('active')}
            className="px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700"
          >
            Reactivate
          </button>
        </div>
      )}
    </div>
  );
};

export default WarrantyCard;