import React, { useState, useRef, useEffect } from 'react';
import { MRIPrediction } from '../../types/mri';
import { predictMRIImage, validateImageFile } from '../../services/mriPredictionService';
import { ImagePreview } from './ImagePreview';
import { MRIPredictionDisplay } from './MRIPredictionDisplay';

interface MRIUploadSectionProps {
  riskPercentage: number;
  onPredictionComplete: (prediction: MRIPrediction) => void;
  onError: (error: string) => void;
}

export const MRIUploadSection: React.FC<MRIUploadSectionProps> = ({
  riskPercentage,
  onPredictionComplete,
  onError
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<MRIPrediction | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cleanup preview URL on unmount
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileSelect = (file: File) => {
    // Validate file
    const validation = validateImageFile(file);
    if (!validation.valid) {
      setError(validation.error || 'Invalid file');
      onError(validation.error || 'Invalid file');
      return;
    }

    // Clear previous errors
    setError(null);

    // Set file and create preview
    setSelectedFile(file);
    
    // Create preview URL
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);

    const file = event.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleRemoveFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setError(null);
    setPrediction(null);
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select a file first');
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      const response = await predictMRIImage(selectedFile);

      if (response.success && response.data) {
        setPrediction(response.data);
        onPredictionComplete(response.data);
      } else {
        const errorMessage = response.error?.message || 'Failed to analyze image';
        setError(errorMessage);
        onError(errorMessage);
      }
    } catch (err) {
      const errorMessage = 'An unexpected error occurred';
      setError(errorMessage);
      onError(errorMessage);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRetry = () => {
    setError(null);
    if (selectedFile) {
      handleUpload();
    }
  };

  // If prediction is available, show results
  if (prediction) {
    return (
      <div className="space-y-6">
        <div className="bg-white border-2 border-medical-blue rounded-lg p-6">
          <h3 className="text-xl font-semibold text-medical-darkBlue mb-4">
            MRI Analysis Results
          </h3>
          <MRIPredictionDisplay
            prediction={prediction}
            symptomRisk={riskPercentage}
          />
        </div>
        
        {/* Option to analyze another image */}
        <button
          onClick={handleRemoveFile}
          className="w-full px-4 py-2 border border-medical-blue text-medical-blue rounded-md hover:bg-medical-blue hover:text-white transition-colors"
        >
          Analyze Another Image
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white border-2 border-medical-blue rounded-lg p-6 space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-xl font-semibold text-medical-darkBlue mb-2">
          MRI Image Analysis
        </h3>
        <p className="text-sm text-gray-600">
          Based on your high risk assessment ({riskPercentage}%), we recommend uploading 
          an MRI scan for AI-powered analysis to get a more accurate evaluation.
        </p>
      </div>

      {/* Upload Area */}
      {!selectedFile ? (
        <div>
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              isDragging
                ? 'border-medical-blue bg-blue-50'
                : 'border-gray-300 hover:border-medical-blue'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              stroke="currentColor"
              fill="none"
              viewBox="0 0 48 48"
              aria-hidden="true"
            >
              <path
                d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className="mt-4">
              <label
                htmlFor="file-upload"
                className="cursor-pointer inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-medical-blue hover:bg-medical-darkBlue focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-medical-blue"
              >
                <span>Select MRI Image</span>
                <input
                  id="file-upload"
                  ref={fileInputRef}
                  type="file"
                  className="sr-only"
                  accept="image/jpeg,image/jpg,image/png,application/dicom"
                  onChange={handleFileInputChange}
                  aria-label="Upload MRI image file"
                />
              </label>
            </div>
            <p className="mt-2 text-xs text-gray-500">
              or drag and drop your image here
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Supported formats: JPEG, PNG, DICOM (max 10MB)
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Image Preview */}
          <ImagePreview
            imageUrl={previewUrl!}
            fileName={selectedFile.name}
            fileSize={selectedFile.size}
            onRemove={handleRemoveFile}
          />

          {/* Analyze Button */}
          <button
            onClick={handleUpload}
            disabled={isUploading}
            className="w-full flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-medical-blue hover:bg-medical-darkBlue focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-medical-blue disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            aria-label="Analyze MRI image"
          >
            {isUploading ? (
              <>
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Analyzing MRI Image...
              </>
            ) : (
              <>
                <svg
                  className="w-5 h-5 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                  />
                </svg>
                Analyze MRI Image
              </>
            )}
          </button>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg
                className="h-5 w-5 text-red-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div className="ml-3 flex-1">
              <p className="text-sm text-red-800">{error}</p>
              {selectedFile && (
                <button
                  onClick={handleRetry}
                  className="mt-2 text-sm font-medium text-red-600 hover:text-red-500"
                >
                  Retry Upload
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isUploading && (
        <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg
                className="animate-spin h-5 w-5 text-blue-600"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-blue-800">
                Processing your MRI image with our AI model. This may take a few moments...
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
