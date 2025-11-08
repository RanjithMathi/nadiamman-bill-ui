// src/context/AppContext.js
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { clientApi, productApi, invoiceApi } from '../services/api';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  // 🔹 UI navigation state
  const [currentView, setCurrentView] = useState('dashboard');

  // 🔹 Data state
  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 🔹 Load initial data (once at app start)
  useEffect(() => {
    loadAllData();
  }, []);

  // 🔹 Unified data loader
  const loadAllData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [clientsData, productsData, invoicesData] = await Promise.all([
        clientApi.getAll(),
        productApi.getAll(),
        invoiceApi.getAll(),
      ]);

      setClients(clientsData);
      setProducts(productsData);
      setInvoices(invoicesData);
    } catch (err) {
      setError(err.message);
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Fetch only products (used in Products page)
  const getProducts = useCallback(async () => {
    try {
      setLoading(true);
      const productsData = await productApi.getAll();
      setProducts(productsData);
    } catch (err) {
      console.error('Failed to fetch products:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // 🔹 Client CRUD
  const addClient = async (clientData) => {
    const newClient = await clientApi.create(clientData);
    setClients([...clients, newClient]);
    return newClient;
  };

  const updateClient = async (id, clientData) => {
    const updated = await clientApi.update(id, clientData);
    setClients(clients.map(c => (c.id === id ? updated : c)));
    return updated;
  };

  const deleteClient = async (id) => {
    await clientApi.delete(id);
    setClients(clients.filter(c => c.id !== id));
  };

  // 🔹 Product CRUD
  const addProduct = async (productData) => {
    const newProduct = await productApi.create(productData);
    setProducts([...products, newProduct]);
    return newProduct;
  };

  const updateProduct = async (id, productData) => {
    const updated = await productApi.update(id, productData);
    setProducts(products.map(p => (p.id === id ? updated : p)));
    return updated;
  };

  const deleteProduct = async (id) => {
    await productApi.delete(id);
    setProducts(products.filter(p => p.id !== id));
  };

  // 🔹 Invoice CRUD
  const addInvoice = async (invoiceData) => {
    const newInvoice = await invoiceApi.create(invoiceData);
    setInvoices([...invoices, newInvoice]);
    return newInvoice;
  };

  const updateInvoice = async (id, invoiceData) => {
    const updated = await invoiceApi.update(id, invoiceData);
    setInvoices(invoices.map(inv => (inv.id === id ? updated : inv)));
    return updated;
  };

  const updateInvoiceStatus = async (id, status) => {
    const updated = await invoiceApi.updateStatus(id, status);
    setInvoices(invoices.map(inv => (inv.id === id ? updated : inv)));
    return updated;
  };

  const deleteInvoice = async (id) => {
    await invoiceApi.delete(id);
    setInvoices(invoices.filter(inv => inv.id !== id));
  };

  const value = {
    // 🔹 Navigation
    currentView,
    setCurrentView,

    // 🔹 Data
    clients,
    products,
    invoices,
    loading,
    error,

    // 🔹 Operations
    addClient,
    updateClient,
    deleteClient,
    addProduct,
    updateProduct,
    deleteProduct,
    addInvoice,
    updateInvoice,
    updateInvoiceStatus,
    deleteInvoice,

    // 🔹 Utility
    getProducts, // ✅ added
    refreshData: loadAllData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export default AppContext;
