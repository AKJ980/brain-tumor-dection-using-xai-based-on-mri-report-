import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Title */}
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              {/* Brain Icon Placeholder */}
              <div className="w-10 h-10 bg-medical-blue rounded-lg flex items-center justify-center mr-3">
                <svg
                  className="w-6 h-6 text-white"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-medical-darkBlue">
                  Brain Tumor Risk Assessment
                </h1>
                <p className="text-sm text-gray-600">
                  AI-Powered Preliminary Screening Tool
                </p>
              </div>
            </div>
          </div>

          {/* Emergency Contact Info */}
          <div className="hidden md:flex items-center text-sm text-gray-600">
            <div className="text-right">
              <p className="font-medium">Emergency?</p>
              <p className="text-medical-red font-semibold">Call 911</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};