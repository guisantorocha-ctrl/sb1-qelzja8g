import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

const NotFound: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="mb-8">
          <div className="text-9xl font-bold text-purple-200 mb-4">404</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Página não encontrada
          </h1>
          <p className="text-gray-600 mb-8">
            A página que você está procurando não existe ou foi movida.
          </p>
          <div className="space-y-3">
            <Link
              to="/"
              className="inline-flex items-center px-6 py-3 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 transition-colors duration-200"
            >
              <Home className="w-5 h-5 mr-2" />
              Voltar ao Dashboard
            </Link>
            <div>
              <button
                onClick={() => window.history.back()}
                className="inline-flex items-center px-4 py-2 text-purple-600 hover:text-purple-700 font-medium transition-colors duration-200"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar à página anterior
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;