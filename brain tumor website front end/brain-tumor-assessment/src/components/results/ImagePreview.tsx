import React from 'react';
import { formatFileSize } from '../../services/mriPredictionService';

interface ImagePreviewProps {
  imageUrl: string;
  fileName: string;
  fileSize: number;
  onRemove: () => void;
}

export const ImagePreview: React.FC<ImagePreviewProps> = ({
  imageUrl,
  fileName,
  fileSize,
  onRemove
}) => {
  return (
    <div className="bg-white border-2 border-medical-blue rounded-lg p-4 space-y-3">
      {/* Image Thumbnail */}
      <div className="relative w-full aspect-square bg-gray-100 rounded-lg overflow-hidden">
        <img
          src={imageUrl}
          alt="MRI scan preview"
          className="w-full h-full object-contain"
        />
      </div>

      {/* File Information */}
      <div className="space-y-2">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-medical-darkBlue truncate" title={fileName}>
              {fileName}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {formatFileSize(fileSize)}
            </p>
          </div>
        </div>

        {/* Remove Button */}
        <button
          onClick={onRemove}
          className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-medical-blue transition-colors"
          aria-label="Remove selected image"
        >
          <svg
            className="w-4 h-4 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
          Change Image
        </button>
      </div>
    </div>
  );
};
