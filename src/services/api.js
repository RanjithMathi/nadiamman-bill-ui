// src/services/api.js

import axios from 'axios';

// Base API URL - adjust this to your backend URL
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth token if needed
apiClient.interceptors.request.use(
  (config) => {
    // Add auth token here if you implement authentication
    // const token = localStorage.getItem('token');
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error status
      const message = error.response.data?.message || error.response.data || 'An error occurred';
      console.error('API Error:', message);
      throw new Error(message);
    } else if (error.request) {
      // Request made but no response
      console.error('Network Error:', error.request);
      throw new Error('Network error. Please check your connection.');
    } else {
      // Something else happened
      console.error('Error:', error.message);
      throw error;
    }
  }
);

// ==================== CLIENT API ====================
export const clientApi = {
  // Get all clients
  getAll: async () => {
    const response = await apiClient.get('/clients');
    return response.data;
  },

  // Get client by ID
  getById: async (id) => {
    const response = await apiClient.get(`/clients/${id}`);
    return response.data;
  },

  // Create new client
  create: async (clientData) => {
    const response = await apiClient.post('/clients', clientData);
    return response.data;
  },

  // Update client
  update: async (id, clientData) => {
    const response = await apiClient.put(`/clients/${id}`, clientData);
    return response.data;
  },

  // Delete client
  delete: async (id) => {
    await apiClient.delete(`/clients/${id}`);
  },
};

// ==================== PRODUCT API ====================
export const productApi = {
  // Get all products
  getAll: async () => {
    const response = await apiClient.get('/products');
    return response.data;
  },

  // Get product by ID
  getById: async (id) => {
    const response = await apiClient.get(`/products/${id}`);
    return response.data;
  },

  // Get products by category
  getByCategory: async (category) => {
    const response = await apiClient.get(`/products/category/${category}`);
    return response.data;
  },

  // Create new product
  create: async (productData) => {
    const response = await apiClient.post('/products', productData);
    return response.data;
  },

  // Update product
  update: async (id, productData) => {
    const response = await apiClient.put(`/products/${id}`, productData);
    return response.data;
  },

  // Delete product
  delete: async (id) => {
    await apiClient.delete(`/products/${id}`);
  },
};

// ==================== INVOICE API ====================
export const invoiceApi = {
  // Get all invoices
  getAll: async () => {
    const response = await apiClient.get('/invoices');
    return response.data;
  },

  // Get invoice by ID
  getById: async (id) => {
    const response = await apiClient.get(`/invoices/${id}`);
    return response.data;
  },

  // Get invoices by status
  getByStatus: async (status) => {
    const response = await apiClient.get(`/invoices/status/${status}`);
    return response.data;
  },

  // Get invoices by client ID
  getByClientId: async (clientId) => {
    const response = await apiClient.get(`/invoices/client/${clientId}`);
    return response.data;
  },

  // Get invoice statistics
  getStats: async () => {
    const response = await apiClient.get('/invoices/stats');
    return response.data;
  },

  // Create new invoice
  create: async (invoiceData) => {
    const response = await apiClient.post('/invoices', invoiceData);
    return response.data;
  },

  // Update invoice
  update: async (id, invoiceData) => {
    const response = await apiClient.put(`/invoices/${id}`, invoiceData);
    return response.data;
  },

  // Update invoice status only
  updateStatus: async (id, status) => {
    const response = await apiClient.patch(`/invoices/${id}/status`, null, {
      params: { status },
    });
    return response.data;
  },

  // Delete invoice
  delete: async (id) => {
    await apiClient.delete(`/invoices/${id}`);
  },
};

export default apiClient;