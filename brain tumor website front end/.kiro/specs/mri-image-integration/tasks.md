# Implementation Plan

- [x] 1. Set up backend Flask API structure


  - Create new `api.py` file in backend directory with Flask app initialization
  - Configure CORS to allow frontend origin requests
  - Add health check endpoint at `/health` that returns 200 OK
  - Add environment variable configuration for model path and port
  - _Requirements: 4.1, 7.7_

- [x] 2. Implement backend model loading and initialization


  - Create model loading function that runs on Flask app startup
  - Load TensorFlow model from configured path
  - Implement error handling for model loading failures
  - Add logging for successful model load and errors
  - Store model in global variable for reuse across requests
  - _Requirements: 7.1, 7.2, 7.6_

- [x] 3. Create backend image preprocessing module


  - Create `preprocessing.py` file with image preprocessing functions
  - Implement `preprocess_image()` function to decode image bytes, resize to 128x128, and normalize pixel values
  - Implement `validate_image()` function to check file type and size
  - Add support for JPEG, PNG, and DICOM formats
  - Write unit tests for preprocessing functions
  - _Requirements: 4.4, 7.3_

- [x] 4. Implement backend /predict endpoint


  - Create POST endpoint at `/predict` that accepts multipart/form-data
  - Extract image file from request and validate it exists
  - Call validation function and return 400 error if invalid
  - Call preprocessing function to prepare image for model
  - Pass preprocessed image through TensorFlow model
  - Extract predicted class, confidence score, and all class probabilities
  - Return JSON response with prediction data
  - Implement error handling for each step with appropriate HTTP status codes
  - _Requirements: 4.2, 4.3, 4.5, 4.6, 4.7, 4.8, 7.4, 7.5_

- [ ] 5. Write backend unit tests
  - Create `tests/test_api.py` with test cases for Flask endpoints
  - Test health check endpoint returns 200
  - Test /predict endpoint with no file returns 400
  - Test /predict endpoint with invalid file type returns 400
  - Test /predict endpoint with oversized file returns 413
  - Test /predict endpoint with valid image returns successful prediction
  - Create `tests/test_preprocessing.py` with preprocessing test cases
  - Test image resizing to 128x128 dimensions
  - Test pixel normalization to 0-1 range
  - Test validation accepts valid formats and rejects invalid formats
  - _Requirements: 4.7, 4.8_

- [x] 6. Install axios and create frontend MRI types


  - Add axios to package.json dependencies
  - Create `src/types/mri.ts` file with MRI-related TypeScript interfaces
  - Define `MRIPrediction` interface with predictedClass, confidence, and probabilities
  - Define `MRIUploadState` interface for component state management
  - Define `ALLOWED_IMAGE_TYPES` and `MAX_IMAGE_SIZE` constants
  - Define `ImageValidationError` type for validation errors
  - Export all types and constants
  - _Requirements: 1.3, 2.1, 2.2, 2.3_

- [x] 7. Create frontend MRI prediction service


  - Create `src/services/mriPredictionService.ts` file
  - Implement `validateImageFile()` function to check file type and size
  - Implement `predictMRIImage()` function that creates FormData with image file
  - Configure axios POST request to backend /predict endpoint with 30-second timeout
  - Add error handling for network errors, timeouts, and invalid responses
  - Parse backend response and transform to frontend MRIPrediction type
  - Return standardized response object with success flag and data/error
  - Write unit tests for service functions
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7_

- [x] 8. Update AppContext with MRI state management


  - Add `mriUpload` field to AppState interface with file, prediction, isUploading, and error properties
  - Add new action types: SET_MRI_FILE, SET_MRI_PREDICTION, SET_MRI_UPLOADING, SET_MRI_ERROR, CLEAR_MRI_DATA
  - Implement reducer cases for each new action type
  - Add helper functions: setMRIFile, setMRIPrediction, setMRIUploading, setMRIError, clearMRIData
  - Update RESET_FORM action to clear MRI data
  - Export updated context type with new helper functions
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7_

- [x] 9. Create ImagePreview component


  - Create `src/components/results/ImagePreview.tsx` file
  - Accept imageUrl, fileName, fileSize, and onRemove props
  - Render image thumbnail with proper sizing and aspect ratio
  - Display file name and formatted file size
  - Add remove/change file button with icon
  - Style with Tailwind CSS matching existing design system
  - Add accessibility attributes (alt text, ARIA labels)
  - Write unit tests for component rendering and interactions
  - _Requirements: 2.4, 2.5, 10.5_

- [x] 10. Create MRIPredictionDisplay component


  - Create `src/components/results/MRIPredictionDisplay.tsx` file
  - Accept prediction and symptomRisk props
  - Display predicted tumor type with appropriate icon and color coding
  - Show confidence percentage with visual indicator (progress bar or gauge)
  - Display all class probabilities in a formatted list or chart
  - Add comparison section showing symptom risk vs MRI prediction
  - Handle "no_tumor" prediction with appropriate messaging
  - Style with Tailwind CSS and medical theme colors
  - Add accessibility attributes for screen readers
  - Write unit tests for different prediction scenarios
  - _Requirements: 5.2, 5.3, 5.4, 5.5, 10.5_

