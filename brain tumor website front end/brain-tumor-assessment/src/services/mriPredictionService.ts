import axios, { AxiosError } from 'axios';
import {
  MRIPrediction,
  MRIPredictionResponse,
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE,
  ERROR_MESSAGES
} from '../types/mri';

// API Configuration
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';
const API_TIMEOUT = parseInt(process.env.REACT_APP_API_TIMEOUT || '30000'); // 30 seconds

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Accept': 'application/json',
  }
});

/**
 * Validate image file before upload
 * Checks file type and size
 */
export const validateImageFile = (file: File): {
  valid: boolean;
  error?: string;
} => {
  // Check if file exists
  if (!file) {
    return {
      valid: false,
      error: ERROR_MESSAGES.NO_FILE
    };
  }

  // Check file type
  const isValidType = ALLOWED_IMAGE_TYPES.includes(file.type as any);
  if (!isValidType) {
    return {
      valid: false,
      error: ERROR_MESSAGES.INVALID_TYPE
    };
  }

  // Check file size
  if (file.size > MAX_IMAGE_SIZE) {
    const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
    const maxMB = (MAX_IMAGE_SIZE / (1024 * 1024)).toFixed(0);
    return {
      valid: false,
      error: `File size (${sizeMB}MB) exceeds maximum allowed size of ${maxMB}MB`
    };
  }

  return { valid: true };
};

/**
 * Send MRI image to backend for prediction
 * 
 * @param imageFile - The MRI image file to analyze
 * @returns Promise with prediction response
 */
export const predictMRIImage = async (
  imageFile: File
): Promise<MRIPredictionResponse> => {
  try {
    // Validate file before sending
    const validation = validateImageFile(imageFile);
    if (!validation.valid) {
      return {
        success: false,
        error: {
          code: 'INVALID_FILE',
          message: validation.error || ERROR_MESSAGES.INVALID_FILE
        }
      };
    }

    // Create FormData for multipart/form-data request
    const formData = new FormData();
    formData.append('image', imageFile);

    // Log request for debugging
    console.log('[MRI Service] Sending prediction request', {
      fileName: imageFile.name,
      fileSize: imageFile.size,
      fileType: imageFile.type,
      timestamp: new Date().toISOString()
    });

    // Send POST request to backend
    const response = await apiClient.post('/predict', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      }
    });

    // Check if response has expected structure
    if (!response.data || typeof response.data !== 'object') {
      console.error('[MRI Service] Invalid response structure', response.data);
      return {
        success: false,
        error: {
          code: 'INVALID_RESPONSE',
          message: ERROR_MESSAGES.INVALID_RESPONSE
        }
      };
    }

    // Check if backend returned success
    if (response.data.success && response.data.data) {
      const predictionData = response.data.data;
      
      // Transform backend response to frontend type
      const prediction: MRIPrediction = {
        predictedClass: predictionData.predicted_class,
        confidence: predictionData.confidence,
        probabilities: predictionData.probabilities,
        processingTime: predictionData.processing_time_ms
      };

      console.log('[MRI Service] Prediction successful', {
        predictedClass: prediction.predictedClass,
        confidence: prediction.confidence,
        processingTime: prediction.processingTime
      });

      return {
        success: true,
        data: prediction
      };
    }

    // Backend returned error
    if (response.data.error) {
      const errorCode = response.data.error.code || 'UNKNOWN_ERROR';
      const errorMessage = ERROR_MESSAGES[errorCode] || response.data.error.message || ERROR_MESSAGES.SERVER_ERROR;
      
      console.error('[MRI Service] Backend error', response.data.error);
      
      return {
        success: false,
        error: {
          code: errorCode,
          message: errorMessage,
          details: response.data.error.details
        }
      };
    }

    // Unexpected response format
    return {
      success: false,
      error: {
        code: 'INVALID_RESPONSE',
        message: ERROR_MESSAGES.INVALID_RESPONSE
      }
    };

  } catch (error) {
    // Handle axios errors
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError;

      // Timeout error
      if (axiosError.code === 'ECONNABORTED') {
        console.error('[MRI Service] Request timeout', {
          timeout: API_TIMEOUT,
          timestamp: new Date().toISOString()
        });
        return {
          success: false,
          error: {
            code: 'TIMEOUT',
            message: ERROR_MESSAGES.TIMEOUT
          }
        };
      }

      // Network error
      if (!axiosError.response) {
        console.error('[MRI Service] Network error', {
          message: axiosError.message,
          timestamp: new Date().toISOString()
        });
        return {
          success: false,
          error: {
            code: 'NETWORK_ERROR',
            message: ERROR_MESSAGES.NETWORK_ERROR
          }
        };
      }

      // Server error response
      const status = axiosError.response.status;
      const responseData = axiosError.response.data as any;

      console.error('[MRI Service] Server error', {
        status,
        data: responseData,
        timestamp: new Date().toISOString()
      });

      // Extract error from response if available
      if (responseData && responseData.error) {
        const errorCode = responseData.error.code || 'SERVER_ERROR';
        const errorMessage = ERROR_MESSAGES[errorCode] || responseData.error.message || ERROR_MESSAGES.SERVER_ERROR;
        
        return {
          success: false,
          error: {
            code: errorCode,
            message: errorMessage,
            details: responseData.error.details
          }
        };
      }

      // Generic server error
      return {
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: ERROR_MESSAGES.SERVER_ERROR
        }
      };
    }

    // Unknown error
    console.error('[MRI Service] Unexpected error', {
      error,
      timestamp: new Date().toISOString()
    });

    return {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: ERROR_MESSAGES.INTERNAL_ERROR,
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    };
  }
};

/**
 * Format file size for display
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Check if backend API is healthy
 */
export const checkAPIHealth = async (): Promise<boolean> => {
  try {
    const response = await apiClient.get('/health', { timeout: 5000 });
    return response.data.status === 'healthy' && response.data.model_status === 'loaded';
  } catch (error) {
    console.error('[MRI Service] Health check failed', error);
    return false;
  }
};
