# Requirements Document

## Introduction

This feature integrates the existing symptom-based brain tumor risk assessment system with an ML-powered MRI image analysis backend. The integration creates a unified diagnostic workflow where patients first complete a symptom assessment, and if their risk score exceeds 50%, they are offered the option to upload MRI images for AI-powered analysis. This two-stage approach combines symptom-based screening with advanced image analysis to provide comprehensive risk assessment.

The system consists of a React frontend (symptom assessment) and a Flask backend (MRI image classification using a trained TensorFlow model). The integration will enable seamless data flow between both systems while maintaining a user-friendly experience.

## Requirements

### Requirement 1: Conditional MRI Upload Interface

**User Story:** As a patient who has completed the symptom assessment, I want to see an option to upload my MRI scan if my risk is high, so that I can get a more accurate diagnosis through image analysis.

#### Acceptance Criteria

1. WHEN the symptom assessment completes AND the risk percentage is greater than 50% THEN the system SHALL display an MRI image upload interface on the results page
2. WHEN the risk percentage is 50% or less THEN the system SHALL NOT display the MRI upload option
3. WHEN the MRI upload interface is displayed THEN it SHALL include clear instructions about acceptable image formats (JPEG, PNG, DICOM)
4. WHEN the MRI upload interface is displayed THEN it SHALL include a file selection button and drag-and-drop zone
5. WHEN the user hovers over the upload zone THEN the system SHALL provide visual feedback indicating the drop zone is active
6. WHEN the MRI upload interface is displayed THEN it SHALL show a message explaining why the upload is recommended based on the high risk score

### Requirement 2: Image Upload Validation and Preprocessing

**User Story:** As a patient uploading an MRI image, I want the system to validate my image before processing, so that I know if my file is acceptable and avoid wasting time on invalid uploads.

#### Acceptance Criteria

1. WHEN the user selects or drops a file THEN the system SHALL validate the file type is one of: JPEG, JPG, PNG, or DICOM
2. WHEN the file type is invalid THEN the system SHALL display an error message indicating acceptable formats
3. WHEN the file size exceeds 10MB THEN the system SHALL display an error message indicating the maximum file size
4. WHEN a valid image is selected THEN the system SHALL display a preview of the uploaded image
5. WHEN the image preview is displayed THEN the system SHALL show the filename and file size
6. WHEN the user uploads a valid image THEN the system SHALL display a loading indicator during processing
7. WHEN the image is being processed THEN the system SHALL disable the upload button to prevent duplicate submissions

### Requirement 3: Backend API Integration

**User Story:** As a developer, I want the frontend to communicate with the Flask backend API, so that uploaded MRI images can be analyzed by the trained ML model.

#### Acceptance Criteria

1. WHEN the user submits a valid MRI image THEN the frontend SHALL send a POST request to the backend `/predict` endpoint
2. WHEN sending the image to the backend THEN the system SHALL use multipart/form-data encoding
3. WHEN the backend is processing the image THEN the frontend SHALL display a loading state with progress indication
4. WHEN the backend returns a successful prediction THEN the frontend SHALL parse the response containing tumor type and confidence score
5. WHEN the backend returns an error THEN the frontend SHALL display a user-friendly error message
6. WHEN the API request times out after 30 seconds THEN the system SHALL display a timeout error message
7. WHEN the backend is unreachable THEN the system SHALL display a connection error message with retry option

### Requirement 4: Flask Backend API Endpoint

**User Story:** As a backend system, I want to expose a REST API endpoint for MRI image prediction, so that the frontend can submit images and receive tumor classification results.

#### Acceptance Criteria

1. WHEN the Flask application starts THEN it SHALL enable CORS to allow requests from the frontend origin
2. WHEN a POST request is received at `/predict` THEN the system SHALL accept multipart/form-data with an image file
3. WHEN an image is received THEN the system SHALL validate the file exists and is a valid image format
4. WHEN the image is valid THEN the system SHALL preprocess it to 128x128 pixels and normalize pixel values
5. WHEN preprocessing is complete THEN the system SHALL pass the image through the trained TensorFlow model
6. WHEN the model returns predictions THEN the system SHALL return a JSON response with tumor type, confidence score, and all class probabilities
7. WHEN an error occurs during processing THEN the system SHALL return an appropriate HTTP error code with error details
8. WHEN the request is missing the image file THEN the system SHALL return a 400 Bad Request error

### Requirement 5: Unified Results Display

**User Story:** As a patient, I want to see both my symptom-based risk assessment and MRI analysis results together, so that I have a complete understanding of my condition.

#### Acceptance Criteria

