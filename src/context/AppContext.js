// src/context/AppContext.js
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { clientApi, productApi, invoiceApi, quoteApi } from '../services/api';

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
  const [quotes, setQuotes] = useState([]);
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

      const [clientsData, productsData, invoicesData, quotesData] = await Promise.all([
        clientApi.getAll(),
        productApi.getAll(),
        invoiceApi.getAll(),
        quoteApi.getAll(),
      ]);

      setClients(clientsData);
      setProducts(productsData);
      setInvoices(invoicesData);
      setQuotes(quotesData);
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

  // 🔹 Fetch only clients (used in Invoices page)
  const getClients = useCallback(async () => {
    try {
      setLoading(true);
      const clientsData = await clientApi.getAll();
      setClients(clientsData);
    } catch (err) {
      console.error('Failed to fetch clients:', err);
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
    console.log('addInvoice called with:', invoiceData);
    const newInvoice = await invoiceApi.create(invoiceData);
    console.log('newInvoice received:', newInvoice);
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

  // 🔹 Quote CRUD
  const addQuote = async (quoteData) => {
    const newQuote = await quoteApi.create(quoteData);
    setQuotes([...quotes, newQuote]);
    return newQuote;
  };

  const updateQuote = async (id, quoteData) => {
    const updated = await quoteApi.update(id, quoteData);
    setQuotes(quotes.map(q => (q.id === id ? updated : q)));
    return updated;
  };

  const updateQuoteStatus = async (id, status) => {
    const updated = await quoteApi.updateStatus(id, status);
    setQuotes(quotes.map(q => (q.id === id ? updated : q)));
    return updated;
  };

  const deleteQuote = async (id) => {
    await quoteApi.delete(id);
    setQuotes(quotes.filter(q => q.id !== id));
  };

  const value = {
    // 🔹 Navigation
    currentView,
    setCurrentView,

    // 🔹 Data
    clients,
    products,
    invoices,
    quotes,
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
    addQuote,
    updateQuote,
    updateQuoteStatus,
    deleteQuote,

    // 🔹 Utility
    getProducts,
    getClients,
    refreshData: loadAllData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export default AppContext;
