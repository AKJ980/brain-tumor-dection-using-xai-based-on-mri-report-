import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { AppState, AssessmentStep, FormData, AssessmentResult, FormErrors } from '../types';
import { MRIPrediction } from '../types/mri';

// Initial state
const initialState: AppState = {
  currentStep: 'basic',
  formData: {},
  results: undefined,
  loading: false,
  errors: {},
  emergencyAlert: false,
  mriUpload: {
    file: null,
    prediction: null,
    isUploading: false,
    error: null,
  },
};

// Action types
type AppAction =
  | { type: 'SET_STEP'; payload: AssessmentStep }
  | { type: 'UPDATE_BASIC_DETAILS'; payload: Partial<FormData['basicDetails']> }
  | { type: 'UPDATE_SYMPTOMS'; payload: Partial<FormData['symptoms']> }
  | { type: 'UPDATE_RISK_FACTORS'; payload: Partial<FormData['riskFactors']> }
  | { type: 'SET_RESULTS'; payload: AssessmentResult }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERRORS'; payload: FormErrors }
  | { type: 'CLEAR_ERRORS' }
  | { type: 'SET_EMERGENCY_ALERT'; payload: boolean }
  | { type: 'RESET_FORM' }
  | { type: 'CLEAR_RESULTS' }
  | { type: 'SET_MRI_FILE'; payload: File | null }
  | { type: 'SET_MRI_PREDICTION'; payload: MRIPrediction }
  | { type: 'SET_MRI_UPLOADING'; payload: boolean }
  | { type: 'SET_MRI_ERROR'; payload: string | null }
  | { type: 'CLEAR_MRI_DATA' };

// Reducer function
const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_STEP':
      return { ...state, currentStep: action.payload };
    
    case 'UPDATE_BASIC_DETAILS':
      return {
        ...state,
        formData: {
          ...state.formData,
          basicDetails: { ...state.formData.basicDetails, ...action.payload } as FormData['basicDetails'],
        },
      };
    
    case 'UPDATE_SYMPTOMS':
      return {
        ...state,
        formData: {
          ...state.formData,
          symptoms: { ...state.formData.symptoms, ...action.payload } as FormData['symptoms'],
        },
      };
    
    case 'UPDATE_RISK_FACTORS':
      return {
        ...state,
        formData: {
          ...state.formData,
          riskFactors: { ...state.formData.riskFactors, ...action.payload } as FormData['riskFactors'],
        },
      };
    
    case 'SET_RESULTS':
      return { ...state, results: action.payload, loading: false };
    
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'SET_ERRORS':
      return { ...state, errors: action.payload };
    
    case 'CLEAR_ERRORS':
      return { ...state, errors: {} };
    
    case 'SET_EMERGENCY_ALERT':
      return { ...state, emergencyAlert: action.payload };
    
    case 'RESET_FORM':
      return { ...initialState };
    
    case 'CLEAR_RESULTS':
      return { ...state, results: undefined, loading: false };
    
    case 'SET_MRI_FILE':
      return {
        ...state,
        mriUpload: {
          ...state.mriUpload,
          file: action.payload,
          error: null
        }
      };
    
    case 'SET_MRI_PREDICTION':
      return {
        ...state,
        mriUpload: {
          ...state.mriUpload,
          prediction: action.payload,
          isUploading: false,
          error: null
        }
      };
    
    case 'SET_MRI_UPLOADING':
      return {
        ...state,
        mriUpload: {
          ...state.mriUpload,
          isUploading: action.payload
        }
      };
    
    case 'SET_MRI_ERROR':
      return {
        ...state,
        mriUpload: {
          ...state.mriUpload,
          error: action.payload,
          isUploading: false
        }
      };
    
    case 'CLEAR_MRI_DATA':
      return {
        ...state,
        mriUpload: {
          file: null,
          prediction: null,
          isUploading: false,
          error: null
        }
      };
    
    default:
      return state;
  }
};

// Context type
interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  // Helper functions
  setStep: (step: AssessmentStep) => void;
  updateBasicDetails: (data: Partial<FormData['basicDetails']>) => void;
  updateSymptoms: (data: Partial<FormData['symptoms']>) => void;
  updateRiskFactors: (data: Partial<FormData['riskFactors']>) => void;
  setResults: (results: AssessmentResult) => void;
  setLoading: (loading: boolean) => void;
  setErrors: (errors: FormErrors) => void;
  clearErrors: () => void;
  setEmergencyAlert: (show: boolean) => void;
  resetForm: () => void;
  clearResults: () => void;
  // MRI upload functions
  setMRIFile: (file: File | null) => void;
  setMRIPrediction: (prediction: MRIPrediction) => void;
  setMRIUploading: (uploading: boolean) => void;
  setMRIError: (error: string | null) => void;
  clearMRIData: () => void;
}

// Create context
const AppContext = createContext<AppContextType | undefined>(undefined);

// Provider component
interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Helper functions
  const setStep = (step: AssessmentStep) => {
    dispatch({ type: 'SET_STEP', payload: step });
  };

  const updateBasicDetails = (data: Partial<FormData['basicDetails']>) => {
    dispatch({ type: 'UPDATE_BASIC_DETAILS', payload: data });
  };

  const updateSymptoms = (data: Partial<FormData['symptoms']>) => {
    dispatch({ type: 'UPDATE_SYMPTOMS', payload: data });
  };

  const updateRiskFactors = (data: Partial<FormData['riskFactors']>) => {
    dispatch({ type: 'UPDATE_RISK_FACTORS', payload: data });
  };

  const setResults = (results: AssessmentResult) => {
    dispatch({ type: 'SET_RESULTS', payload: results });
  };

  const setLoading = (loading: boolean) => {
    dispatch({ type: 'SET_LOADING', payload: loading });
  };

  const setErrors = (errors: FormErrors) => {
    dispatch({ type: 'SET_ERRORS', payload: errors });
  };

  const clearErrors = () => {
    dispatch({ type: 'CLEAR_ERRORS' });
  };

  const setEmergencyAlert = (show: boolean) => {
    dispatch({ type: 'SET_EMERGENCY_ALERT', payload: show });
  };

  const resetForm = () => {
    dispatch({ type: 'RESET_FORM' });
  };

  const clearResults = () => {
    dispatch({ type: 'CLEAR_RESULTS' });
  };

  const setMRIFile = (file: File | null) => {
    dispatch({ type: 'SET_MRI_FILE', payload: file });
  };

  const setMRIPrediction = (prediction: MRIPrediction) => {
    dispatch({ type: 'SET_MRI_PREDICTION', payload: prediction });
  };

  const setMRIUploading = (uploading: boolean) => {
    dispatch({ type: 'SET_MRI_UPLOADING', payload: uploading });
  };

  const setMRIError = (error: string | null) => {
    dispatch({ type: 'SET_MRI_ERROR', payload: error });
  };

  const clearMRIData = () => {
    dispatch({ type: 'CLEAR_MRI_DATA' });
  };

  const contextValue: AppContextType = {
    state,
    dispatch,
    setStep,
    updateBasicDetails,
    updateSymptoms,
    updateRiskFactors,
    setResults,
    setLoading,
    setErrors,
    clearErrors,
    setEmergencyAlert,
    resetForm,
    clearResults,
    setMRIFile,
    setMRIPrediction,
    setMRIUploading,
    setMRIError,
    clearMRIData,
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

// Custom hook to use the context
export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};