- [x] 11. Create MRIUploadSection component


  - Create `src/components/results/MRIUploadSection.tsx` file
  - Accept riskPercentage, onPredictionComplete, and onError props
  - Implement component state for file, previewUrl, isUploading, error, and prediction
  - Create file input element with accept attribute for allowed image types
  - Implement drag-and-drop zone with visual feedback on hover/drag
  - Add file selection handler that validates file type and size
  - Generate preview URL using FileReader API when valid file selected
  - Render ImagePreview component when file is selected
  - Add "Analyze MRI" button that triggers upload
  - Implement upload handler that calls mriPredictionService
  - Show loading indicator with progress message during upload
  - Display error messages inline when validation or upload fails
  - Render MRIPredictionDisplay component when prediction received
  - Add retry button for failed uploads
  - Style with Tailwind CSS and ensure responsive design
  - Write unit tests for file selection, validation, upload flow, and error handling
  - _Requirements: 1.1, 1.4, 1.5, 1.6, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 6.3, 6.4, 10.1, 10.2, 10.3, 10.6, 10.7_

- [x] 12. Update ResultsDisplay component with conditional MRI upload


  - Import MRIUploadSection component
  - Add conditional rendering logic to show MRIUploadSection only when results.riskPercentage > 50
  - Add explanatory message above MRI upload section explaining why it's recommended
  - Implement onPredictionComplete handler to update app state with MRI prediction
  - Implement onError handler to display MRI errors without hiding symptom results
  - Update recommendations section to combine symptom and MRI recommendations when both available
  - Add section showing both assessments side-by-side when MRI prediction exists
  - Ensure symptom assessment results remain visible even if MRI upload fails
  - Update disclaimer to mention MRI analysis when applicable
  - Test responsive layout with MRI section on mobile, tablet, and desktop
  - _Requirements: 1.1, 1.2, 1.6, 5.1, 5.6, 5.7, 6.7, 10.1, 10.2, 10.3_

- [ ] 13. Implement combined recommendations logic
  - Create `src/utils/combinedRecommendations.ts` file
  - Implement function that takes symptom assessment and MRI prediction as inputs
  - Add logic to reconcile conflicting results (e.g., high symptom risk but "no_tumor" MRI)
  - Generate updated recommendations that consider both assessments
  - Prioritize MRI results when confidence is high (>80%)
  - Add explanatory text when results diverge significantly
  - Return combined recommendations array with prioritized action items
  - Write unit tests for various combinations of symptom risk and MRI predictions
  - _Requirements: 5.4, 5.6_

- [ ] 14. Add error handling and user feedback
  - Update MRIUploadSection to display specific error messages for each error type
  - Implement error logging to console with context and timestamp
  - Add user-friendly messages for network errors with connectivity suggestions
  - Add retry functionality that preserves selected file
  - Implement timeout handling with clear messaging
  - Add error boundary around MRI upload section to prevent app crashes
  - Display server errors with "try again later" messaging
  - Ensure all error states are accessible via keyboard and screen readers
  - Write tests for each error scenario
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7_

- [ ] 15. Implement security and privacy measures
  - Configure axios to use HTTPS in production via environment variable
  - Add cleanup logic to revoke preview URLs when component unmounts
  - Ensure no image data persists in browser storage after session
  - Add appropriate request headers (Content-Type, Accept) to API calls
  - Verify error messages don't expose sensitive system information
  - Add input sanitization for file names before display
  - Configure backend to not persist uploaded images to disk
  - Add memory cleanup in backend after prediction completes
  - Test that temporary files are removed after processing
  - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7_

- [x] 16. Create environment configuration files



  - Create `.env.example` file in frontend with API_BASE_URL, MAX_IMAGE_SIZE, and API_TIMEOUT variables
  - Create `.env` file in frontend with development values
  - Update frontend service to read API URL from environment variable
  - Create backend configuration file for MODEL_PATH, PORT, CORS_ORIGINS, and MAX_FILE_SIZE
  - Update backend to read configuration from environment variables
  - Add documentation in README for required environment variables
  - _Requirements: 4.1, 7.7_

- [ ] 17. Write integration tests
  - Create frontend integration test for complete upload flow from file selection to results display
  - Test that app state updates correctly throughout MRI upload process
  - Test combined results display with both symptom and MRI data
  - Test graceful degradation when MRI upload fails but symptom results remain
  - Create backend integration test for end-to-end prediction with real test image
  - Test model loading on application startup
  - Test concurrent request handling
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 5.1, 5.6, 6.7_

- [ ] 18. Implement responsive design and accessibility
  - Test MRI upload interface on mobile devices and adjust touch targets to minimum 44x44px
  - Ensure drag-and-drop works on touch devices
  - Test tablet layout and adjust results display for optimal readability
  - Verify desktop layout utilizes screen space efficiently
  - Add ARIA labels to all upload controls and buttons
  - Ensure keyboard navigation works for file selection and upload
  - Test with screen reader to verify all elements are properly announced
  - Add focus indicators for keyboard navigation
  - Test image preview scaling on different screen sizes
  - Verify color contrast meets WCAG AA standards
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7_

- [ ] 19. Perform manual testing and bug fixes
  - Test complete user flow: symptom assessment → high risk → MRI upload → combined results
  - Test with various image formats (JPEG, PNG) and sizes
  - Test error scenarios: invalid file type, oversized file, network error, server error
  - Test on multiple browsers (Chrome, Firefox, Safari, Edge)
  - Test responsive design on actual mobile and tablet devices
  - Verify loading states and progress indicators work correctly
  - Test retry functionality after errors
  - Verify combined recommendations make sense for different scenarios
  - Check that all text is readable and UI is intuitive
  - Fix any bugs discovered during testing
  - _Requirements: All requirements_

- [ ] 20. Create deployment documentation
  - Document backend deployment steps (install dependencies, configure environment, run server)
  - Document frontend build and deployment process
  - Create production configuration examples for both frontend and backend
  - Document CORS configuration for production domains
  - Add troubleshooting guide for common deployment issues
  - Document monitoring and health check setup
  - Add security best practices for production deployment
  - _Requirements: 4.1, 7.7, 9.1_
