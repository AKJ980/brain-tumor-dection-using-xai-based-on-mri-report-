import React, { useState, useEffect } from 'react';
import { Card, Button, Input, Select, Checkbox } from '../ui';
import { useApp } from '../../context/AppContext';
import { validateBasicDetails } from '../../utils/validation';
import { BasicDetails } from '../../types';

const sexOptions = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'other', label: 'Other' },
];

export const BasicDetailsForm: React.FC = () => {
    const { state, updateBasicDetails, setStep, setErrors, clearErrors } = useApp();

    // Local form state
    const [formData, setFormData] = useState<Partial<BasicDetails>>({
        name: state.formData.basicDetails?.name || '',
        age: state.formData.basicDetails?.age || undefined,
        sex: state.formData.basicDetails?.sex || undefined,
        symptomDuration: state.formData.basicDetails?.symptomDuration || '',
        consent: state.formData.basicDetails?.consent || false,
    });

    // Local validation errors
    const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

    // Real-time validation
    useEffect(() => {
        const errors = validateBasicDetails(formData);
        setLocalErrors(errors);
    }, [formData]);

    const handleInputChange = (field: keyof BasicDetails, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const errors = validateBasicDetails(formData);

        if (Object.keys(errors).length > 0) {
            setErrors({ basicDetails: errors });
            return;
        }

        // Clear any previous errors
        clearErrors();

        // Update global state
        updateBasicDetails(formData as BasicDetails);

        // Move to next step
        setStep('symptoms');
    };

    const isFormValid = Object.keys(localErrors).length === 0 &&
        formData.age &&
        formData.sex &&
        formData.symptomDuration &&
        formData.consent;

    return (
        <Card className="max-w-2xl mx-auto">
            <div className="mb-6">
                <h2 className="text-2xl font-semibold text-medical-darkBlue mb-2">
                    Basic Information
                </h2>
                <p className="text-gray-600">
                    Please provide your basic details to begin the assessment. All information is confidential.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Name Field (Optional) */}
                <Input
                    label="Name (Optional)"
                    type="text"
                    value={formData.name || ''}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="Enter your name"
                    fullWidth
                    helperText="Your name is optional and used only for the report"
                />

                {/* Age Field (Required) */}
                <Input
                    label="Age *"
                    type="number"
                    value={formData.age || ''}
                    onChange={(e) => handleInputChange('age', parseInt(e.target.value) || undefined)}
                    placeholder="Enter your age"
                    min="18"
                    max="120"
                    fullWidth
                    error={localErrors.age}
                    helperText="Must be 18 years or older"
                />

                {/* Sex Field (Required) */}
                <Select
                    label="Sex *"
                    value={formData.sex || ''}
                    onChange={(e) => handleInputChange('sex', e.target.value)}
                    options={sexOptions}
                    placeholder="Select your sex"
                    fullWidth
                    error={localErrors.sex}
                />

                {/* Symptom Duration Field (Required) */}
                <Input
                    label="Duration of Symptoms *"
                    type="text"
                    value={formData.symptomDuration || ''}
                    onChange={(e) => handleInputChange('symptomDuration', e.target.value)}
                    placeholder="e.g., 2 weeks, 5 days, 1 month"
                    fullWidth
                    error={localErrors.symptomDuration}
                    helperText="How long have you been experiencing these symptoms?"
                />

                {/* Consent Checkbox (Required) */}
                <div className="bg-blue-50 p-4 rounded-lg">
                    <Checkbox
                        label="I consent to submit my data for preliminary assessment. I understand this is not a diagnosis."
                        checked={formData.consent || false}
                        onChange={(e) => handleInputChange('consent', e.target.checked)}
                        error={localErrors.consent}
                    />
                    <p className="text-xs text-gray-600 mt-2 ml-7">
                        By checking this box, you acknowledge that this tool provides preliminary screening only
                        and is not a substitute for professional medical diagnosis.
                    </p>
                </div>

                {/* Form Actions */}
                <div className="flex justify-between items-center pt-4">
                    <div className="text-sm text-gray-500">
                        * Required fields
                    </div>

                    <Button
                        type="submit"
                        disabled={!isFormValid}
                        size="lg"
                    >
                        Continue to Symptoms
                    </Button>
                </div>
            </form>

            {/* Additional Information */}
            <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-start">
                    <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <div className="ml-3">
                        <h3 className="text-sm font-medium text-yellow-800">
                            Privacy Notice
                        </h3>
                        <div className="mt-2 text-sm text-yellow-700">
                            <p>
                                Your information is processed locally and used only for risk assessment.
                                No personal data is stored permanently.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </Card>
    );
};