# Design Document

## Overview

The Brain Tumor Risk Assessment web app is a single-page application (SPA) built with modern web technologies to provide a responsive, accessible medical screening interface. The application follows a progressive disclosure pattern, guiding users through data collection, risk assessment, and results presentation while maintaining strict medical disclaimers and emergency protocols.

## Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type safety and component reusability
- **Styling**: Tailwind CSS for responsive design and medical-appropriate color schemes
- **State Management**: React Context API for form state and assessment results
- **Routing**: Single-page application with step-based navigation
- **PDF Generation**: jsPDF library for downloadable reports

### Backend Architecture (Initial Phase)
- **API Layer**: RESTful API endpoints for data processing
- **Risk Assessment Engine**: Rule-based algorithm (placeholder for future ML integration)
- **Data Validation**: Server-side validation for all user inputs
- **Response Format**: JSON responses with standardized error handling

### Data Flow
```mermaid
graph TD
    A[User Input] --> B[Client Validation]
    B --> C[Form State Management]
    C --> D[API Request]
    D --> E[Server Validation]
    E --> F[Risk Assessment Engine]
    F --> G[Explainable AI Processing]
    G --> H[Response Generation]
    H --> I[Results Display]
    I --> J[PDF Report Generation]
```

## Components and Interfaces

### Core Components

#### 1. App Container
- **Purpose**: Main application wrapper with global state management
- **Props**: None (root component)
- **State**: Current step, form data, assessment results, loading states

#### 2. ProgressIndicator
- **Purpose**: Visual progress tracking through assessment steps
- **Props**: `currentStep: number`, `totalSteps: number`
- **Features**: Step labels, completion indicators, responsive design

#### 3. BasicDetailsForm
- **Purpose**: Collect patient demographic and basic information
- **Props**: `onSubmit: (data: BasicDetails) => void`, `initialData?: BasicDetails`
- **Validation**: Age required (18-120), consent checkbox mandatory

#### 4. SymptomAssessment
- **Purpose**: Comprehensive symptom collection with severity and duration
- **Props**: `onSubmit: (data: SymptomData) => void`, `initialData?: SymptomData`
- **Features**: 
  - Dynamic severity sliders (0-10 scale)
  - Duration inputs with validation
  - Tooltip explanations for each symptom
  - Real-time validation feedback

#### 5. RiskFactorsForm
- **Purpose**: Medical history and risk factor collection
- **Props**: `onSubmit: (data: RiskFactors) => void`, `initialData?: RiskFactors`
- **Features**: Emergency symptom detection with immediate alerts

#### 6. EmergencyAlert
- **Purpose**: Critical symptom warning display
- **Props**: `visible: boolean`, `onAcknowledge: () => void`
- **Styling**: Red background, prominent typography, urgent call-to-action

#### 7. ResultsDisplay
- **Purpose**: Risk assessment results with explanations
- **Props**: `assessment: AssessmentResult`, `onDownloadReport: () => void`
- **Features**:
  - Risk percentage with color-coded categories
  - Symptom contribution visualization
  - Medical recommendations
  - Disclaimer prominence

#### 8. ReportGenerator
- **Purpose**: PDF report creation and download
- **Props**: `formData: FormData`, `results: AssessmentResult`
- **Content**: User inputs, risk assessment, explanations, disclaimers

### Interface Definitions

```typescript
interface BasicDetails {
  name?: string;
  age: number;
  sex: 'male' | 'female' | 'other';
  symptomDuration: string;
  consent: boolean;
}

interface SymptomData {
  [symptomKey: string]: {
    present: boolean;
    severity: number;
    duration: number;
  };
}

interface RiskFactors {
  priorCancer: boolean;
  familyHistory: boolean;
  immunosuppressed: boolean;
  headTrauma: boolean;
  priorBrainSurgery: boolean;
  redFlag: boolean;
}

interface AssessmentResult {
  riskPercentage: number;
  riskCategory: 'low' | 'moderate' | 'high';
  contributingSymptoms: string[];
  recommendations: string[];
  explanation: string;
}

interface APIRequest {
  basicDetails: BasicDetails;
  symptoms: SymptomData;
  riskFactors: RiskFactors;
}
```

