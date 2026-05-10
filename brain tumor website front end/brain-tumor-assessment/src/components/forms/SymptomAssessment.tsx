import React, { useState, useEffect } from 'react';
import { Card, Button, Checkbox, Slider, Input } from '../ui';
import { useApp } from '../../context/AppContext';
import { validateSymptomData } from '../../utils/validation';
import { SymptomData, SymptomEntry } from '../../types';
import { SYMPTOMS } from '../../types/symptoms';

// Tooltip component for symptom explanations
const Tooltip: React.FC<{ text: string; children: React.ReactNode }> = ({ text, children }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className="relative inline-block">
      <div
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className="cursor-help"
      >
        {children}
      </div>
      {showTooltip && (
        <div className="absolute z-10 w-64 p-2 mt-1 text-sm bg-gray-900 text-white rounded-lg shadow-lg -top-2 left-full ml-2">
          {text}
          <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-900 rotate-45"></div>
        </div>
      )}
    </div>
  );
};

// Individual symptom component
const SymptomItem: React.FC<{
  symptom: typeof SYMPTOMS[0];
  data: SymptomEntry;
  onChange: (data: SymptomEntry) => void;
  error?: string;
}> = ({ symptom, data, onChange, error }) => {
  const handlePresentChange = (present: boolean) => {
    onChange({
      ...data,
      present,
      severity: present ? data.severity : 0,
      duration: present ? data.duration : 0,
    });
  };

  const handleSeverityChange = (severity: number) => {
    onChange({ ...data, severity });
  };

  const handleDurationChange = (duration: number) => {
    onChange({ ...data, duration });
  };

  return (
    <Card className="p-4" shadow="sm">
      <div className="space-y-4">
        {/* Symptom checkbox with tooltip */}
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-2 flex-1">
            <Checkbox
              label={symptom.label}
              checked={data.present}
              onChange={(e) => handlePresentChange(e.target.checked)}
            />
            <Tooltip text={symptom.tooltip}>
              <svg className="w-4 h-4 text-gray-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
              </svg>
            </Tooltip>
          </div>
          <span className={`text-xs px-2 py-1 rounded-full ${
            symptom.category === 'neurological' ? 'bg-red-100 text-red-800' :
            symptom.category === 'cognitive' ? 'bg-blue-100 text-blue-800' :
            symptom.category === 'physical' ? 'bg-green-100 text-green-800' :
            'bg-purple-100 text-purple-800'
          }`}>
            {symptom.category}
          </span>
        </div>

        {/* Severity and Duration inputs (shown only when symptom is selected) */}
        {data.present && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-6 border-l-2 border-medical-lightBlue">
            {/* Severity Slider */}
            <div>
              <Slider
                label="Severity"
                value={data.severity}
                onChange={(e) => handleSeverityChange(parseInt(e.target.value))}
                min={0}
                max={10}
                showValue
                fullWidth
                helperText="0 = No impact, 10 = Severe impact"
              />
            </div>

            {/* Duration Input */}
            <div>
              <Input
                label="Duration (days)"
                type="number"
                value={data.duration || ''}
                onChange={(e) => handleDurationChange(parseInt(e.target.value) || 0)}
                min="1"
                placeholder="Number of days"
                fullWidth
                helperText="How many days have you had this symptom?"
              />
            </div>
          </div>
        )}

        {error && (
          <p className="text-sm text-medical-red mt-2">{error}</p>
        )}
      </div>
    </Card>
  );
};

