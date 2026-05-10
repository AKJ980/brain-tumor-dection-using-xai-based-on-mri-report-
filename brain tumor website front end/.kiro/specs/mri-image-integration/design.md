# Design Document

## Overview

This design document outlines the integration of a symptom-based brain tumor risk assessment system with an ML-powered MRI image analysis backend. The solution creates a seamless two-stage diagnostic workflow that combines patient-reported symptoms with advanced image analysis.

### System Architecture

The integration consists of three main components:

1. **React Frontend** - Existing symptom assessment application with new MRI upload capabilities
2. **Flask Backend API** - New REST API wrapping the existing TensorFlow model
3. **Integration Layer** - API client service and state management for coordinating between frontend and backend

### Key Design Decisions

- **Conditional Upload**: MRI upload is only shown when symptom risk > 50% to avoid unnecessary image processing
- **Non-blocking Integration**: Symptom assessment results remain visible even if MRI analysis fails
- **Stateless Backend**: Backend does not persist images, maintaining privacy and reducing storage requirements
- **Progressive Enhancement**: Users can complete symptom assessment without MRI upload; image analysis is an optional enhancement

## Architecture

### High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     React Frontend                          │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Symptom Assessment Flow                             │  │
│  │  (BasicDetails → Symptoms → RiskFactors → Results)   │  │
│  └──────────────────────────────────────────────────────┘  │
│                           │                                  │
│                           ▼                                  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Results Display Component                           │  │
│  │  - Shows symptom-based risk percentage              │  │
│  │  - Conditionally renders MRI Upload (if risk > 50%) │  │
│  └──────────────────────────────────────────────────────┘  │
│                           │                                  │
│                           ▼                                  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  MRI Upload Component (NEW)                          │  │
│  │  - File selection/drag-drop                          │  │
│  │  - Image preview                                     │  │
│  │  - Upload validation                                 │  │
│  └──────────────────────────────────────────────────────┘  │
│                           │                                  │
│                           │ HTTP POST /predict               │
│                           ▼                                  │
└───────────────────────────┼──────────────────────────────────┘
                            │
                            │ multipart/form-data
                            │
┌───────────────────────────▼──────────────────────────────────┐
│                    Flask Backend API (NEW)                   │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  /predict Endpoint                                   │  │
│  │  - Receives image file                               │  │
│  │  - Validates and preprocesses                        │  │
│  │  - Invokes TensorFlow model                          │  │
│  │  - Returns JSON prediction                           │  │
│  └──────────────────────────────────────────────────────┘  │
│                           │                                  │
│                           ▼                                  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  TensorFlow Model (Existing)                         │  │
│  │  - fine_tuned_model.h5                               │  │
│  │  - 128x128 input size                                │  │
│  │  - 4 classes: glioma, meningioma, pituitary, no_tumor│ │
│  └──────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

### Data Flow

```
User completes symptom assessment
         │
         ▼
Risk calculation (frontend)
         │
         ▼
Display results with risk percentage
         │
         ▼
    [Risk > 50%?]
         │
    ┌────┴────┐
    │         │
   Yes       No
    │         │
    │         └──> End (no MRI upload option)
    │
    ▼
Show MRI upload interface
    │
    ▼
User selects/drops image file
    │
    ▼
Frontend validation (type, size)
    │
    ▼
Display image preview
    │
    ▼
User clicks "Analyze MRI"
    │
    ▼
POST to /predict with FormData
    │
    ▼
Backend receives and validates
    │
    ▼
Preprocess image (resize, normalize)
    │
    ▼
TensorFlow model prediction
    │
    ▼
Return JSON response
    │
    ▼
Frontend receives prediction
    │
    ▼
Update state with MRI results
    │
    ▼
Display unified results:
- Symptom risk percentage
- MRI prediction (tumor type)
- MRI confidence score
- Combined recommendations
```

## Components and Interfaces

### Frontend Components

#### 1. MRIUploadSection Component (NEW)

**Purpose**: Conditional component that appears in ResultsDisplay when risk > 50%

