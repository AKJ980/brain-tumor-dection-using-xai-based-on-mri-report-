// Basic patient details interface
export interface BasicDetails {
  name?: string;
  age: number;
  sex: 'male' | 'female' | 'other';
  symptomDuration: string;
  consent: boolean;
}

// Individual symptom data structure
export interface SymptomEntry {
  present: boolean;
  severity: number; // 0-10 scale
  duration: number; // days
}

// Complete symptom data collection
export interface SymptomData {
  headache: SymptomEntry;
  seizures: SymptomEntry;
  weakness: SymptomEntry;
  speechDifficulty: SymptomEntry;
  visionProblems: SymptomEntry;
  hearingIssues: SymptomEntry;
  balanceProblems: SymptomEntry;
  memoryLoss: SymptomEntry;
  personalityChange: SymptomEntry;
  nausea: SymptomEntry;
  dizziness: SymptomEntry;
  hormonalChanges: SymptomEntry;
}

// Risk factors interface
export interface RiskFactors {
  priorCancer: boolean;
  familyHistory: boolean;
  immunosuppressed: boolean;
  headTrauma: boolean;
  priorBrainSurgery: boolean;
  redFlag: boolean;
}

// Assessment result interface
export interface AssessmentResult {
  riskPercentage: number;
  riskCategory: 'low' | 'moderate' | 'high';
  contributingSymptoms: string[];
  recommendations: string[];
  explanation: string;
}

// Complete form data for API submission
export interface FormData {
  basicDetails: BasicDetails;
  symptoms: SymptomData;
  riskFactors: RiskFactors;
}

// API request/response types
export interface APIRequest extends FormData {}

export interface APIResponse {
  success: boolean;
  data?: AssessmentResult;
  error?: {
    code: string;
    message: string;
    details?: Record<string, string>;
  };
}

// Form validation error types
export interface ValidationError {
  field: string;
  message: string;
}

export interface FormErrors {
  basicDetails?: Record<string, string>;
  symptoms?: Record<string, string>;
  riskFactors?: Record<string, string>;
  general?: string[];
}

// Application state types
export type AssessmentStep = 'basic' | 'symptoms' | 'riskFactors' | 'results';

export interface AppState {
  currentStep: AssessmentStep;
  formData: Partial<FormData>;
  results?: AssessmentResult;
  loading: boolean;
  errors: FormErrors;
  emergencyAlert: boolean;
  mriUpload: {
    file: File | null;
    prediction: any | null; // Will be MRIPrediction from mri.ts
    isUploading: boolean;
    error: string | null;
  };
}

// Utility types for form handling
export type FormField<T> = {
  value: T;
  error?: string;
  touched: boolean;
};

export type FormState<T> = {
  [K in keyof T]: FormField<T[K]>;
};