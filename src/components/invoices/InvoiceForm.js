import React, { useState, useEffect } from "react";
import { Plus, Trash2, Save } from "lucide-react";
import { useApp } from "../../context/AppContext";
import {
  formatCurrency,
  generateInvoiceNumber,
  calculateInvoiceTotal,
} from "../../utils/helpers";

const InvoiceForm = ({ invoice, onSave, onCancel }) => {
  const { clients, products } = useApp();

  const [formData, setFormData] = useState(
    invoice || {
      clientId: "",
      date: new Date().toISOString().split("T")[0],
      items: [],
      notes: "",
    }
  );

  useEffect(() => {
    if (invoice) setFormData(invoice);
  }, [invoice]);

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { productId: "", quantity: 1, price: 0 }],
    });
  };

  const updateItem = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;

    if (field === "productId") {
      const product = products.find((p) => p.id === parseInt(value));
      if (product) {
        newItems[index].price = product.price;
      }
    }

    setFormData({ ...formData, items: newItems });
  };

  const removeItem = (index) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    });
  };

  const { subtotal, total } = calculateInvoiceTotal(formData.items, 0, 0);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (formData.items.length === 0) {
      alert("Please add at least one product to the invoice");
      return;
    }

    onSave({
      ...formData,
      invoiceNumber: invoice?.invoiceNumber || generateInvoiceNumber(),
      subtotal,
      total,
      status: invoice?.status || "paid",
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 bg-white p-4 sm:p-6 rounded-xl"
    >
      {/* Client and Date */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Client *
          </label>
          <select
            required
            value={formData.clientId}
            onChange={(e) =>
              setFormData({ ...formData, clientId: e.target.value })
            }
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <option value="">Select a client</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Invoice Date *
          </label>
          <input
            required
            type="date"
            value={formData.date}
            onChange={(e) =>
              setFormData({ ...formData, date: e.target.value })
            }
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Items Section */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <label className="block text-sm font-medium text-gray-700">
            Products *
          </label>
          <button
            type="button"
            onClick={addItem}
            className="text-blue-600 hover:text-blue-800 text-sm flex items-center"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Product
          </button>
        </div>

        {formData.items.length === 0 ? (
          <div className="p-4 bg-gray-50 text-gray-600 text-sm rounded-lg text-center">
            No products added yet. Click "Add Product" to start.
          </div>
        ) : (
          <div className="space-y-3">
            {formData.items.map((item, index) => (
              <div
                key={index}
                className="grid grid-cols-1 md:grid-cols-4 gap-3 p-3 bg-gray-50 rounded-lg items-start"
              >
                {/* Product Selection */}
                <select
                  required
                  value={item.productId}
                  onChange={(e) => updateItem(index, "productId", e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="">Select product</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} - {formatCurrency(product.price)}
                    </option>
                  ))}
                </select>

                {/* Quantity */}
                <input
                  required
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(e) =>
                    updateItem(index, "quantity", parseInt(e.target.value) || 1)
                  }
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="Qty"
                />

                {/* Price */}
                <input
                  required
                  type="number"
                  step="0.01"
                  min="0"
                  value={item.price}
                  onChange={(e) =>
                    updateItem(index, "price", parseFloat(e.target.value) || 0)
                  }
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="Unit Price"
                />

                {/* Remove Button */}
                <div className="flex justify-between md:justify-end items-center">
                  <div className="font-medium text-gray-800">
                    {formatCurrency(item.price * item.quantity)}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg ml-2"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Notes */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Notes
        </label>
        <textarea
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
          rows="3"
          placeholder="Add any additional notes or terms..."
        />
      </div>

      {/* Total Summary */}
      <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm sm:text-base">
        <div className="flex justify-between">
          <span className="text-gray-600">Subtotal</span>
          <span className="font-medium">{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between border-t pt-2 text-lg font-semibold">
          <span>Total</span>
          <span className="text-blue-600">{formatCurrency(total)}</span>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex flex-col sm:flex-row sm:space-x-3 space-y-3 sm:space-y-0 pt-4">
        <button
          type="submit"
          className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center transition"
        >
          <Save className="w-4 h-4 mr-2" />
          Save Invoice
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50 transition"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default InvoiceForm;
