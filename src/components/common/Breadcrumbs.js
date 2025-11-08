import React from 'react';
import { Home, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Breadcrumbs = ({ items = [] }) => {
  const navigate = useNavigate();

  return (
    <nav className="flex items-center text-sm text-gray-600 mb-6" aria-label="Breadcrumb">
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-1 text-gray-700 hover:text-blue-600 transition-colors"
      >
        <Home className="w-4 h-4" />
        <span className="font-medium">Dashboard</span>
      </button>

      {items.map((item, index) => (
        <React.Fragment key={index}>
          <ChevronRight className="w-4 h-4 mx-2 text-gray-400" />
          {item.link ? (
            <button
              onClick={() => navigate(item.link)}
              className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
            >
              {item.label}
            </button>
          ) : (
            <span className="text-gray-500">{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};

export default Breadcrumbs;
