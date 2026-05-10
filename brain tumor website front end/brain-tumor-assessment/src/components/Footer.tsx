import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="text-center">
          {/* Main Disclaimer */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-yellow-400"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-yellow-800">
                  Important Medical Disclaimer
                </h3>
                <div className="mt-2 text-sm text-yellow-700">
                  <p>
                    This tool provides a preliminary risk estimate based on reported symptoms and is{' '}
                    <strong>not a substitute for professional medical diagnosis</strong>. 
                    Always consult a qualified healthcare provider for proper evaluation and diagnosis.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div className="text-sm text-gray-600 space-y-2">
            <p>
              This assessment tool is for educational and screening purposes only.
            </p>
            <p>
              If you are experiencing a medical emergency, please call 911 or go to your nearest emergency room immediately.
            </p>
            <p className="text-xs text-gray-500 mt-4">
              © 2024 Brain Tumor Risk Assessment Tool. For informational purposes only.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};