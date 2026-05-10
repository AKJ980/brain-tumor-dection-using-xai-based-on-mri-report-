import React from 'react';

interface RecommendationsListProps {
  recommendations: string[];
  riskCategory: 'low' | 'moderate' | 'high';
}

export const RecommendationsList: React.FC<RecommendationsListProps> = ({ 
  recommendations, 
  riskCategory 
}) => {
  const getUrgencyIcon = (category: string) => {
    switch (category) {
      case 'high':
        return (
          <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 18.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        );
      case 'moderate':
        return (
          <svg className="w-6 h-6 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      default:
        return (
          <svg className="w-6 h-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
    }
  };

  const getUrgencyBadge = (category: string) => {
    switch (category) {
      case 'high':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
            Urgent Action Required
          </span>
        );
      case 'moderate':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-orange-100 text-orange-800">
            Medical Evaluation Recommended
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
            Monitoring Recommended
          </span>
        );
    }
  };

  const getTimeframe = (category: string) => {
    switch (category) {
      case 'high':
        return 'Within 24-48 hours';
      case 'moderate':
        return 'Within 1-2 weeks';
      default:
        return 'As symptoms persist';
    }
  };

  return (
    <div className="space-y-6">
      {/* Urgency Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {getUrgencyIcon(riskCategory)}
          <div>
            <h3 className="text-lg font-semibold text-gray-800">
              Recommended Actions
            </h3>
            <p className="text-sm text-gray-600">
              Timeframe: {getTimeframe(riskCategory)}
            </p>
          </div>
        </div>
        {getUrgencyBadge(riskCategory)}
      </div>

      {/* Recommendations List */}
      <div className="space-y-4">
        {recommendations.map((recommendation, index) => {
          const isUrgent = recommendation.toLowerCase().includes('urgent') || 
                          recommendation.toLowerCase().includes('immediate') ||
                          recommendation.toLowerCase().includes('emergency');
          
          return (
            <div 
              key={index} 
              className={`flex items-start space-x-3 p-4 rounded-lg border-l-4 ${
                isUrgent 
                  ? 'bg-red-50 border-red-400' 
                  : riskCategory === 'high'
                  ? 'bg-red-50 border-red-300'
                  : riskCategory === 'moderate'
                  ? 'bg-orange-50 border-orange-300'
                  : 'bg-blue-50 border-blue-300'
              }`}
            >
              <div className="flex-shrink-0 mt-0.5">
                {isUrgent ? (
                  <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                    riskCategory === 'high' ? 'bg-red-500' :
                    riskCategory === 'moderate' ? 'bg-orange-500' :
                    'bg-blue-500'
                  }`}>
                    {index + 1}
                  </div>
                )}
              </div>
              <div className="flex-1">
                <p className={`text-sm ${
                  isUrgent ? 'text-red-800 font-semibold' : 'text-gray-700'
                }`}>
                  {recommendation}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Additional Resources */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h4 className="text-sm font-semibold text-gray-800 mb-2">
          Additional Resources
        </h4>
        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex items-center space-x-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            <span>Emergency: Call 911 or go to nearest ER</span>
          </div>
          <div className="flex items-center space-x-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <span>Find neurologists: Contact your primary care physician for referrals</span>
          </div>
          <div className="flex items-center space-x-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>Keep a symptom diary to track changes over time</span>
          </div>
        </div>
      </div>

      {/* Important Note */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <svg className="w-5 h-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <p className="text-sm text-yellow-800">
              <strong>Remember:</strong> These recommendations are based on your reported symptoms and are not a substitute 
              for professional medical advice. Always consult with qualified healthcare providers for proper evaluation and treatment.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};