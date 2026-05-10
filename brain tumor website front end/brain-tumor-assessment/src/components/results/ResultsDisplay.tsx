import React, { useEffect, useState } from 'react';
import { Card, Button } from '../ui';
import { useApp } from '../../context/AppContext';
import { performRiskAssessment } from '../../services/assessmentService';
import { generateExplanation, calculateUncertaintyBounds } from '../../utils/explainableAI';
import { generatePDFReport } from '../../utils/reportGenerator';
import { FormData } from '../../types';
import { MRIPrediction } from '../../types/mri';
import { RiskGauge } from './RiskGauge';
import { SymptomContributionChart } from './SymptomContributionChart';
import { RecommendationsList } from './RecommendationsList';
import { ExplanationPanel } from './ExplanationPanel';
import { MRIUploadSection } from './MRIUploadSection';

export const ResultsDisplay: React.FC = () => {
    const { state, setResults, setLoading, setStep, clearResults, setMRIPrediction, setMRIError, clearMRIData } = useApp();
    const [explanationData, setExplanationData] = useState<any>(null);
    const [hasRunAssessment, setHasRunAssessment] = useState(false);

    useEffect(() => {
        const performAssessment = async () => {
            // Only run if we haven't run assessment yet and have all required data
            if (hasRunAssessment || !state.formData.basicDetails || !state.formData.symptoms || !state.formData.riskFactors) {
                return;
            }

            setHasRunAssessment(true);
            setLoading(true);

            try {
                const response = await performRiskAssessment(state.formData as FormData);

                if (response.success && response.data) {
                    setResults(response.data);

                    // Generate explanation data
                    const explanation = generateExplanation(state.formData.symptoms, response.data);
                    setExplanationData(explanation);
                } else {
                    // console.error('Assessment failed:', response.error);
                }
            } catch (error) {
                // console.error('Assessment error:', error);
            } finally {
                setLoading(false);
            }
        };

        performAssessment();
    }, [hasRunAssessment, state.formData.basicDetails, state.formData.symptoms, state.formData.riskFactors, setResults, setLoading]);

    const handleStartOver = () => {
        setHasRunAssessment(false);
        setExplanationData(null);
        clearResults();
        clearMRIData();
        setStep('basic');
    };

    const handleMRIPredictionComplete = (prediction: MRIPrediction) => {
        setMRIPrediction(prediction);
    };

    const handleMRIError = (error: string) => {
        setMRIError(error);
    };

    const handleDownloadReport = () => {
        if (!state.results || !state.formData.basicDetails || !state.formData.symptoms || !state.formData.riskFactors) {
            alert('Unable to generate report. Assessment data is incomplete.');
            return;
        }

        try {
            generatePDFReport(
                state.formData as FormData,
                state.results,
                state.mriUpload.prediction
            );
        } catch (error) {
            console.error('Error generating PDF report:', error);
            alert('There was an error generating your report. Please try again.');
        }
    };

    if (state.loading) {
        return (
            <div className="max-w-4xl mx-auto">
                <Card className="text-center py-12">
                    <div className="flex flex-col items-center space-y-4">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-medical-blue"></div>
                        <h2 className="text-xl font-semibold text-medical-darkBlue">
                            Analyzing Your Assessment
                        </h2>
                        <p className="text-gray-600">
                            Our AI is processing your symptoms and medical history...
                        </p>
                        <div className="w-full max-w-md bg-gray-200 rounded-full h-2 mt-4">
                            <div className="bg-medical-blue h-2 rounded-full animate-pulse" style={{ width: '70%' }}></div>
                        </div>
                    </div>
                </Card>
            </div>
        );
    }

    if (!state.results) {
        return (
            <div className="max-w-4xl mx-auto">
                <Card className="text-center py-8">
                    <h2 className="text-xl font-semibold text-medical-darkBlue mb-4">
                        Unable to Generate Results
                    </h2>
                    <p className="text-gray-600 mb-6">
                        There was an issue processing your assessment. Please try again.
                    </p>
                    <Button onClick={handleStartOver} variant="outline">
                        Start Over
                    </Button>
                </Card>
            </div>
        );
    }

    const { results } = state;
    const uncertaintyBounds = explanationData ?
        calculateUncertaintyBounds(results.riskPercentage, explanationData.confidenceScore) :
        null;

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <Card>
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-medical-darkBlue mb-2">
                        Brain Tumor Risk Assessment Results
                    </h1>
                    <p className="text-gray-600">
                        Based on your reported symptoms and medical history
                    </p>
                </div>
            </Card>

            {/* Emergency Alert (if red flag symptoms) */}
            {state.formData.riskFactors?.redFlag && (
                <Card className="border-red-500 bg-red-50">
                    <div className="flex items-start">
                        <div className="flex-shrink-0">
                            <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 18.5c-.77.833.192 2.5 1.732 2.5z" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <h3 className="text-xl font-bold text-red-800 mb-2">
                                ⚠️ URGENT: Seek Immediate Medical Attention
                            </h3>
                            <p className="text-red-700 font-semibold">
                                You reported emergency symptoms that require immediate medical evaluation.
                                Please contact emergency services or go to the nearest emergency room.
                            </p>
                        </div>
                    </div>
                </Card>
            )}

            {/* Main Results Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Risk Gauge */}
                <Card>
                    <h2 className="text-xl font-semibold text-medical-darkBlue mb-4">
                        Risk Assessment
                    </h2>
                    <RiskGauge
                        riskPercentage={results.riskPercentage}
                        riskCategory={results.riskCategory}
                        uncertaintyBounds={uncertaintyBounds}
                    />
                    {explanationData && (
                        <div className="mt-4 text-center">
                            <p className="text-sm text-gray-600">
                                Confidence Score: {explanationData.confidenceScore}%
                            </p>
                            {uncertaintyBounds && (
                                <p className="text-xs text-gray-500">
                                    Range: {uncertaintyBounds.lower}% - {uncertaintyBounds.upper}%
                                </p>
                            )}
                        </div>
                    )}
                </Card>

                {/* Symptom Contributions */}
                <Card>
                    <h2 className="text-xl font-semibold text-medical-darkBlue mb-4">
                        Contributing Factors
                    </h2>
                    {explanationData && (
                        <SymptomContributionChart
                            data={explanationData.visualizationData}
                            topContributors={explanationData.topContributors}
                        />
                    )}
                </Card>
            </div>

            {/* MRI Upload Section - Only show if risk > 50% */}
            {results.riskPercentage > 50 && (
                <Card>
                    <MRIUploadSection
                        riskPercentage={results.riskPercentage}
                        onPredictionComplete={handleMRIPredictionComplete}
                        onError={handleMRIError}
                    />
                </Card>
            )}

            {/* Recommendations */}
            <Card>
                <h2 className="text-xl font-semibold text-medical-darkBlue mb-4">
                    Medical Recommendations
                </h2>
                <RecommendationsList
                    recommendations={results.recommendations}
                    riskCategory={results.riskCategory}
                />
                
                {/* Add MRI-specific recommendations if prediction exists */}
                {state.mriUpload.prediction && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                        <h3 className="text-sm font-semibold text-medical-darkBlue mb-2">
                            Based on MRI Analysis:
                        </h3>
                        <ul className="space-y-2">
                            {state.mriUpload.prediction.predictedClass === 'no_tumor' ? (
                                <>
                                    <li className="flex items-start">
                                        <svg className="h-5 w-5 text-green-500 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                        </svg>
                                        <span className="text-sm text-gray-700">MRI scan shows no tumor detected</span>
                                    </li>
                                    <li className="flex items-start">
                                        <svg className="h-5 w-5 text-blue-500 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                        </svg>
                                        <span className="text-sm text-gray-700">Continue monitoring symptoms and follow up with your doctor</span>
                                    </li>
                                </>
                            ) : (
                                <>
                                    <li className="flex items-start">
                                        <svg className="h-5 w-5 text-red-500 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                        </svg>
                                        <span className="text-sm text-gray-700">MRI detected {state.mriUpload.prediction.predictedClass} - seek immediate medical consultation</span>
                                    </li>
                                    <li className="flex items-start">
                                        <svg className="h-5 w-5 text-orange-500 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                        </svg>
                                        <span className="text-sm text-gray-700">Consult with a neurologist or neurosurgeon for treatment options</span>
                                    </li>
                                </>
                            )}
                        </ul>
                    </div>
                )}
            </Card>

            {/* Detailed Explanation */}
            {explanationData && (
                <Card>
                    <h2 className="text-xl font-semibold text-medical-darkBlue mb-4">
                        Assessment Explanation
                    </h2>
                    <ExplanationPanel
                        explanation={results.explanation}
                        detailedExplanation={explanationData.explanation}
                        topContributors={explanationData.topContributors}
                    />
                </Card>
            )}

            {/* Actions */}
            <Card>
                <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
                    <div className="text-center sm:text-left">
                        <h3 className="font-semibold text-medical-darkBlue">Next Steps</h3>
                        <p className="text-sm text-gray-600">
                            Save your results or start a new assessment
                        </p>
                    </div>
                    <div className="flex space-x-4">
                        <Button
                            variant="outline"
                            onClick={handleStartOver}
                        >
                            New Assessment
                        </Button>
                        <Button
                            onClick={handleDownloadReport}
                            className="bg-medical-blue hover:bg-medical-darkBlue"
                        >
                            Download Report (PDF)
                        </Button>
                    </div>
                </div>
            </Card>

            {/* Disclaimer */}
            <Card className="bg-yellow-50 border-yellow-200">
                <div className="flex items-start">
                    <div className="flex-shrink-0">
                        <svg className="h-6 w-6 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 18.5c-.77.833.192 2.5 1.732 2.5z" />
                        </svg>
                    </div>
                    <div className="ml-3">
                        <h3 className="text-lg font-semibold text-yellow-800 mb-2">
                            Important Medical Disclaimer
                        </h3>
                        <div className="text-yellow-700 space-y-2">
                            <p>
                                <strong>This assessment is for informational purposes only and is not a medical diagnosis.</strong>
                            </p>
                            <p>
                                This tool provides a preliminary risk estimate based on reported symptoms
                                {state.mriUpload.prediction && ' and AI-powered MRI analysis'}. 
                                It should never replace professional medical evaluation. Always consult with qualified 
                                healthcare providers for proper diagnosis and treatment.
                            </p>
                            {state.mriUpload.prediction && (
                                <p className="text-sm">
                                    <strong>Note on MRI Analysis:</strong> The AI model provides predictions based on image 
                                    patterns but cannot replace professional radiological interpretation. All MRI results 
                                    should be reviewed by a qualified radiologist or physician.
                                </p>
                            )}
                            <p className="text-sm">
                                If you are experiencing concerning symptoms, please contact your healthcare provider or seek
                                immediate medical attention if symptoms are severe.
                            </p>
                        </div>
                    </div>
                </div>
            </Card>
        </div>
    );
};