import React, { useState } from 'react';
import { SymptomImportance } from '../../utils/explainableAI';

interface ExplanationPanelProps {
  explanation: string;
  detailedExplanation: string;
  topContributors: SymptomImportance[];
}

export const ExplanationPanel: React.FC<ExplanationPanelProps> = ({
  explanation,
  detailedExplanation,
  topContributors
}) => {
  const [showDetailed, setShowDetailed] = useState(false);

  return (
    <div className="space-y-4">
      {/* Basic Explanation */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <h4 className="text-sm font-semibold text-blue-800 mb-2">
          Assessment Summary
        </h4>
        <p className="text-sm text-blue-700">
          {explanation}
        </p>
      </div>

      {/* Toggle for Detailed Explanation */}
      <div className="flex justify-center">
        <button
          onClick={() => setShowDetailed(!showDetailed)}
          className="flex items-center space-x-2 text-medical-blue hover:text-medical-darkBlue transition-colors"
        >
          <span className="text-sm font-medium">
            {showDetailed ? 'Hide' : 'Show'} Detailed Analysis
          </span>
          <svg 
            className={`w-4 h-4 transform transition-transform ${showDetailed ? 'rotate-180' : ''}`}
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {/* Detailed Explanation */}
      {showDetailed && (
        <div className="space-y-4 border-t pt-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="text-sm font-semibold text-gray-800 mb-3">
              Detailed Assessment Analysis
            </h4>
            <div className="prose prose-sm text-gray-700">
              {detailedExplanation.split('\n\n').map((paragraph, index) => (
                <p key={index} className="mb-2">
                  {paragraph.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').split('<strong>').map((part, i) => {
                    if (i % 2 === 0) return part;
                    const [bold, rest] = part.split('</strong>');
                    return (
                      <span key={i}>
                        <strong>{bold}</strong>
                        {rest}
                      </span>
                    );
                  })}
                </p>
              ))}
            </div>
          </div>

          {/* Symptom Breakdown */}
          {topContributors.length > 0 && (
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="text-sm font-semibold text-gray-800 mb-3">
                Symptom Analysis Breakdown
              </h4>
              <div className="space-y-3">
                {topContributors.map((contributor, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className={`
                      w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold
                      ${contributor.impact === 'high' ? 'bg-red-500' :
                        contributor.impact === 'moderate' ? 'bg-orange-500' :
                        'bg-green-500'}
                    `}>
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h5 className="text-sm font-medium text-gray-800">
                          {contributor.name}
                        </h5>
                        <span className="text-sm font-semibold text-gray-600">
                          {contributor.importance}% contribution
                        </span>
                      </div>
                      <p className="text-xs text-gray-600">
                        Category: {contributor.category} • Impact: {contributor.impact}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Methodology */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="text-sm font-semibold text-gray-800 mb-3">
              Assessment Methodology
            </h4>
            <div className="text-xs text-gray-600 space-y-2">
              <p>
                This assessment uses a weighted scoring algorithm that considers:
              </p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>Symptom severity (0-10 scale)</li>
                <li>Duration of symptoms</li>
                <li>Clinical significance of each symptom</li>
                <li>Medical risk factors</li>
                <li>Age and demographic factors</li>
              </ul>
              <p className="mt-2">
                The algorithm is designed to provide preliminary screening guidance and should not 
                replace professional medical evaluation.
              </p>
            </div>
          </div>

          {/* Limitations */}
          <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
            <h4 className="text-sm font-semibold text-yellow-800 mb-2">
              Assessment Limitations
            </h4>
            <ul className="text-xs text-yellow-700 space-y-1 list-disc list-inside">
              <li>Based on self-reported symptoms which may be subjective</li>
              <li>Cannot replace physical examination and medical testing</li>
              <li>Does not consider all possible medical conditions</li>
              <li>Accuracy depends on honest and complete symptom reporting</li>
              <li>Should be used as a screening tool only, not for diagnosis</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};