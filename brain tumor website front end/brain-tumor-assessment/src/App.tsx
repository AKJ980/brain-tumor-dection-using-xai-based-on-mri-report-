import React from 'react';
import { AppProvider } from './context/AppContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ProgressIndicator } from './components/ProgressIndicator';
import { BasicDetailsForm } from './components/forms/BasicDetailsForm';
import { SymptomAssessment } from './components/forms/SymptomAssessment';
import { RiskFactorsForm } from './components/forms/RiskFactorsForm';
import { ResultsDisplay } from './components/results/ResultsDisplay';
import { useApp } from './context/AppContext';

// Main App Content Component
const AppContent: React.FC = () => {
  const { state } = useApp();

  return (
    <div className="min-h-screen bg-medical-gray flex flex-col">
      <Header />
      
      <main className="flex-1 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <ProgressIndicator currentStep={state.currentStep} />
          
          {/* Form Components */}
          <div className="mt-8">
            {state.currentStep === 'basic' && <BasicDetailsForm />}
            {state.currentStep === 'symptoms' && <SymptomAssessment />}
            {state.currentStep === 'riskFactors' && <RiskFactorsForm />}
            {state.currentStep === 'results' && <ResultsDisplay />}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

// Root App Component with Provider
function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
