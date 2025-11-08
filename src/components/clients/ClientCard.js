// src/components/clients/ClientCard.js

import React from 'react';
import { Edit2, Trash2, Mail, Phone, MapPin } from 'lucide-react';

const ClientCard = ({ client, onEdit, onDelete }) => {
  return (
    <div className="bg-white rounded-lg shadow hover:shadow-md transition p-6">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-lg font-semibold">{client.name}</h3>
        <div className="flex space-x-2">
          <button
            onClick={() => onEdit(client)}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(client.id)}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <div className="space-y-2">
        <div className="flex items-center text-sm text-gray-600">
          <Mail className="w-4 h-4 mr-2" />
          {client.email}
        </div>
        <div className="flex items-center text-sm text-gray-600">
          <Phone className="w-4 h-4 mr-2" />
          {client.phone}
        </div>
        <div className="flex items-start text-sm text-gray-600">
          <MapPin className="w-4 h-4 mr-2 mt-0.5" />
          {client.address}
        </div>
      </div>
    </div>
  );
};

export default ClientCard;