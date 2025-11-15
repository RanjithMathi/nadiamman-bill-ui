// src/utils/helpers.js

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', { 
    style: 'currency', 
    currency: 'INR' 
  }).format(amount);
};

export const formatDate = (dateString) => {
  return new Date(dateString).toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
};

export const generateInvoiceNumber = () => {
  return `INV-${Date.now().toString().slice(-6)}`;
};

export const generateQuoteNumber = () => {
  return `QUO-${Date.now().toString().slice(-6)}`;
};

export const calculateInvoiceTotal = (items, tax = 0, discount = 0) => {
  const subtotal = items.reduce((sum, item) => {
    return sum + (item.price * item.quantity);
  }, 0);
  
  const taxAmount = (subtotal * tax) / 100;
  const discountAmount = (subtotal * discount) / 100;
  const total = subtotal + taxAmount - discountAmount;
  
  return { 
    subtotal, 
    taxAmount, 
    discountAmount, 
    total 
  };
};

export const getInvoiceStats = (invoices) => {
  const total = invoices.reduce((sum, inv) => sum + inv.total, 0);
  const paid = invoices
    .filter(inv => inv.status === 'paid')
    .reduce((sum, inv) => sum + inv.total, 0);
  const pending = invoices
    .filter(inv => inv.status === 'pending')
    .reduce((sum, inv) => sum + inv.total, 0);
  const overdue = invoices
    .filter(inv => inv.status === 'overdue')
    .reduce((sum, inv) => sum + inv.total, 0);
  
  return { 
    total, 
    paid, 
    pending, 
    overdue, 
    count: invoices.length 
  };
};

export const getStatusColor = (status) => {
  const colors = {
    paid: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    overdue: 'bg-red-100 text-red-800'
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
};