## Data Models

### Symptom Configuration
```typescript
const SYMPTOMS = [
  {
    key: 'headache',
    label: 'Persistent or severe headache (especially in morning)',
    tooltip: 'Headaches that are worse in the morning or different from usual headaches',
    weight: 0.15
  },
  {
    key: 'seizures',
    label: 'Seizures or convulsions',
    tooltip: 'New onset seizures or changes in existing seizure patterns',
    weight: 0.20
  },
  // ... additional symptoms with weights for risk calculation
];
```

### Risk Assessment Algorithm (Initial Implementation)
```typescript
function calculateRisk(symptoms: SymptomData, riskFactors: RiskFactors): number {
  let baseRisk = 0;
  
  // Symptom-based risk calculation
  Object.entries(symptoms).forEach(([key, data]) => {
    if (data.present) {
      const symptom = SYMPTOMS.find(s => s.key === key);
      const severityMultiplier = data.severity / 10;
      const durationMultiplier = Math.min(data.duration / 30, 1);
      baseRisk += (symptom?.weight || 0.1) * severityMultiplier * durationMultiplier;
    }
  });
  
  // Risk factor adjustments
  if (riskFactors.priorCancer) baseRisk *= 1.3;
  if (riskFactors.familyHistory) baseRisk *= 1.2;
  if (riskFactors.immunosuppressed) baseRisk *= 1.15;
  
  return Math.min(Math.round(baseRisk * 100), 95);
}
```

## Error Handling

### Client-Side Error Handling
- **Form Validation**: Real-time validation with user-friendly error messages
- **API Errors**: Graceful degradation with retry mechanisms
- **Network Issues**: Offline detection with appropriate user feedback
- **Browser Compatibility**: Polyfills for older browsers

### Server-Side Error Handling
- **Input Validation**: Comprehensive validation with detailed error responses
- **Rate Limiting**: Protection against abuse with appropriate error codes
- **Service Availability**: Health checks and graceful failure responses
- **Data Sanitization**: Input cleaning to prevent security issues

### Error Response Format
```typescript
interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, string>;
  };
}
```

## Testing Strategy

### Unit Testing
- **Component Testing**: React Testing Library for component behavior
- **Utility Functions**: Jest for risk calculation algorithms
- **Form Validation**: Comprehensive validation logic testing
- **API Integration**: Mock API responses for consistent testing

### Integration Testing
- **User Flows**: End-to-end testing with Cypress
- **Form Submission**: Complete assessment workflow testing
- **Emergency Scenarios**: Red flag symptom handling
- **PDF Generation**: Report creation and download functionality

### Accessibility Testing
- **Screen Reader Compatibility**: ARIA labels and semantic HTML
- **Keyboard Navigation**: Tab order and keyboard-only interaction
- **Color Contrast**: WCAG 2.1 AA compliance
- **Mobile Accessibility**: Touch target sizes and gesture support

### Performance Testing
- **Load Times**: Bundle size optimization and lazy loading
- **Mobile Performance**: Touch responsiveness and rendering speed
- **API Response Times**: Backend performance monitoring
- **Memory Usage**: Client-side memory leak detection

### Test Coverage Requirements
- **Unit Tests**: Minimum 80% code coverage
- **Integration Tests**: All critical user paths covered
- **Accessibility Tests**: Automated and manual accessibility audits
- **Cross-Browser Testing**: Chrome, Firefox, Safari, Edge compatibility

### Testing Environment Setup
```typescript
// Jest configuration for unit tests
module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
  moduleNameMapping: {
    '\\.(css|less|scss)$': 'identity-obj-proxy'
  },
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/index.tsx'
  ]
};

// Cypress configuration for e2e tests
module.exports = {
  e2e: {
    baseUrl: 'http://localhost:3000',
    supportFile: 'cypress/support/e2e.ts',
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}'
  }
};
```