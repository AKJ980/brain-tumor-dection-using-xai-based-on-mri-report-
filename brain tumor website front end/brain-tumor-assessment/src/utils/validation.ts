import { BasicDetails, SymptomData, RiskFactors, FormErrors } from '../types';

// Validation schemas and functions
export const validateBasicDetails = (data: Partial<BasicDetails>): Record<string, string> => {
  const errors: Record<string, string> = {};

  if (!data.age) {
    errors.age = 'Age is required';
  } else if (data.age < 18 || data.age > 120) {
    errors.age = 'Age must be between 18 and 120';
  }

  if (!data.sex) {
    errors.sex = 'Sex is required';
  }

  if (!data.symptomDuration || data.symptomDuration.trim() === '') {
    errors.symptomDuration = 'Symptom duration is required';
  }

  if (!data.consent) {
    errors.consent = 'You must consent to proceed with the assessment';
  }

  return errors;
};

export const validateSymptomData = (data: Partial<SymptomData>): Record<string, string> => {
  const errors: Record<string, string> = {};

  // Check if at least one symptom is selected
  const hasAnySymptom = Object.values(data).some(symptom => symptom?.present);
  
  if (!hasAnySymptom) {
    errors.general = 'Please select at least one symptom to continue';
  }

  // Validate each selected symptom has severity and duration
  Object.entries(data).forEach(([key, symptom]) => {
    if (symptom?.present) {
      if (symptom.severity < 0 || symptom.severity > 10) {
        errors[`${key}_severity`] = 'Severity must be between 0 and 10';
      }
      if (!symptom.duration || symptom.duration < 1) {
        errors[`${key}_duration`] = 'Duration must be at least 1 day';
      }
    }
  });

  return errors;
};

export const validateRiskFactors = (data: Partial<RiskFactors>): Record<string, string> => {
  const errors: Record<string, string> = {};

  // Risk factors are all optional boolean values, so minimal validation needed
  // Main validation is for the red flag question handling

  return errors;
};

export const validateFormData = (
  basicDetails?: Partial<BasicDetails>,
  symptoms?: Partial<SymptomData>,
  riskFactors?: Partial<RiskFactors>
): FormErrors => {
  const errors: FormErrors = {};

  if (basicDetails) {
    const basicErrors = validateBasicDetails(basicDetails);
    if (Object.keys(basicErrors).length > 0) {
      errors.basicDetails = basicErrors;
    }
  }

  if (symptoms) {
    const symptomErrors = validateSymptomData(symptoms);
    if (Object.keys(symptomErrors).length > 0) {
      errors.symptoms = symptomErrors;
    }
  }

  if (riskFactors) {
    const riskErrors = validateRiskFactors(riskFactors);
    if (Object.keys(riskErrors).length > 0) {
      errors.riskFactors = riskErrors;
    }
  }

  return errors;
};

// Utility function to check if form data is valid
export const isFormValid = (errors: FormErrors): boolean => {
  return (
    !errors.basicDetails &&
    !errors.symptoms &&
    !errors.riskFactors &&
    (!errors.general || errors.general.length === 0)
  );
};

// Utility function to get first error message
export const getFirstError = (errors: FormErrors): string | null => {
  if (errors.general && errors.general.length > 0) {
    return errors.general[0];
  }
  
  if (errors.basicDetails) {
    const firstKey = Object.keys(errors.basicDetails)[0];
    return errors.basicDetails[firstKey];
  }
  
  if (errors.symptoms) {
    const firstKey = Object.keys(errors.symptoms)[0];
    return errors.symptoms[firstKey];
  }
  
  if (errors.riskFactors) {
    const firstKey = Object.keys(errors.riskFactors)[0];
    return errors.riskFactors[firstKey];
  }
  
  return null;
};