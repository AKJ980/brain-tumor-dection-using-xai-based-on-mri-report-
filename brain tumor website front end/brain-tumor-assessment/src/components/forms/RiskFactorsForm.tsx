import React, { useState, useEffect } from 'react';
import { Card, Button, Checkbox } from '../ui';
import { useApp } from '../../context/AppContext';
import { validateRiskFactors } from '../../utils/validation';
import { RiskFactors } from '../../types';
import { RISK_FACTORS, RED_FLAG_SYMPTOMS } from '../../types/symptoms';

export const RiskFactorsForm: React.FC = () => {
  const { state, updateRiskFactors, setStep, setErrors, clearErrors, setEmergencyAlert } = useApp();
  
  // Initialize form data with existing data or defaults
  const [formData, setFormData] = useState<RiskFactors>({
    priorCancer: state.formData.riskFactors?.priorCancer || false,
    familyHistory: state.formData.riskFactors?.familyHistory || false,
    immunosuppressed: state.formData.riskFactors?.immunosuppressed || false,
    headTrauma: state.formData.riskFactors?.headTrauma || false,
    priorBrainSurgery: state.formData.riskFactors?.priorBrainSurgery || false,
    redFlag: state.formData.riskFactors?.redFlag || false,
  });

  // const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  // Real-time validation
  // useEffect(() => {
  //   const errors = validateRiskFactors(formData);
  //   setLocalErrors(errors);
  // }, [formData]);

  // Handle red flag detection
  useEffect(() => {
    if (formData.redFlag) {
      setEmergencyAlert(true);
    } else {
      setEmergencyAlert(false);
    }
  }, [formData.redFlag, setEmergencyAlert]);

  const handleInputChange = (field: keyof RiskFactors, value: boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const errors = validateRiskFactors(formData);
    
    if (Object.keys(errors).length > 0) {
      setErrors({ riskFactors: errors });
      return;
    }

    // Clear any previous errors
    clearErrors();
    
    // Update global state
    updateRiskFactors(formData);
    
    // Move to results step
    setStep('results');
  };

  const handleBack = () => {
    // Save current data before going back
    updateRiskFactors(formData);
    setStep('symptoms');
  };

  const selectedRiskFactors = Object.entries(formData)
    .filter(([key, value]) => value && key !== 'redFlag')
    .length;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <Card>
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-medical-darkBlue mb-2">
            Medical Risk Factors
          </h2>
          <p className="text-gray-600 mb-4">
            Please indicate any relevant medical history or risk factors. This information helps improve assessment accuracy.
          </p>
          {selectedRiskFactors > 0 && (
            <div className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-orange-100 text-orange-800">
              {selectedRiskFactors} risk factor{selectedRiskFactors !== 1 ? 's' : ''} identified
            </div>
          )}
        </div>
      </Card>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Risk Factors Section */}
        <Card>
          <h3 className="text-lg font-medium text-medical-darkBlue mb-4">
            Medical History Risk Factors
          </h3>
          <p className="text-sm text-gray-600 mb-6">
            Select any that apply to you. All information is confidential and used only for risk assessment.
          </p>
          
          <div className="space-y-4">
            {RISK_FACTORS.map(riskFactor => (
              <div key={riskFactor.key} className="flex items-start justify-between p-3 rounded-lg hover:bg-gray-50">
                <div className="flex-1">
                  <Checkbox
                    label={riskFactor.label}
                    checked={formData[riskFactor.key]}
                    onChange={(e) => handleInputChange(riskFactor.key, e.target.checked)}
                  />
                  <p className="text-sm text-gray-500 mt-1 ml-7">
                    {riskFactor.tooltip}
                  </p>
                </div>
                <span className="text-xs text-gray-400 ml-4">
                  Risk factor
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Red Flag Symptoms Section */}
        <Card className="border-red-200 bg-red-50">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg className="h-6 w-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 18.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <div className="ml-3 flex-1">
              <h3 className="text-lg font-medium text-red-800 mb-2">
                Emergency Symptoms Check
              </h3>
              <p className="text-sm text-red-700 mb-4">
                Have you experienced any of the following symptoms recently?
              </p>
              
              <div className="bg-white p-4 rounded-lg border border-red-200 mb-4">
                <ul className="text-sm text-red-700 space-y-2">
                  {RED_FLAG_SYMPTOMS.map((symptom, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-red-500 mr-2">•</span>
                      {symptom}
                    </li>
                  ))}
                </ul>
              </div>

              <Checkbox
                label="Yes, I have experienced one or more of these emergency symptoms"
                checked={formData.redFlag}
                onChange={(e) => handleInputChange('redFlag', e.target.checked)}
              />
            </div>
          </div>
        </Card>

        {/* Emergency Alert (shown when red flag is selected) */}
        {formData.redFlag && (
          <Card className="border-red-500 bg-red-100">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 18.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-xl font-bold text-red-800 mb-2">
                  ⚠️ MEDICAL EMERGENCY ALERT
                </h3>
                <div className="text-red-700 space-y-2">
                  <p className="font-semibold">
                    These symptoms may indicate a medical emergency that requires immediate attention.
                  </p>
                  <div className="bg-white p-4 rounded-lg border-2 border-red-300">
                    <p className="font-bold text-red-800 mb-2">URGENT ACTION REQUIRED:</p>
                    <ul className="space-y-1 text-sm">
                      <li>• Call 911 or go to the nearest emergency room immediately</li>
                      <li>• Do not drive yourself - have someone drive you or call an ambulance</li>
                      <li>• Do not delay seeking medical attention</li>
                      <li>• Bring this assessment with you if possible</li>
                    </ul>
                  </div>
                  <p className="text-sm">
                    You may continue with this assessment, but please seek immediate medical care.
                  </p>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Form Actions */}
        <Card>
          <div className="flex justify-between items-center">
            <Button
              type="button"
              variant="outline"
              onClick={handleBack}
            >
              Back to Symptoms
            </Button>
            
            <div className="text-right">
              <p className="text-sm text-gray-500 mb-2">
                Complete the risk assessment
              </p>
              <Button
                type="submit"
                size="lg"
                variant={formData.redFlag ? "danger" : "primary"}
              >
                {formData.redFlag ? "Continue (Seek Emergency Care)" : "Get Risk Assessment"}
              </Button>
            </div>
          </div>
        </Card>
      </form>

      {/* Information Card */}
      <Card className="bg-blue-50 border-blue-200">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">
              About Risk Factors
            </h3>
            <div className="mt-2 text-sm text-blue-700">
              <p>
                Risk factors help us provide a more accurate assessment. Having risk factors doesn't mean you have a brain tumor, 
                but they may increase the likelihood and help healthcare providers make better decisions about further testing.
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};