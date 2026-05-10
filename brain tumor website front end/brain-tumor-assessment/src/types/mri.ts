// MRI Prediction Types

export interface MRIPrediction {
  predictedClass: 'glioma' | 'meningioma' | 'pituitary' | 'no_tumor';
  confidence: number;
  probabilities: {
    glioma: number;
    meningioma: number;
    pituitary: number;
    no_tumor: number;
  };
  processingTime?: number;
}

export interface MRIUploadState {
  file: File | null;
  previewUrl: string | null;
  prediction: MRIPrediction | null;
  isUploading: boolean;
  error: string | null;
}

export interface MRIPredictionError {
  code: string;
  message: string;
  details?: any;
}

export interface MRIPredictionResponse {
  success: boolean;
  data?: MRIPrediction;
  error?: MRIPredictionError;
}

// Constants for validation
export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'application/dicom'
] as const;

export const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB in bytes

export type ImageValidationError =
  | 'INVALID_TYPE'
  | 'FILE_TOO_LARGE'
  | 'NO_FILE'
  | 'INVALID_IMAGE';

// Error messages mapping
export const ERROR_MESSAGES: Record<string, string> = {
  INVALID_TYPE: 'Please upload a valid image file (JPEG, PNG, or DICOM)',
  FILE_TOO_LARGE: 'File size must be less than 10MB',
  NO_FILE: 'Please select an image file to upload',
  NETWORK_ERROR: 'Unable to connect to the server. Please check your internet connection.',
  SERVER_ERROR: 'Server error occurred. Please try again later.',
  TIMEOUT: 'Request timed out. Please try again.',
  INVALID_RESPONSE: 'Received invalid response from server',
  MODEL_ERROR: 'Error processing image. Please try a different image.',
  MODEL_NOT_LOADED: 'The analysis service is currently unavailable. Please try again later.',
  INVALID_FILE: 'The selected file is not valid. Please choose a different image.',
  PREPROCESSING_ERROR: 'Unable to process the image. Please ensure it is a valid MRI scan.',
  PREDICTION_ERROR: 'Failed to analyze the image. Please try again.',
  INTERNAL_ERROR: 'An unexpected error occurred. Please try again.',
};

// Tumor type display names
export const TUMOR_TYPE_LABELS: Record<string, string> = {
  glioma: 'Glioma',
  meningioma: 'Meningioma',
  pituitary: 'Pituitary Tumor',
  no_tumor: 'No Tumor Detected'
};

// Tumor type descriptions
export const TUMOR_TYPE_DESCRIPTIONS: Record<string, string> = {
  glioma: 'A type of tumor that occurs in the brain and spinal cord',
  meningioma: 'A tumor that arises from the meninges (membranes surrounding the brain and spinal cord)',
  pituitary: 'A tumor that forms in the pituitary gland',
  no_tumor: 'No tumor was detected in the MRI scan'
};
