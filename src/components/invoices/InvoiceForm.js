import React, { useState, useEffect } from "react";
import { Plus, Trash2, Save } from "lucide-react";
import { useApp } from "../../context/AppContext";
import {
  formatCurrency,
  generateInvoiceNumber,
  calculateInvoiceTotal,
} from "../../utils/helpers";

const InvoiceForm = ({ invoice, onSave, onCancel }) => {
  const { clients, products, invoices } = useApp();

  const getCurrentLocalDateTime = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
  };

  const [formData, setFormData] = useState(
    invoice || {
      clientName: "",
      clientPhone: "",
      date: getCurrentLocalDateTime(),
      dueDate: "",
      items: [],
      notes: "",
    }
  );

  // For serial numbers text input
  const [serialNumbersTexts, setSerialNumbersTexts] = useState(
    (invoice?.items || []).map(item => (item.serialNumbers || []).join(', '))
  );

  useEffect(() => {
    if (invoice) {
      setFormData(invoice);
      setSerialNumbersTexts((invoice.items || []).map(item => (item.serialNumbers || []).join(', ')));
    }
  }, [invoice]);

  // Get used serial numbers, excluding current invoice if editing
  const usedSerials = invoices
    .filter(inv => inv.id !== invoice?.id)
    .flatMap(inv => inv.items.flatMap(item => item.serialNumbers || []));

  // Get all battery serial numbers
  const allBatterySerials = products.filter(p => p.isBattery).flatMap(p => p.serialNumbers || []);

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { productId: "", quantity: 1, price: 0, serialNumbers: [] }],
    });
    setSerialNumbersTexts([...serialNumbersTexts, '']);
  };

  const updateItem = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;

    if (field === "productId") {
      const product = products.find((p) => p.id === parseInt(value));
      if (product) {
        newItems[index].price = product.price;
        if (product.isBattery) {
          newItems[index].quantity = 0; // For batteries, quantity is determined by serial numbers
          newItems[index].serialNumbers = [];
        } else {
          newItems[index].quantity = 1;
          newItems[index].serialNumbers = [];
        }
      }
    }

    if (field === "serialNumbers") {
      newItems[index].serialNumbers = value;
      newItems[index].quantity = value.length; // Update quantity based on serials
    }

    setFormData({ ...formData, items: newItems });
  };

  const removeItem = (index) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    });
    setSerialNumbersTexts(serialNumbersTexts.filter((_, i) => i !== index));
  };

  const { subtotal, total } = calculateInvoiceTotal(formData.items, 0, 0);

  const handleSubmit = (e) => {
    console.log('InvoiceForm handleSubmit called');
    e.preventDefault();

    if (formData.items.length === 0) {
      alert("Please add at least one product to the invoice");
      return;
    }

    // Parse serial numbers from texts
    const updatedItems = formData.items.map((item, index) => {
      const serials = serialNumbersTexts[index] ? serialNumbersTexts[index].split(',').map(s => s.trim()).filter(s => s) : [];
      return {
        ...item,
        serialNumbers: serials,
        quantity: serials.length || item.quantity
      };
    });
    console.log('updatedItems:', updatedItems);

    const saveData = {
      clientName: formData.clientName,
      clientPhone: formData.clientPhone,
      date: getCurrentLocalDateTime(),
      items: updatedItems,
      invoiceNumber: invoice?.invoiceNumber || generateInvoiceNumber(),
      subtotal,
      total,
      status: invoice?.status || "paid",
    };
    console.log('saveData to onSave:', saveData);
    onSave(saveData);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 bg-white p-4 sm:p-6 rounded-xl"
    >
      {/* Customer Details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Customer Name *
          </label>
          <input
            required
            type="text"
            value={formData.clientName}
            onChange={(e) =>
              setFormData({ ...formData, clientName: e.target.value })
            }
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            placeholder="Enter customer name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Phone Number *
          </label>
          <input
            required
            type="tel"
            value={formData.clientPhone}
            onChange={(e) =>
              setFormData({ ...formData, clientPhone: e.target.value })
            }
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            placeholder="Enter phone number"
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
            {formData.items.map((item, index) => {
              const selectedProduct = products.find(p => p.id === parseInt(item.productId));
              const isBattery = selectedProduct?.isBattery;

              return (
                <div
                  key={index}
                  className="grid grid-cols-1 md:grid-cols-4 gap-3 p-3 bg-gray-50 rounded-lg items-start"
                >
                  {/* Product Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Product *
                    </label>
                    <input
                      type="text"
                      list={`products-list-${index}`}
                      required
                      value={products.find(p => p.id === parseInt(item.productId))?.name || ''}
                      onChange={(e) => {
                        const selectedProduct = products.find(p => p.name === e.target.value);
                        if (selectedProduct) {
                          updateItem(index, "productId", selectedProduct.id.toString());
                        } else {
                          // Clear selection if no match
                          updateItem(index, "productId", "");
                        }
                      }}
                      className="w-full px-3 py-2 border rounded-lg"
                      placeholder="Type to search products..."
                    />
                    <datalist id={`products-list-${index}`}>
                      {products.filter(p => !p.isBattery || (p.serialNumbers || []).some(serial => !usedSerials.includes(serial)) || (invoice && invoice.items.some(item => item.productId === p.id))).map((product) => (
                        <option key={product.id} value={product.name}>
                          {product.name} - {formatCurrency(product.price)}
                        </option>
                      ))}
                    </datalist>
                  </div>

                  {/* Quantity or Serial Numbers */}
                  {isBattery ? (
                    <div className="md:col-span-1">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Serial Numbers *
                      </label>
                      <select
                        multiple
                        required
                        value={serialNumbersTexts[index] ? serialNumbersTexts[index].split(',').map(s => s.trim()).filter(s => s) : []}
                        onChange={(e) => {
                          const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
                          const newTexts = [...serialNumbersTexts];
                          newTexts[index] = selectedOptions.join(', ');
                          setSerialNumbersTexts(newTexts);
                        }}
                        className="w-full px-3 py-2 border rounded-lg min-h-[80px]"
                      >
                       {(() => {
                         console.log('usedSerials:', usedSerials);
                         console.log('allBatterySerials:', allBatterySerials);
                         const selectedProduct = products.find(p => p.id === parseInt(item.productId));
                         console.log('selectedProduct:', selectedProduct);
                         console.log('item.serialNumbers:', item.serialNumbers);
                         const availableSerials = allBatterySerials.filter(serial => !usedSerials.includes(serial) || (item.serialNumbers || []).includes(serial));
                         console.log('availableSerials:', availableSerials);
                         return availableSerials.map((serial) => (
                           <option key={serial} value={serial}>
                             {serial}
                           </option>
                         ));
                       })()}
                      </select>
                      <div className="text-xs text-gray-500 mt-1">
                        {serialNumbersTexts[index] ? serialNumbersTexts[index].split(',').filter(s => s.trim()).length : 0} serial numbers selected
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Quantity *
                      </label>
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
                    </div>
                  )}

                  {/* Price */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Unit Price *
                    </label>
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
                  </div>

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
              );
            })}
          </div>
        )}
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
