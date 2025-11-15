// src/components/products/ProductForm.js

import React, { useState, useEffect } from 'react';
import { Save } from 'lucide-react';

const ProductForm = ({ product, onSave, onCancel }) => {
  const [formData, setFormData] = useState(
    product || {
      name: '',
      price: '',
      category: 'Car Battery',
      serialNumbers: [],
      isBattery: true, // Always true for batteries
      warrantyDurationMonths: 12,
    }
  );

  const [serialNumbersText, setSerialNumbersText] = useState(
    (product?.serialNumbers || []).join(', ')
  );

  useEffect(() => {
    if (product) {
      setFormData({
        ...product,
        serialNumbers: product.serialNumbers || [],
        isBattery: true, // Always true for batteries
        warrantyDurationMonths: product.warrantyDurationMonths || 12,
      });
      setSerialNumbersText((product.serialNumbers || []).join(', '));
    }
  }, [product]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const serials = serialNumbersText.split(',').map(s => s.trim()).filter(s => s);
    onSave({
      ...formData,
      price: parseFloat(formData.price),
      quantity: serials.length, // Quantity is based on number of serial numbers
      serialNumbers: serials,
      isBattery: true, // Always true for batteries
      warrantyDurationMonths: parseInt(formData.warrantyDurationMonths) || 12,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Name *
        </label>
        <input
          required
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Category *
        </label>
        <select
          required
          value={formData.category}
          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
        >
          {[
            'Car Battery',
            'Bike Battery',
            'UPS Battery',
            'Inverter Battery',
            'Truck Battery',
            'Solar Battery',
            'Tractor Battery'
          ].map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>


      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Price (₹) *
        </label>
        <input
          required
          type="number"
          step="0.01"
          min="0"
          value={formData.price}
          onChange={(e) =>
            setFormData({ ...formData, price: e.target.value })
          }
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
      </div>



      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Serial Numbers *
        </label>
        <textarea
          required
          value={serialNumbersText}
          onChange={(e) => setSerialNumbersText(e.target.value)}
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
          placeholder="Enter serial numbers separated by commas (e.g., 1123, 2345, 5678)"
          rows="3"
        />
        <div className="text-xs text-gray-500 mt-1">
          {formData.serialNumbers.length} serial numbers entered
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Warranty Duration (Months) *
        </label>
        <input
          required
          type="number"
          min="1"
          max="120"
          value={formData.warrantyDurationMonths}
          onChange={(e) =>
            setFormData({ ...formData, warrantyDurationMonths: parseInt(e.target.value) || 12 })
          }
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
          placeholder="12"
        />
      </div>

      <div className="flex space-x-3 pt-4">
        <button
          type="submit"
          className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center"
        >
          <Save className="w-4 h-4 mr-2" />
          Save Product
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2 border rounded-lg hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default ProductForm;