**Props**:
```typescript
interface MRIUploadSectionProps {
  riskPercentage: number;
  onPredictionComplete: (prediction: MRIPrediction) => void;
  onError: (error: string) => void;
}
```

**State**:
```typescript
interface MRIUploadState {
  selectedFile: File | null;
  previewUrl: string | null;
  isUploading: boolean;
  uploadProgress: number;
  error: string | null;
  prediction: MRIPrediction | null;
}
```

**Responsibilities**:
- Render upload interface (button + drag-drop zone)
- Validate file type and size
- Generate image preview
- Trigger API call to backend
- Display loading state during processing
- Handle errors and display user-friendly messages
- Display prediction results

#### 2. ImagePreview Component (NEW)

**Purpose**: Display preview of selected MRI image before upload

**Props**:
```typescript
interface ImagePreviewProps {
  imageUrl: string;
  fileName: string;
  fileSize: number;
  onRemove: () => void;
}
```

**Responsibilities**:
- Display image thumbnail
- Show file metadata (name, size)
- Provide remove/change file option

#### 3. MRIPredictionDisplay Component (NEW)

**Purpose**: Display MRI analysis results alongside symptom assessment

**Props**:
```typescript
interface MRIPredictionDisplayProps {
  prediction: MRIPrediction;
  symptomRisk: number;
}
```

**Responsibilities**:
- Display predicted tumor type
- Show confidence percentage
- Display all class probabilities
- Provide visual indicators (icons, colors)
- Show comparison with symptom-based risk

#### 4. Updated ResultsDisplay Component

**Changes**:
- Add conditional rendering of MRIUploadSection when risk > 50%
- Integrate MRIPredictionDisplay when MRI results available
- Update recommendations to combine both assessments
- Handle MRI upload state and errors

### Backend Components

#### 1. Flask Application (NEW)

**File**: `brain tumor backend/tumor_backend/api.py`

**Structure**:
```python
from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
import numpy as np
import cv2
from werkzeug.utils import secure_filename
import os

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend requests

# Configuration
IMAGE_SIZE = 128
LABELS = ['glioma', 'meningioma', 'pituitary', 'no_tumor']
MODEL_PATH = r"C:\Users\Dell\Downloads\fine_tuned_model.h5"
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'dcm'}

# Global model instance
model = None

@app.before_first_request
def load_model():
    """Load TensorFlow model on startup"""
    pass

@app.route('/predict', methods=['POST'])
def predict():
    """Handle MRI image prediction requests"""
    pass

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    pass

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=False)
```

**Responsibilities**:
- Load TensorFlow model on startup
- Handle CORS for cross-origin requests
- Validate incoming requests
- Process image files
- Return predictions as JSON
- Handle errors gracefully

#### 2. Image Preprocessing Module

**File**: `brain tumor backend/tumor_backend/preprocessing.py`

**Functions**:
```python
def preprocess_image(image_bytes: bytes) -> np.ndarray:
    """
    Preprocess uploaded image for model input
    
    Args:
        image_bytes: Raw image file bytes
        
    Returns:
        Preprocessed numpy array ready for model
    """
    pass

def validate_image(file) -> tuple[bool, str]:
    """
    Validate uploaded image file
    
    Returns:
        (is_valid, error_message)
    """
    pass
```

**Responsibilities**:
- Decode image from bytes
- Resize to 128x128
- Normalize pixel values (0-1 range)
- Handle different image formats
- Validate image dimensions and format

### Service Layer

#### MRI Prediction Service (NEW)

**File**: `brain tumor website front end/brain-tumor-assessment/src/services/mriPredictionService.ts`

**Interface**:
```typescript
export interface MRIPrediction {
  predictedClass: string;
  confidence: number;
  probabilities: {
    glioma: number;
    meningioma: number;
    pituitary: number;
    no_tumor: number;
  };
  processingTime?: number;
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
```

