# Requirements Document

## Introduction

The Brain Tumor Risk Assessment web app is a responsive medical screening tool that allows patients to input their symptoms and receive an AI-based probability assessment of having a brain tumor. The application serves as a preliminary screening tool before MRI analysis, emphasizing that it is not a diagnostic tool but rather a risk assessment system. The app will collect patient details and symptoms, process them through an AI model (initially a placeholder), and provide explainable results with clear medical disclaimers.

## Requirements

### Requirement 1

**User Story:** As a patient experiencing neurological symptoms, I want to input my personal details and symptoms into a web form, so that I can receive a preliminary risk assessment for brain tumors.

#### Acceptance Criteria

1. WHEN a user accesses the application THEN the system SHALL display a professional medical UI with white and blue color scheme
2. WHEN a user views the form THEN the system SHALL present basic details fields including optional name, required age (number input), sex dropdown (Male/Female/Other), and symptom duration text input
3. WHEN a user attempts to submit without required fields THEN the system SHALL prevent submission and display validation messages
4. WHEN a user completes basic details THEN the system SHALL allow progression to symptom assessment

### Requirement 2

**User Story:** As a patient, I want to report my symptoms with severity and duration details, so that the AI system can accurately assess my risk level.

#### Acceptance Criteria

1. WHEN a user views the symptom section THEN the system SHALL display 12 core symptoms with checkbox, severity slider (0-10), and duration fields
2. WHEN a user selects a symptom checkbox THEN the system SHALL enable the severity slider and duration input for that symptom
3. WHEN a user moves the severity slider THEN the system SHALL display the current value in real-time
4. WHEN a user completes symptom inputs THEN the system SHALL validate that selected symptoms have corresponding severity and duration values

### Requirement 3

**User Story:** As a patient, I want to indicate my medical risk factors, so that the assessment can consider my medical history in the risk calculation.

#### Acceptance Criteria

1. WHEN a user views the risk factors section THEN the system SHALL display checkboxes for prior cancer, family history, immunosuppression, head trauma, and prior brain surgery/radiation
2. WHEN a user selects risk factor checkboxes THEN the system SHALL store these selections for risk calculation
3. WHEN a user answers the red flag question positively THEN the system SHALL immediately display a red alert warning about medical emergency

### Requirement 4

**User Story:** As a patient, I want to receive an AI-generated risk assessment with explanations, so that I can understand my preliminary tumor risk and which symptoms are most concerning.

#### Acceptance Criteria

1. WHEN a user submits valid form data THEN the system SHALL process the data through an AI model and return a percentage risk score
2. WHEN the AI processing completes THEN the system SHALL display the risk percentage with appropriate risk category (Low <30%, Moderate 30-60%, High >60%)
3. WHEN results are displayed THEN the system SHALL show explainable AI output indicating which symptoms contributed most to the risk score
4. WHEN results are shown THEN the system SHALL provide risk-appropriate medical recommendations

### Requirement 5

**User Story:** As a patient, I want clear disclaimers and medical guidance, so that I understand this tool's limitations and know when to seek professional medical care.

#### Acceptance Criteria

1. WHEN a user views the application THEN the system SHALL display prominent disclaimers that this is not a diagnostic tool
2. WHEN a user attempts to submit THEN the system SHALL require consent checkbox acknowledgment before processing
3. WHEN results are displayed THEN the system SHALL show appropriate medical recommendations based on risk level
4. WHEN a user views results THEN the system SHALL provide a disclaimer emphasizing the need for professional medical consultation

### Requirement 6

**User Story:** As a patient using various devices, I want a responsive and accessible interface, so that I can use the assessment tool on mobile phones, tablets, and desktop computers.

#### Acceptance Criteria

1. WHEN a user accesses the app on mobile devices THEN the system SHALL display a touch-friendly interface with appropriately sized controls
2. WHEN a user views the app on different screen sizes THEN the system SHALL adapt the layout responsively
3. WHEN a user interacts with sliders on mobile THEN the system SHALL provide touch-friendly slider controls
4. WHEN a user navigates the form THEN the system SHALL show progress indicators for form completion steps

### Requirement 7

**User Story:** As a patient, I want to download a summary report of my assessment, so that I can share the results with my healthcare provider.

#### Acceptance Criteria

1. WHEN a user completes an assessment THEN the system SHALL provide a "Download Report (PDF)" button
2. WHEN a user clicks the download button THEN the system SHALL generate a PDF containing user inputs, AI probability, and explanation summary
3. WHEN the PDF is generated THEN the system SHALL include all relevant disclaimers and medical recommendations
4. WHEN the report is created THEN the system SHALL format it professionally for medical consultation purposes

### Requirement 8

**User Story:** As a patient, I want immediate emergency guidance for severe symptoms, so that I can seek appropriate urgent medical care when necessary.

#### Acceptance Criteria

1. WHEN a user indicates sudden severe headache, loss of consciousness, paralysis, or new seizure THEN the system SHALL immediately display emergency medical alert
2. WHEN emergency symptoms are detected THEN the system SHALL recommend immediate medical attention before completing the assessment
3. WHEN red flag symptoms are present THEN the system SHALL prioritize emergency guidance over risk assessment results
4. WHEN emergency alerts are shown THEN the system SHALL use prominent visual indicators (red coloring, urgent messaging)