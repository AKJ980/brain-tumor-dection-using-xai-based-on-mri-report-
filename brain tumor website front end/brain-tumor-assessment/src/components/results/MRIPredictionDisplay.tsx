import React from 'react';
import { MRIPrediction, TUMOR_TYPE_LABELS, TUMOR_TYPE_DESCRIPTIONS } from '../../types/mri';

interface MRIPredictionDisplayProps {
  prediction: MRIPrediction;
  symptomRisk: number;
}

export const MRIPredictionDisplay: React.FC<MRIPredictionDisplayProps> = ({
  prediction,
  symptomRisk
}) => {
  const { predictedClass, confidence, probabilities, processingTime } = prediction;
  const confidencePercentage = Math.round(confidence * 100);
  const isNoTumor = predictedClass === 'no_tumor';

  // Determine color scheme based on prediction
  const getColorClasses = () => {
    if (isNoTumor) {
      return {
        bg: 'bg-green-50',
        border: 'border-green-500',
        text: 'text-green-800',
        icon: 'text-green-600'
      };
    }
    return {
      bg: 'bg-red-50',
      border: 'border-red-500',
      text: 'text-red-800',
      icon: 'text-red-600'
    };
  };

  const colors = getColorClasses();

  // Sort probabilities by value for display
  const sortedProbabilities = Object.entries(probabilities)
    .sort(([, a], [, b]) => b - a)
    .map(([key, value]) => ({
      label: TUMOR_TYPE_LABELS[key] || key,
      value: Math.round(value * 100)
    }));

  return (
    <div className="space-y-6">
      {/* Main Prediction Result */}
      <div className={`${colors.bg} ${colors.border} border-2 rounded-lg p-6`}>
        <div className="flex items-start">
          <div className="flex-shrink-0">
            {isNoTumor ? (
              <svg
                className={`h-10 w-10 ${colors.icon}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            ) : (
              <svg
                className={`h-10 w-10 ${colors.icon}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 18.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            )}
          </div>
          <div className="ml-4 flex-1">
            <h3 className={`text-xl font-bold ${colors.text} mb-2`}>
              MRI Analysis: {TUMOR_TYPE_LABELS[predictedClass]}
            </h3>
            <p className={`text-sm ${colors.text} mb-3`}>
              {TUMOR_TYPE_DESCRIPTIONS[predictedClass]}
            </p>
            <div className="flex items-center space-x-4">
              <div>
                <p className="text-xs text-gray-600">Confidence</p>
                <p className={`text-2xl font-bold ${colors.text}`}>
                  {confidencePercentage}%
                </p>
              </div>
              {processingTime && (
                <div>
                  <p className="text-xs text-gray-600">Processing Time</p>
                  <p className="text-sm font-medium text-gray-700">
                    {processingTime}ms
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Confidence Bar */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">
            Prediction Confidence
          </span>
          <span className="text-sm font-bold text-medical-darkBlue">
            {confidencePercentage}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className={`h-3 rounded-full transition-all duration-500 ${
              isNoTumor ? 'bg-green-500' : 'bg-red-500'
            }`}
            style={{ width: `${confidencePercentage}%` }}
          />
        </div>
      </div>

      {/* All Class Probabilities */}
      <div>
        <h4 className="text-sm font-semibold text-medical-darkBlue mb-3">
          All Classification Probabilities
        </h4>
        <div className="space-y-3">
          {sortedProbabilities.map(({ label, value }) => (
            <div key={label}>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm text-gray-700">{label}</span>
                <span className="text-sm font-medium text-gray-900">{value}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-medical-blue h-2 rounded-full transition-all duration-300"
                  style={{ width: `${value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Comparison with Symptom Risk */}
      {symptomRisk > 50 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-blue-900 mb-2">
            Assessment Comparison
          </h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-blue-700 font-medium">Symptom-Based Risk</p>
              <p className="text-2xl font-bold text-blue-900">{symptomRisk}%</p>
            </div>
            <div>
              <p className="text-blue-700 font-medium">MRI Confidence</p>
              <p className="text-2xl font-bold text-blue-900">{confidencePercentage}%</p>
            </div>
          </div>
          
          {/* Discrepancy Warning */}
          {isNoTumor && symptomRisk > 70 && (
            <div className="mt-3 pt-3 border-t border-blue-200">
              <p className="text-xs text-blue-800">
                <strong>Note:</strong> Your symptom-based risk is high, but the MRI analysis 
                did not detect a tumor. This could indicate other neurological conditions. 
                Please consult with a healthcare professional for a comprehensive evaluation.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
