import { SymptomData, AssessmentResult } from '../types';
import { SYMPTOMS } from '../types/symptoms';

// Interface for symptom importance visualization
export interface SymptomImportance {
  name: string;
  shortName: string;
  importance: number; // 0-100 scale
  category: string;
  impact: 'high' | 'moderate' | 'low';
}

// Interface for LIME/SHAP-style explanation
export interface ExplanationData {
  topContributors: SymptomImportance[];
  riskFactorContribution: number;
  baselineRisk: number;
  confidenceScore: number;
  explanation: string;
  visualizationData: {
    labels: string[];
    values: number[];
    colors: string[];
  };
}

// Generate LIME/SHAP-style explanations
export const generateExplanation = (
  symptoms: SymptomData,
  result: AssessmentResult
): ExplanationData => {
  // Calculate individual symptom contributions
  const symptomContributions = calculateSymptomContributions(symptoms);
  
  // Get top contributing symptoms
  const topContributors = symptomContributions
    .sort((a, b) => b.importance - a.importance)
    .slice(0, 5);

  // Calculate risk factor contribution (estimated)
  const riskFactorContribution = Math.max(0, result.riskPercentage - 
    symptomContributions.reduce((sum, s) => sum + s.importance, 0));

  // Calculate baseline risk (what risk would be with no symptoms)
  const baselineRisk = 5; // Base population risk

  // Generate confidence score based on number and severity of symptoms
  const confidenceScore = calculateConfidenceScore(symptoms, result.riskPercentage);

  // Generate detailed explanation
  const explanation = generateDetailedExplanation(topContributors, result);

  // Prepare visualization data
  const visualizationData = prepareVisualizationData(topContributors);

  return {
    topContributors,
    riskFactorContribution,
    baselineRisk,
    confidenceScore,
    explanation,
    visualizationData
  };
};

// Calculate individual symptom contributions
const calculateSymptomContributions = (symptoms: SymptomData): SymptomImportance[] => {
  const contributions: SymptomImportance[] = [];

  Object.entries(symptoms).forEach(([key, data]) => {
    if (data.present) {
      const symptomConfig = SYMPTOMS.find(s => s.key === key);
      if (symptomConfig) {
        // Calculate contribution based on severity, duration, and base weight
        const severityMultiplier = data.severity / 10;
        const durationMultiplier = Math.min(data.duration / 30, 1);
        const baseContribution = symptomConfig.weight * 100;
        
        const importance = Math.round(
          baseContribution * severityMultiplier * durationMultiplier
        );

        // Determine impact level
        let impact: 'high' | 'moderate' | 'low';
        if (importance > 15) impact = 'high';
        else if (importance > 8) impact = 'moderate';
        else impact = 'low';

        contributions.push({
          name: symptomConfig.label,
          shortName: symptomConfig.label.split('(')[0].trim(), // Remove parenthetical info
          importance,
          category: symptomConfig.category,
          impact
        });
      }
    }
  });

  return contributions;
};

// Calculate confidence score for the assessment
const calculateConfidenceScore = (symptoms: SymptomData, riskPercentage: number): number => {
  const selectedSymptoms = Object.values(symptoms).filter(s => s.present);
  const avgSeverity = selectedSymptoms.reduce((sum, s) => sum + s.severity, 0) / selectedSymptoms.length;
  const avgDuration = selectedSymptoms.reduce((sum, s) => sum + s.duration, 0) / selectedSymptoms.length;

  // Base confidence on number of symptoms, their severity, and consistency
  let confidence = 60; // Base confidence

  // More symptoms generally increase confidence
  confidence += Math.min(selectedSymptoms.length * 5, 20);

  // Higher average severity increases confidence
  confidence += (avgSeverity / 10) * 15;

  // Longer duration increases confidence
  confidence += Math.min((avgDuration / 30) * 10, 10);

  // Very high or very low risk percentages might be less confident
  if (riskPercentage > 80 || riskPercentage < 10) {
    confidence -= 5;
  }

  return Math.min(Math.max(Math.round(confidence), 50), 95);
};

// Generate detailed explanation text
const generateDetailedExplanation = (
  topContributors: SymptomImportance[],
  result: AssessmentResult
): string => {
  if (topContributors.length === 0) {
    return 'Risk assessment based on reported medical history and demographic factors.';
  }

  const highImpactSymptoms = topContributors.filter(s => s.impact === 'high');
  const moderateImpactSymptoms = topContributors.filter(s => s.impact === 'moderate');

  let explanation = 'This assessment is based on the following key factors:\n\n';

  if (highImpactSymptoms.length > 0) {
    explanation += `**High Impact Symptoms:** ${highImpactSymptoms.map(s => s.shortName).join(', ')}. `;
    explanation += 'These symptoms are considered significant indicators and contribute most to the elevated risk score.\n\n';
  }

  if (moderateImpactSymptoms.length > 0) {
    explanation += `**Moderate Impact Symptoms:** ${moderateImpactSymptoms.map(s => s.shortName).join(', ')}. `;
    explanation += 'These symptoms provide additional context for the assessment.\n\n';
  }

  // Add risk category context
  switch (result.riskCategory) {
    case 'high':
      explanation += 'The combination and severity of reported symptoms suggest a higher probability that warrants immediate medical evaluation.';
      break;
    case 'moderate':
      explanation += 'The reported symptoms indicate a moderate level of concern that should be evaluated by a healthcare professional.';
      break;
    case 'low':
      explanation += 'While symptoms are present, their combination suggests a lower probability, though monitoring remains important.';
      break;
  }

  return explanation;
};

// Prepare data for visualization components
const prepareVisualizationData = (topContributors: SymptomImportance[]) => {
  const colors = {
    high: '#dc2626',    // Red
    moderate: '#ea580c', // Orange
    low: '#16a34a'      // Green
  };

  return {
    labels: topContributors.map(s => s.shortName),
    values: topContributors.map(s => s.importance),
    colors: topContributors.map(s => colors[s.impact])
  };
};

// Generate feature importance summary for medical professionals
export const generateFeatureImportanceSummary = (
  symptoms: SymptomData,
  result: AssessmentResult
): string => {
  const contributions = calculateSymptomContributions(symptoms);
  const total = contributions.reduce((sum, c) => sum + c.importance, 0);

  if (total === 0) return 'No significant symptom contributions identified.';

  const summary = contributions
    .sort((a, b) => b.importance - a.importance)
    .slice(0, 3)
    .map(c => `${c.shortName}: ${Math.round((c.importance / total) * 100)}%`)
    .join(', ');

  return `Primary contributors: ${summary}`;
};

// Utility function for generating uncertainty bounds
export const calculateUncertaintyBounds = (riskPercentage: number, confidenceScore: number): {
  lower: number;
  upper: number;
} => {
  const uncertainty = (100 - confidenceScore) / 100;
  const margin = riskPercentage * uncertainty * 0.3; // 30% of risk as max margin

  return {
    lower: Math.max(0, Math.round(riskPercentage - margin)),
    upper: Math.min(100, Math.round(riskPercentage + margin))
  };
};