**Functions**:
```typescript
export const predictMRIImage = async (
  imageFile: File
): Promise<MRIPredictionResponse> => {
  // Implementation
};

export const validateImageFile = (file: File): {
  valid: boolean;
  error?: string;
} => {
  // Implementation
};
```

**Responsibilities**:
- Create FormData with image file
- Make POST request to backend /predict endpoint
- Handle network errors and timeouts
- Parse and validate response
- Transform backend response to frontend types

### State Management

#### Updated AppContext

**New State Fields**:
```typescript
export interface AppState {
  // ... existing fields
  mriUpload: {
    file: File | null;
    prediction: MRIPrediction | null;
    isUploading: boolean;
    error: string | null;
  };
}
```

**New Actions**:
```typescript
type AppAction =
  | // ... existing actions
  | { type: 'SET_MRI_FILE'; payload: File | null }
  | { type: 'SET_MRI_PREDICTION'; payload: MRIPrediction }
  | { type: 'SET_MRI_UPLOADING'; payload: boolean }
  | { type: 'SET_MRI_ERROR'; payload: string | null }
  | { type: 'CLEAR_MRI_DATA' };
```

**New Helper Functions**:
```typescript
interface AppContextType {
  // ... existing functions
  setMRIFile: (file: File | null) => void;
  setMRIPrediction: (prediction: MRIPrediction) => void;
  setMRIUploading: (uploading: boolean) => void;
  setMRIError: (error: string | null) => void;
  clearMRIData: () => void;
}
```

### Type Definitions

#### Updated Types (NEW)

**File**: `brain tumor website front end/brain-tumor-assessment/src/types/mri.ts`

```typescript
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

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'application/dicom'
] as const;

export const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB

export type ImageValidationError =
  | 'INVALID_TYPE'
  | 'FILE_TOO_LARGE'
  | 'NO_FILE'
  | 'INVALID_IMAGE';
```

## Data Models

### Backend API Request/Response

#### POST /predict Request

```
POST /predict HTTP/1.1
Host: localhost:5000
Content-Type: multipart/form-data; boundary=----WebKitFormBoundary

------WebKitFormBoundary
Content-Disposition: form-data; name="image"; filename="mri_scan.jpg"
Content-Type: image/jpeg

[binary image data]
------WebKitFormBoundary--
```

#### POST /predict Response (Success)

```json
{
  "success": true,
  "data": {
    "predicted_class": "glioma",
    "confidence": 0.8734,
    "probabilities": {
      "glioma": 0.8734,
      "meningioma": 0.0821,
      "pituitary": 0.0312,
      "no_tumor": 0.0133
    },
    "processing_time_ms": 245
  }
}
```

#### POST /predict Response (Error)

```json
{
  "success": false,
  "error": {
    "code": "INVALID_IMAGE",
    "message": "The uploaded file is not a valid image",
    "details": {
      "allowed_formats": ["JPEG", "PNG", "DICOM"]
    }
  }
}
```

### Frontend State Models

#### Combined Assessment Result

```typescript
interface CombinedAssessmentResult {
  symptomAssessment: {
    riskPercentage: number;
    riskCategory: 'low' | 'moderate' | 'high';
    contributingSymptoms: string[];
    recommendations: string[];
    explanation: string;
  };
  mriAnalysis?: {
    predictedClass: string;
    confidence: number;
    probabilities: Record<string, number>;
  };
  combinedRecommendations: string[];
  assessmentComplete: boolean;
}
```

## Error Handling

### Frontend Error Handling

#### Error Types and User Messages

```typescript
const ERROR_MESSAGES: Record<string, string> = {
  INVALID_TYPE: 'Please upload a valid image file (JPEG, PNG, or DICOM)',
  FILE_TOO_LARGE: 'File size must be less than 10MB',
  NO_FILE: 'Please select an image file to upload',
  NETWORK_ERROR: 'Unable to connect to the server. Please check your internet connection.',
  SERVER_ERROR: 'Server error occurred. Please try again later.',
  TIMEOUT: 'Request timed out. Please try again.',
  INVALID_RESPONSE: 'Received invalid response from server',
  MODEL_ERROR: 'Error processing image. Please try a different image.',
};
```

