// src/components/products/ProductCard.js

import React from 'react';
import { Edit2, Trash2, Tag } from 'lucide-react';
import { formatCurrency } from '../../utils/helpers';

const ProductCard = ({ product, onEdit, onDelete }) => {
  return (
    <div className="bg-white rounded-lg shadow hover:shadow-md transition p-6">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold mb-1">{product.name}</h3>
          <div className="flex items-center text-sm text-gray-500">
            <Tag className="w-3 h-3 mr-1" />
            {product.category}
          </div>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => onEdit(product)}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(product.id)}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <p className="text-sm text-gray-600 mb-4">{product.description}</p>
      <p className="text-2xl font-bold text-blue-600">
        {formatCurrency(product.price)}
      </p>
    </div>
  );
};

export default ProductCard;