export const SymptomAssessment: React.FC = () => {
  const { state, updateSymptoms, setStep, setErrors, clearErrors } = useApp();
  
  // Initialize form data with existing data or defaults
  const initializeSymptomData = (): SymptomData => {
    const defaultEntry: SymptomEntry = { present: false, severity: 0, duration: 0 };
    const data: Partial<SymptomData> = {};
    
    SYMPTOMS.forEach(symptom => {
      data[symptom.key] = state.formData.symptoms?.[symptom.key] || defaultEntry;
    });
    
    return data as SymptomData;
  };

  const [formData, setFormData] = useState<SymptomData>(initializeSymptomData);
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  // Real-time validation
  useEffect(() => {
    const errors = validateSymptomData(formData);
    setLocalErrors(errors);
  }, [formData]);

  const handleSymptomChange = (symptomKey: keyof SymptomData, data: SymptomEntry) => {
    setFormData(prev => ({
      ...prev,
      [symptomKey]: data
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const errors = validateSymptomData(formData);
    
    if (Object.keys(errors).length > 0) {
      setErrors({ symptoms: errors });
      return;
    }

    // Clear any previous errors
    clearErrors();
    
    // Update global state
    updateSymptoms(formData);
    
    // Move to next step
    setStep('riskFactors');
  };

  const handleBack = () => {
    // Save current data before going back
    updateSymptoms(formData);
    setStep('basic');
  };

  // Check if at least one symptom is selected
  const hasSelectedSymptoms = Object.values(formData).some(symptom => symptom.present);
  const selectedCount = Object.values(formData).filter(symptom => symptom.present).length;

  // Group symptoms by category for better organization
  const symptomsByCategory = SYMPTOMS.reduce((acc, symptom) => {
    if (!acc[symptom.category]) {
      acc[symptom.category] = [];
    }
    acc[symptom.category].push(symptom);
    return acc;
  }, {} as Record<string, typeof SYMPTOMS>);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <Card>
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-medical-darkBlue mb-2">
            Symptom Assessment
          </h2>
          <p className="text-gray-600 mb-4">
            Please indicate which symptoms you are experiencing and provide details about their severity and duration.
          </p>
          {selectedCount > 0 && (
            <div className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-medical-lightBlue text-medical-darkBlue">
              {selectedCount} symptom{selectedCount !== 1 ? 's' : ''} selected
            </div>
          )}
        </div>
      </Card>

      {/* Symptoms by Category */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {Object.entries(symptomsByCategory).map(([category, symptoms]) => (
          <div key={category}>
            <h3 className="text-lg font-medium text-medical-darkBlue mb-4 capitalize">
              {category} Symptoms
            </h3>
            <div className="space-y-4">
              {symptoms.map(symptom => (
                <SymptomItem
                  key={symptom.key}
                  symptom={symptom}
                  data={formData[symptom.key]}
                  onChange={(data) => handleSymptomChange(symptom.key, data)}
                  error={localErrors[`${symptom.key}_severity`] || localErrors[`${symptom.key}_duration`]}
                />
              ))}
            </div>
          </div>
        ))}

        {/* General Error */}
        {localErrors.general && (
          <Card className="border-medical-red bg-red-50">
            <p className="text-medical-red text-center">{localErrors.general}</p>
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
              Back to Basic Details
            </Button>
            
            <div className="text-right">
              <p className="text-sm text-gray-500 mb-2">
                {hasSelectedSymptoms ? 'Ready to continue' : 'Select at least one symptom to continue'}
              </p>
              <Button
                type="submit"
                disabled={!hasSelectedSymptoms || Object.keys(localErrors).length > 0}
                size="lg"
              >
                Continue to Risk Factors
              </Button>
            </div>
          </div>
        </Card>
      </form>

      {/* Help Information */}
      <Card className="bg-blue-50 border-blue-200">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">
              How to Complete This Section
            </h3>
            <div className="mt-2 text-sm text-blue-700">
              <ul className="list-disc list-inside space-y-1">
                <li>Select all symptoms you are currently experiencing</li>
                <li>Rate severity from 0 (no impact) to 10 (severe impact on daily life)</li>
                <li>Enter the number of days you've had each symptom</li>
                <li>Hover over the info icon (ⓘ) for detailed symptom descriptions</li>
              </ul>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};