#### Error Handling Strategy

1. **Validation Errors**: Caught immediately on file selection, displayed inline
2. **Network Errors**: Retry button provided, error logged to console
3. **Server Errors**: User-friendly message displayed, technical details logged
4. **Timeout Errors**: 30-second timeout, retry option provided
5. **Graceful Degradation**: Symptom assessment results remain visible even if MRI fails

### Backend Error Handling

#### Error Response Structure

```python
def error_response(code: str, message: str, status_code: int, details=None):
    """Generate standardized error response"""
    response = {
        'success': False,
        'error': {
            'code': code,
            'message': message
        }
    }
    if details:
        response['error']['details'] = details
    return jsonify(response), status_code
```

#### Error Scenarios

1. **Missing File**: 400 Bad Request
2. **Invalid File Type**: 400 Bad Request
3. **File Too Large**: 413 Payload Too Large
4. **Model Not Loaded**: 503 Service Unavailable
5. **Processing Error**: 500 Internal Server Error
6. **Invalid Image Data**: 400 Bad Request

### Error Logging

**Frontend**:
```typescript
const logError = (context: string, error: any) => {
  console.error(`[MRI Upload Error - ${context}]`, {
    message: error.message,
    stack: error.stack,
    timestamp: new Date().toISOString()
  });
};
```

**Backend**:
```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Usage
logger.error(f"Model prediction failed: {str(e)}", exc_info=True)
```

## Testing Strategy

### Frontend Testing

#### Unit Tests

**Component Tests**:
- `MRIUploadSection.test.tsx`: Test file selection, validation, upload triggering
- `ImagePreview.test.tsx`: Test preview rendering, file removal
- `MRIPredictionDisplay.test.tsx`: Test prediction display, formatting
- `mriPredictionService.test.ts`: Test API calls, error handling, response parsing

**Test Cases**:
```typescript
describe('MRIUploadSection', () => {
  it('should not render when risk is 50% or below', () => {});
  it('should render when risk is above 50%', () => {});
  it('should validate file type on selection', () => {});
  it('should validate file size on selection', () => {});
  it('should display preview after valid file selection', () => {});
  it('should show loading state during upload', () => {});
  it('should display error message on upload failure', () => {});
  it('should display prediction results on success', () => {});
});

describe('mriPredictionService', () => {
  it('should create FormData with image file', () => {});
  it('should handle network errors', () => {});
  it('should handle timeout errors', () => {});
  it('should parse successful response correctly', () => {});
  it('should handle malformed responses', () => {});
});
```

#### Integration Tests

```typescript
describe('MRI Upload Integration', () => {
  it('should complete full upload flow from file selection to results', () => {});
  it('should update app state correctly throughout upload process', () => {});
  it('should display combined results after MRI analysis', () => {});
  it('should handle upload failure gracefully without losing symptom results', () => {});
});
```

### Backend Testing

#### Unit Tests

**File**: `brain tumor backend/tumor_backend/tests/test_api.py`

```python
import pytest
from api import app

@pytest.fixture
def client():
    app.config['TESTING'] = True
    with app.test_client() as client:
        yield client

def test_health_endpoint(client):
    """Test health check endpoint"""
    pass

def test_predict_no_file(client):
    """Test prediction endpoint without file"""
    pass

def test_predict_invalid_file_type(client):
    """Test prediction with invalid file type"""
    pass

def test_predict_valid_image(client):
    """Test prediction with valid image"""
    pass

def test_predict_file_too_large(client):
    """Test prediction with oversized file"""
    pass
```

**File**: `brain tumor backend/tumor_backend/tests/test_preprocessing.py`

```python
def test_preprocess_image_dimensions():
    """Test image is resized to 128x128"""
    pass

def test_preprocess_image_normalization():
    """Test pixel values are normalized to 0-1"""
    pass

def test_validate_image_valid_formats():
    """Test validation accepts valid formats"""
    pass

def test_validate_image_invalid_formats():
    """Test validation rejects invalid formats"""
    pass
```

