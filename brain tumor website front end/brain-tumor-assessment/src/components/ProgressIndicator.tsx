import React from 'react';
import { AssessmentStep } from '../types';

interface ProgressIndicatorProps {
  currentStep: AssessmentStep;
}

interface StepInfo {
  key: AssessmentStep;
  label: string;
  number: number;
}

const steps: StepInfo[] = [
  { key: 'basic', label: 'Basic Details', number: 1 },
  { key: 'symptoms', label: 'Symptoms', number: 2 },
  { key: 'riskFactors', label: 'Risk Factors', number: 3 },
  { key: 'results', label: 'Results', number: 4 },
];

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({ currentStep }) => {
  const getCurrentStepIndex = () => {
    return steps.findIndex(step => step.key === currentStep);
  };

  const currentStepIndex = getCurrentStepIndex();

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6">
      {/* Mobile Progress Bar */}
      <div className="md:hidden mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-medical-darkBlue">
            Step {currentStepIndex + 1} of {steps.length}
          </span>
          <span className="text-sm text-gray-600">
            {steps[currentStepIndex]?.label}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-medical-blue h-2 rounded-full transition-all duration-300 ease-in-out"
            style={{ width: `${((currentStepIndex + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Desktop Step Indicator */}
      <div className="hidden md:flex items-center justify-between">
        {steps.map((step, index) => {
          const isCompleted = index < currentStepIndex;
          const isCurrent = index === currentStepIndex;
          // const isUpcoming = index > currentStepIndex;

          return (
            <React.Fragment key={step.key}>
              {/* Step Circle and Label */}
              <div className="flex flex-col items-center">
                <div
                  className={`
                    w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold
                    transition-all duration-300 ease-in-out
                    ${
                      isCompleted
                        ? 'bg-medical-blue text-white'
                        : isCurrent
                        ? 'bg-medical-blue text-white ring-4 ring-medical-lightBlue'
                        : 'bg-gray-200 text-gray-500'
                    }
                  `}
                >
                  {isCompleted ? (
                    <svg
                      className="w-5 h-5"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  ) : (
                    step.number
                  )}
                </div>
                <span
                  className={`
                    mt-2 text-xs font-medium text-center
                    ${
                      isCurrent
                        ? 'text-medical-darkBlue'
                        : isCompleted
                        ? 'text-medical-blue'
                        : 'text-gray-500'
                    }
                  `}
                >
                  {step.label}
                </span>
              </div>

              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="flex-1 mx-4">
                  <div
                    className={`
                      h-0.5 transition-all duration-300 ease-in-out
                      ${
                        index < currentStepIndex
                          ? 'bg-medical-blue'
                          : 'bg-gray-200'
                      }
                    `}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Step Description */}
      <div className="mt-4 text-center">
        <p className="text-sm text-gray-600">
          {currentStep === 'basic' && 'Please provide your basic information to begin the assessment'}
          {currentStep === 'symptoms' && 'Report your symptoms with severity and duration details'}
          {currentStep === 'riskFactors' && 'Indicate any relevant medical risk factors'}
          {currentStep === 'results' && 'Review your brain tumor risk assessment results'}
        </p>
      </div>
    </div>
  );
};