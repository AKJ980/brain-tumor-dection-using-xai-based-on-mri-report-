import React from 'react';

interface RiskGaugeProps {
  riskPercentage: number;
  riskCategory: 'low' | 'moderate' | 'high';
  uncertaintyBounds?: { lower: number; upper: number } | null;
}

export const RiskGauge: React.FC<RiskGaugeProps> = ({ 
  riskPercentage, 
  riskCategory, 
  uncertaintyBounds 
}) => {
  const getColorScheme = (category: string) => {
    switch (category) {
      case 'low':
        return {
          primary: '#16a34a',
          secondary: '#dcfce7',
          text: 'text-green-800',
          bg: 'bg-green-100'
        };
      case 'moderate':
        return {
          primary: '#ea580c',
          secondary: '#fed7aa',
          text: 'text-orange-800',
          bg: 'bg-orange-100'
        };
      case 'high':
        return {
          primary: '#dc2626',
          secondary: '#fecaca',
          text: 'text-red-800',
          bg: 'bg-red-100'
        };
      default:
        return {
          primary: '#6b7280',
          secondary: '#f3f4f6',
          text: 'text-gray-800',
          bg: 'bg-gray-100'
        };
    }
  };

  const colors = getColorScheme(riskCategory);
  const circumference = 2 * Math.PI * 45; // radius = 45
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (riskPercentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      {/* Circular Progress */}
      <div className="relative w-48 h-48 mb-4">
        <svg className="w-48 h-48 transform -rotate-90" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            stroke="#e5e7eb"
            strokeWidth="8"
            fill="none"
          />
          {/* Progress circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            stroke={colors.primary}
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        
        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-4xl font-bold text-gray-800">
            {riskPercentage}%
          </div>
          <div className={`text-sm font-medium uppercase tracking-wide ${colors.text}`}>
            {riskCategory} Risk
          </div>
        </div>
      </div>

      {/* Risk Category Badge */}
      <div className={`px-4 py-2 rounded-full ${colors.bg} ${colors.text} font-semibold text-sm mb-4`}>
        {riskCategory.charAt(0).toUpperCase() + riskCategory.slice(1)} Risk Level
      </div>

      {/* Risk Scale */}
      <div className="w-full max-w-xs">
        <div className="flex justify-between text-xs text-gray-600 mb-1">
          <span>Low</span>
          <span>Moderate</span>
          <span>High</span>
        </div>
        <div className="relative h-3 bg-gray-200 rounded-full overflow-hidden">
          {/* Risk zones */}
          <div className="absolute left-0 top-0 h-full w-[30%] bg-green-400"></div>
          <div className="absolute left-[30%] top-0 h-full w-[30%] bg-orange-400"></div>
          <div className="absolute left-[60%] top-0 h-full w-[40%] bg-red-400"></div>
          
          {/* Current risk indicator */}
          <div 
            className="absolute top-0 h-full w-1 bg-gray-800 shadow-lg"
            style={{ left: `${riskPercentage}%`, transform: 'translateX(-50%)' }}
          ></div>
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>0%</span>
          <span>30%</span>
          <span>60%</span>
          <span>100%</span>
        </div>
      </div>

      {/* Uncertainty bounds */}
      {uncertaintyBounds && (
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600">
            Estimated range: {uncertaintyBounds.lower}% - {uncertaintyBounds.upper}%
          </p>
          <p className="text-xs text-gray-500">
            Based on assessment confidence and symptom clarity
          </p>
        </div>
      )}

      {/* Risk interpretation */}
      <div className="mt-4 text-center max-w-sm">
        <p className="text-sm text-gray-700">
          {riskCategory === 'low' && 
            'Your symptoms suggest a lower probability. Continue monitoring and consult a healthcare provider if symptoms persist or worsen.'
          }
          {riskCategory === 'moderate' && 
            'Your symptoms indicate a moderate level of concern. Medical evaluation is recommended to rule out serious conditions.'
          }
          {riskCategory === 'high' && 
            'Your symptoms suggest a higher probability that warrants prompt medical attention. Please consult a healthcare provider soon.'
          }
        </p>
      </div>
    </div>
  );
};