#### Integration Tests

```python
def test_end_to_end_prediction(client):
    """Test complete prediction flow with real image"""
    # Load test MRI image
    # Send to /predict endpoint
    # Verify response structure
    # Verify prediction is one of valid classes
    pass

def test_model_loading():
    """Test model loads successfully on startup"""
    pass
```

### Manual Testing Checklist

#### Frontend
- [ ] MRI upload section appears only when risk > 50%
- [ ] File selection dialog works correctly
- [ ] Drag and drop functionality works
- [ ] Invalid file types show error message
- [ ] Files over 10MB show error message
- [ ] Image preview displays correctly
- [ ] Loading indicator shows during upload
- [ ] Prediction results display correctly
- [ ] Error messages are user-friendly
- [ ] Retry button works after errors
- [ ] Combined results display both assessments
- [ ] Responsive design works on mobile/tablet/desktop

#### Backend
- [ ] Server starts without errors
- [ ] Model loads successfully on startup
- [ ] /health endpoint returns 200
- [ ] /predict accepts valid images
- [ ] /predict rejects invalid files
- [ ] CORS headers are present
- [ ] Predictions match expected format
- [ ] Error responses are properly formatted
- [ ] Server handles concurrent requests
- [ ] Memory is released after processing

### Performance Testing

#### Frontend
- Test upload performance with various image sizes
- Measure time from file selection to results display
- Test with slow network conditions
- Verify no memory leaks during multiple uploads

#### Backend
- Test concurrent request handling (10+ simultaneous requests)
- Measure prediction latency
- Monitor memory usage during processing
- Test with various image sizes and formats

### Security Testing

- Verify HTTPS is used in production
- Test file upload size limits are enforced
- Verify file type validation cannot be bypassed
- Test for path traversal vulnerabilities
- Verify no sensitive data in error messages
- Test CORS configuration is restrictive

## Implementation Notes

### Frontend Implementation Considerations

1. **Axios Installation**: Need to add axios to package.json for API calls
2. **File Upload**: Use FormData API for multipart/form-data encoding
3. **Image Preview**: Use FileReader API to generate preview URLs
4. **Loading States**: Implement proper loading indicators for better UX
5. **Error Boundaries**: Consider adding error boundaries around MRI upload section
6. **Accessibility**: Ensure file upload is keyboard accessible and screen reader friendly

### Backend Implementation Considerations

1. **Model Path**: Make model path configurable via environment variable
2. **CORS Configuration**: Configure allowed origins for production
3. **File Cleanup**: Ensure temporary files are cleaned up after processing
4. **Logging**: Implement comprehensive logging for debugging
5. **Health Check**: Implement health check endpoint for monitoring
6. **Rate Limiting**: Consider adding rate limiting for production
7. **Model Caching**: Model is loaded once at startup and reused

### Deployment Considerations

#### Frontend
- Build optimized production bundle
- Configure API endpoint URL via environment variables
- Enable HTTPS in production
- Configure proper CORS origins

#### Backend
- Use production WSGI server (Gunicorn or uWSGI)
- Configure proper logging
- Set up monitoring and health checks
- Secure model file access
- Configure firewall rules
- Consider containerization (Docker)

### Configuration Management

#### Frontend Environment Variables

```env
REACT_APP_API_BASE_URL=http://localhost:5000
REACT_APP_MAX_IMAGE_SIZE=10485760
REACT_APP_API_TIMEOUT=30000
```

#### Backend Environment Variables

```env
MODEL_PATH=/path/to/fine_tuned_model.h5
FLASK_ENV=production
CORS_ORIGINS=https://yourdomain.com
MAX_FILE_SIZE=10485760
PORT=5000
```

### API Versioning

Consider adding API versioning for future compatibility:
- `/api/v1/predict`
- `/api/v1/health`

This allows for breaking changes in future versions while maintaining backward compatibility.
