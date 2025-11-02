import React from 'react';
import { Stethoscope, Layers, Menu, X } from 'lucide-react';

// Custom Tooth Icon Component
const ToothIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2C8.5 2 6 4.5 6 8v4c0 2-1 3-1 5 0 1.5 1 2 2 2s2-1 2-2c0-1.5 0-2 1-2s1 .5 1 2c0 1 1 2 2 2s2-1 2-2c0-1.5 0-2 1-2s1 .5 1 2c0 1 1 2 2 2s2-.5 2-2c0-2-1-3-1-5V8c0-3.5-2.5-6-6-6z"/>
  </svg>
);

export default function Navigation({ currentPage, setCurrentPage }) {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const pages = [
    { id: 'decision-support', label: 'Decision Support', icon: Stethoscope, color: 'from-indigo-600 to-purple-600' },
    { id: 'rxclass', label: 'Drug Classification', icon: Layers, color: 'from-purple-600 to-pink-600' }
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-xl shadow-lg border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo/Brand */}
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-2.5 rounded-xl shadow-lg">
              <ToothIcon className="w-6 h-6 text-white" />
            </div>
            <div>
                  <h1 className="text-xl font-bold text-gray-800">Dental Clinical Decision Support</h1>
              <p className="text-xs text-gray-500">Powered by NLM</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-3">
            {pages.map((page) => {
              const Icon = page.icon;
              const isActive = currentPage === page.id;
              return (
                <button
                  key={page.id}
                  onClick={() => setCurrentPage(page.id)}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                    isActive
                      ? `bg-gradient-to-r ${page.color} text-white shadow-lg transform scale-105`
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:scale-105'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{page.label}</span>
                </button>
              );
            })}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden mt-4 space-y-2 animate-fadeIn">
            {pages.map((page) => {
              const Icon = page.icon;
              const isActive = currentPage === page.id;
              return (
                <button
                  key={page.id}
                  onClick={() => {
                    setCurrentPage(page.id);
                    setIsMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-5 py-3 rounded-xl font-semibold transition-all duration-300 ${
                    isActive
                      ? `bg-gradient-to-r ${page.color} text-white shadow-lg`
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{page.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </nav>
  );
}
