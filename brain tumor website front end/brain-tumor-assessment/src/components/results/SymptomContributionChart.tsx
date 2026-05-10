import React from 'react';
import { SymptomImportance } from '../../utils/explainableAI';

interface SymptomContributionChartProps {
  data: {
    labels: string[];
    values: number[];
    colors: string[];
  };
  topContributors: SymptomImportance[];
}

export const SymptomContributionChart: React.FC<SymptomContributionChartProps> = ({ 
  data, 
  topContributors 
}) => {
  if (!topContributors || topContributors.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No significant symptom contributions identified</p>
      </div>
    );
  }

  const maxValue = Math.max(...data.values);

  return (
    <div className="space-y-4">
      {/* Bar Chart */}
      <div className="space-y-3">
        {topContributors.map((contributor, index) => {
          const percentage = maxValue > 0 ? (contributor.importance / maxValue) * 100 : 0;
          
          return (
            <div key={index} className="space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700 truncate">
                  {contributor.shortName}
                </span>
                <div className="flex items-center space-x-2">
                  <span className={`
                    text-xs px-2 py-1 rounded-full
                    ${contributor.impact === 'high' ? 'bg-red-100 text-red-800' :
                      contributor.impact === 'moderate' ? 'bg-orange-100 text-orange-800' :
                      'bg-green-100 text-green-800'}
                  `}>
                    {contributor.impact}
                  </span>
                  <span className="text-sm font-semibold text-gray-800">
                    {contributor.importance}%
                  </span>
                </div>
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all duration-1000 ease-out ${
                    contributor.impact === 'high' ? 'bg-red-500' :
                    contributor.impact === 'moderate' ? 'bg-orange-500' :
                    'bg-green-500'
                  }`}
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="border-t pt-4">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Impact Levels</h4>
        <div className="flex flex-wrap gap-4 text-xs">
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span>High Impact</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
            <span>Moderate Impact</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span>Low Impact</span>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="bg-blue-50 p-3 rounded-lg">
        <h4 className="text-sm font-medium text-blue-800 mb-1">
          Key Insights
        </h4>
        <ul className="text-sm text-blue-700 space-y-1">
          {topContributors.slice(0, 2).map((contributor, index) => (
            <li key={index}>
              • <strong>{contributor.shortName}</strong> is a {contributor.impact} impact factor 
              contributing {contributor.importance}% to the risk assessment
            </li>
          ))}
          {topContributors.length > 2 && (
            <li className="text-blue-600">
              • {topContributors.length - 2} additional factor{topContributors.length > 3 ? 's' : ''} identified
            </li>
          )}
        </ul>
      </div>
    </div>
  );
};