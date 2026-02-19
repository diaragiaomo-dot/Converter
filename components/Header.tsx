
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <i className="fa-solid fa-wand-magic-sparkles text-white text-xl"></i>
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
              ImagiConvert AI
            </span>
          </div>
          <nav className="hidden md:flex space-x-8">
            <a href="#" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">Strumenti</a>
            <a href="#" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">API</a>
            <a href="#" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">Supporto</a>
          </nav>
          <div className="flex items-center gap-4">
             <button className="bg-slate-100 text-slate-700 px-4 py-2 rounded-full text-sm font-semibold hover:bg-slate-200 transition-all">
               Login
             </button>
             <button className="bg-blue-600 text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-blue-700 shadow-md shadow-blue-200 transition-all">
               Prova Premium
             </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