1. WHEN the MRI analysis completes successfully THEN the system SHALL display both symptom risk percentage and MRI prediction results on the same page
2. WHEN displaying MRI results THEN the system SHALL show the predicted tumor type (glioma, meningioma, pituitary, or no_tumor)
3. WHEN displaying MRI results THEN the system SHALL show the confidence percentage for the prediction
4. WHEN the MRI prediction is "no_tumor" with high confidence AND symptom risk is high THEN the system SHALL display a message explaining the discrepancy
5. WHEN the MRI prediction indicates a tumor type THEN the system SHALL display the result prominently with appropriate visual indicators
6. WHEN both assessments are complete THEN the system SHALL provide updated recommendations combining both results
7. WHEN displaying results THEN the system SHALL maintain the original symptom assessment data visible for reference

### Requirement 6: Error Handling and User Feedback

**User Story:** As a patient, I want clear feedback when something goes wrong with my MRI upload or analysis, so that I understand what happened and what to do next.

#### Acceptance Criteria

1. WHEN a network error occurs THEN the system SHALL display a message indicating connection issues and suggest checking internet connectivity
2. WHEN the backend returns a 500 error THEN the system SHALL display a message indicating a server error and suggest trying again later
3. WHEN the image upload fails THEN the system SHALL provide a "Retry Upload" button
4. WHEN the user clicks retry THEN the system SHALL allow them to upload the same or different image
5. WHEN an error occurs THEN the system SHALL log error details to the console for debugging purposes
6. WHEN the backend is processing THEN the system SHALL show estimated processing time or progress indicator
7. WHEN the upload succeeds but prediction fails THEN the system SHALL still display the symptom-based assessment results

### Requirement 7: Backend Model Integration

**User Story:** As a backend developer, I want to refactor the existing Streamlit app into a Flask API, so that it can serve predictions to the frontend application.

#### Acceptance Criteria

1. WHEN the Flask application initializes THEN it SHALL load the trained model from the specified path once at startup
2. WHEN the model fails to load THEN the application SHALL log the error and return 503 Service Unavailable for prediction requests
3. WHEN processing an image THEN the system SHALL use the same preprocessing pipeline as the original Streamlit app (resize to 128x128, normalize)
4. WHEN making predictions THEN the system SHALL use the loaded TensorFlow model with the same labels: ['glioma', 'meningioma', 'pituitary', 'no_tumor']
5. WHEN predictions are generated THEN the system SHALL return the predicted class and confidence score
6. WHEN the model is loaded successfully THEN the system SHALL log a success message
7. WHEN the application starts THEN it SHALL run on a configurable port (default 5000)

### Requirement 8: Frontend State Management

**User Story:** As a developer, I want to manage MRI upload state within the existing React context, so that the application state remains consistent and predictable.

#### Acceptance Criteria

1. WHEN the user uploads an MRI image THEN the system SHALL store the image file in the application state
2. WHEN the MRI prediction is received THEN the system SHALL store the prediction results in the application state
3. WHEN the user navigates away from results THEN the system SHALL preserve MRI results if they return
4. WHEN the user starts a new assessment THEN the system SHALL clear previous MRI upload data
5. WHEN MRI upload is in progress THEN the system SHALL set a loading flag in the state
6. WHEN an error occurs THEN the system SHALL store the error message in the state
7. WHEN the component unmounts THEN the system SHALL clean up any pending API requests

### Requirement 9: Security and Privacy

**User Story:** As a patient, I want my medical images and data to be handled securely, so that my privacy is protected.

#### Acceptance Criteria

1. WHEN images are uploaded THEN the system SHALL transmit them over HTTPS in production
2. WHEN the backend receives an image THEN it SHALL NOT store the image permanently on disk
3. WHEN processing is complete THEN the system SHALL remove temporary image files from memory
4. WHEN displaying results THEN the system SHALL NOT expose internal model paths or system details
5. WHEN an error occurs THEN error messages SHALL NOT contain sensitive system information
6. WHEN the user closes the browser THEN uploaded images SHALL NOT persist in browser storage
7. WHEN making API requests THEN the system SHALL include appropriate headers for security (Content-Type, Accept)

### Requirement 10: Responsive Design and Accessibility

**User Story:** As a patient using various devices, I want the MRI upload interface to work well on mobile, tablet, and desktop, so that I can use the system regardless of my device.

#### Acceptance Criteria

1. WHEN viewing on mobile devices THEN the upload interface SHALL be fully functional and touch-friendly
2. WHEN viewing on tablets THEN the results display SHALL show both assessments in a readable layout
3. WHEN viewing on desktop THEN the interface SHALL utilize available screen space efficiently
4. WHEN using keyboard navigation THEN all upload controls SHALL be accessible via keyboard
5. WHEN using screen readers THEN all upload interface elements SHALL have appropriate ARIA labels
6. WHEN the image preview is displayed THEN it SHALL scale appropriately for the device screen size
7. WHEN buttons are displayed THEN they SHALL have sufficient touch target size (minimum 44x44px)
