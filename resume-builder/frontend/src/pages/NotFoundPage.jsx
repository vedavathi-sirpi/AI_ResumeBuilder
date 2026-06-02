import React from 'react';
import { Link } from 'react-router-dom';
import { FiHome, FiArrowLeft } from 'react-icons/fi';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900 flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-9xl font-bold text-gray-900 dark:text-white">404</h1>
        <p className="text-3xl font-bold text-gray-900 dark:text-white mt-4">Page Not Found</p>
        <p className="text-gray-600 dark:text-gray-400 mt-2 text-lg">
          The page you're looking for doesn't exist
        </p>

        <div className="flex gap-4 justify-center mt-8">
          <Link to="/" className="btn-primary flex items-center gap-2">
            <FiHome />
            Go Home
          </Link>
          <button
            onClick={() => window.history.back()}
            className="btn-secondary flex items-center gap-2"
          >
            <FiArrowLeft />
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
}
