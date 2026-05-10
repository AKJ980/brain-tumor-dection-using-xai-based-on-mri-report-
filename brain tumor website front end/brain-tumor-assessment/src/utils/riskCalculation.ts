import { SymptomData, RiskFactors, AssessmentResult } from '../types';
import { SYMPTOMS, RISK_FACTORS } from '../types/symptoms';

// Risk calculation algorithm
export const calculateRisk = (
  symptoms: SymptomData,
  riskFactors: RiskFactors
): AssessmentResult => {
  let baseRisk = 0;
  const contributingSymptoms: string[] = [];

  // Calculate symptom-based risk
  Object.entries(symptoms).forEach(([key, data]) => {
    if (data.present) {
      const symptomConfig = SYMPTOMS.find(s => s.key === key);
      if (symptomConfig) {
        // Calculate weighted risk contribution
        const severityMultiplier = data.severity / 10;
        const durationMultiplier = Math.min(data.duration / 30, 1); // Cap at 30 days
        const symptomRisk = symptomConfig.weight * severityMultiplier * durationMultiplier;
        
        baseRisk += symptomRisk;
        
        // Add to contributing symptoms if significant
        if (symptomRisk > 0.05) {
          contributingSymptoms.push(symptomConfig.label);
        }
      }
    }
  });

  // Apply risk factor multipliers
  let riskMultiplier = 1;
  Object.entries(riskFactors).forEach(([key, value]) => {
    if (value && key !== 'redFlag') {
      const riskFactorConfig = RISK_FACTORS.find(rf => rf.key === key);
      if (riskFactorConfig) {
        riskMultiplier *= riskFactorConfig.weight;
      }
    }
  });

  // Calculate final risk percentage
  const finalRisk = Math.min(Math.round(baseRisk * riskMultiplier * 100), 95);

  // Determine risk category
  let riskCategory: 'low' | 'moderate' | 'high';
  if (finalRisk < 30) {
    riskCategory = 'low';
  } else if (finalRisk < 60) {
    riskCategory = 'moderate';
  } else {
    riskCategory = 'high';
  }

  // Generate recommendations based on risk level
  const recommendations = generateRecommendations(riskCategory, riskFactors.redFlag);

  // Generate explanation
  const explanation = generateExplanation(contributingSymptoms, riskCategory);

  return {
    riskPercentage: finalRisk,
    riskCategory,
    contributingSymptoms: contributingSymptoms.slice(0, 5), // Top 5 contributing symptoms
    recommendations,
    explanation
  };
};

// Generate risk-appropriate recommendations
const generateRecommendations = (
  riskCategory: 'low' | 'moderate' | 'high',
  hasRedFlag: boolean
): string[] => {
  if (hasRedFlag) {
    return [
      'URGENT: Seek immediate medical attention',
      'Go to the nearest emergency room or call emergency services',
      'Do not delay - these symptoms may indicate a medical emergency'
    ];
  }

  switch (riskCategory) {
    case 'low':
      return [
        'Your risk appears low based on reported symptoms',
        'Monitor symptoms and consult a neurologist if they persist or worsen',
        'Maintain regular health check-ups with your primary care physician',
        'Consider lifestyle factors that may contribute to symptoms (stress, sleep, diet)'
      ];
    
    case 'moderate':
      return [
        'Moderate risk detected - medical evaluation recommended',
        'Schedule an appointment with a neurologist within 1-2 weeks',
        'Consider MRI scan and comprehensive neurological evaluation',
        'Keep a symptom diary to track changes',
        'Avoid delaying medical consultation'
      ];
    
    case 'high':
      return [
        'High risk detected - seek immediate medical consultation',
        'Contact a neurologist or go to emergency care within 24-48 hours',
        'MRI scan and urgent neurological evaluation strongly recommended',
        'Do not ignore these symptoms - early detection is crucial',
        'Consider having someone accompany you to medical appointments'
      ];
    
    default:
      return ['Consult with a healthcare professional for proper evaluation'];
  }
};

// Generate explanation text
const generateExplanation = (
  contributingSymptoms: string[],
  riskCategory: 'low' | 'moderate' | 'high'
): string => {
  if (contributingSymptoms.length === 0) {
    return 'Risk assessment based on reported symptoms and medical history.';
  }

  const symptomText = contributingSymptoms.length === 1 
    ? `The primary contributing symptom is: ${contributingSymptoms[0]}`
    : `The main contributing symptoms are: ${contributingSymptoms.slice(0, -1).join(', ')} and ${contributingSymptoms[contributingSymptoms.length - 1]}`;

  const riskText = riskCategory === 'high' 
    ? 'These symptoms, combined with their severity and duration, suggest a higher probability that warrants immediate medical attention.'
    : riskCategory === 'moderate'
    ? 'These symptoms indicate a moderate level of concern that should be evaluated by a medical professional.'
    : 'While these symptoms are present, their combination suggests a lower probability, but monitoring is still recommended.';

  return `${symptomText}. ${riskText}`;
};

// Utility function to get symptom importance scores for visualization
export const getSymptomImportance = (symptoms: SymptomData): Array<{name: string, importance: number}> => {
  const importance: Array<{name: string, importance: number}> = [];

  Object.entries(symptoms).forEach(([key, data]) => {
    if (data.present) {
      const symptomConfig = SYMPTOMS.find(s => s.key === key);
      if (symptomConfig) {
        const severityMultiplier = data.severity / 10;
        const durationMultiplier = Math.min(data.duration / 30, 1);
        const importanceScore = symptomConfig.weight * severityMultiplier * durationMultiplier;
        
        importance.push({
          name: symptomConfig.label,
          importance: Math.round(importanceScore * 100)
        });
      }
    }
  });

  // Sort by importance and return top 5
  return importance
    .sort((a, b) => b.importance - a.importance)
    .slice(0, 5);
};