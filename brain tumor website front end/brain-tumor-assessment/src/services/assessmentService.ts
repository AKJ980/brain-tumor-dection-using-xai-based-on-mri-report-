import { FormData, AssessmentResult, APIResponse } from '../types';
import { calculateRisk } from '../utils/riskCalculation';

// Simulate API delay for realistic user experience
const simulateApiDelay = (ms: number = 2000): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

// Main assessment service function
export const performRiskAssessment = async (formData: FormData): Promise<APIResponse> => {
  try {
    // Simulate API processing time
    await simulateApiDelay(2500);

    // Validate that we have all required data
    if (!formData.basicDetails || !formData.symptoms || !formData.riskFactors) {
      throw new Error('Incomplete form data provided');
    }

    // Calculate risk using our algorithm
    const assessmentResult = calculateRisk(formData.symptoms, formData.riskFactors);

    // Add additional context based on basic details
    const enhancedResult = enhanceAssessmentWithBasicDetails(assessmentResult, formData.basicDetails);

    return {
      success: true,
      data: enhancedResult
    };

  } catch (error) {
    // console.error('Risk assessment failed:', error);
    
    return {
      success: false,
      error: {
        code: 'ASSESSMENT_FAILED',
        message: 'Unable to complete risk assessment. Please try again.',
        details: error instanceof Error ? { message: error.message } : undefined
      }
    };
  }
};

// Enhance assessment with age and demographic factors
const enhanceAssessmentWithBasicDetails = (
  result: AssessmentResult, 
  basicDetails: FormData['basicDetails']
): AssessmentResult => {
  if (!basicDetails) return result;

  let adjustedRisk = result.riskPercentage;
  const additionalRecommendations = [...result.recommendations];
  let enhancedExplanation = result.explanation;

  // Age-based risk adjustments
  if (basicDetails.age) {
    if (basicDetails.age > 65) {
      adjustedRisk = Math.min(adjustedRisk * 1.1, 95); // Slight increase for older adults
      enhancedExplanation += ' Age over 65 may slightly increase risk factors.';
    } else if (basicDetails.age < 30) {
      adjustedRisk = Math.max(adjustedRisk * 0.9, 5); // Slight decrease for younger adults
      enhancedExplanation += ' Younger age may be associated with lower risk.';
    }
  }

  // Add age-specific recommendations
  if (basicDetails.age && basicDetails.age > 50) {
    additionalRecommendations.push('Consider regular neurological check-ups as part of routine healthcare after age 50');
  }

  // Determine final risk category based on adjusted risk
  let riskCategory: 'low' | 'moderate' | 'high';
  if (adjustedRisk < 30) {
    riskCategory = 'low';
  } else if (adjustedRisk < 60) {
    riskCategory = 'moderate';
  } else {
    riskCategory = 'high';
  }

  return {
    ...result,
    riskPercentage: Math.round(adjustedRisk),
    riskCategory,
    recommendations: additionalRecommendations,
    explanation: enhancedExplanation
  };
};

// Utility function to validate form data completeness
export const validateFormDataCompleteness = (formData: Partial<FormData>): string[] => {
  const errors: string[] = [];

  if (!formData.basicDetails) {
    errors.push('Basic details are required');
  } else {
    if (!formData.basicDetails.age) errors.push('Age is required');
    if (!formData.basicDetails.sex) errors.push('Sex is required');
    if (!formData.basicDetails.consent) errors.push('Consent is required');
  }

  if (!formData.symptoms) {
    errors.push('Symptom data is required');
  } else {
    const hasAnySymptom = Object.values(formData.symptoms).some(symptom => symptom?.present);
    if (!hasAnySymptom) {
      errors.push('At least one symptom must be selected');
    }
  }

  if (!formData.riskFactors) {
    errors.push('Risk factors data is required');
  }

  return errors;
};