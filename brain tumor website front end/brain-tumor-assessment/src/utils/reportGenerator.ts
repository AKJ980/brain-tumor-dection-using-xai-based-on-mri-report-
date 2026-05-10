import jsPDF from 'jspdf';
import { FormData, AssessmentResult, SymptomData } from '../types';
import { MRIPrediction } from '../types/mri';

/**
 * Generates a professional PDF report of the brain tumor risk assessment
 */
export const generatePDFReport = (
  formData: FormData,
  results: AssessmentResult,
  mriPrediction?: MRIPrediction | null
): void => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - 2 * margin;
  let yPosition = margin;

  // Helper function to add text with word wrap
  const addText = (text: string, fontSize: number = 11, isBold: boolean = false) => {
    doc.setFontSize(fontSize);
    if (isBold) {
      doc.setFont('helvetica', 'bold');
    } else {
      doc.setFont('helvetica', 'normal');
    }
    
    const lines = doc.splitTextToSize(text, contentWidth);
    
    // Check if we need a new page
    if (yPosition + (lines.length * fontSize * 0.5) > pageHeight - margin) {
      doc.addPage();
      yPosition = margin;
    }
    
    doc.text(lines, margin, yPosition);
    yPosition += lines.length * fontSize * 0.5 + 5;
  };

  // Helper function to add a section divider
  const addDivider = () => {
    if (yPosition + 10 > pageHeight - margin) {
      doc.addPage();
      yPosition = margin;
    }
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, yPosition, pageWidth - margin, yPosition);
    yPosition += 10;
  };

  // Header
  doc.setFillColor(41, 98, 255); // Medical blue
  doc.rect(0, 0, pageWidth, 40, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('Brain Tumor Risk Assessment Report', pageWidth / 2, 25, { align: 'center' });
  
  yPosition = 50;
  doc.setTextColor(0, 0, 0);

  // Report Date
  const reportDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
  addText(`Report Generated: ${reportDate}`, 10);
  addDivider();

  // Patient Information Section
  addText('PATIENT INFORMATION', 14, true);
  if (formData.basicDetails.name) {
    addText(`Name: ${formData.basicDetails.name}`);
  }
  addText(`Age: ${formData.basicDetails.age} years`);
  addText(`Sex: ${formData.basicDetails.sex.charAt(0).toUpperCase() + formData.basicDetails.sex.slice(1)}`);
  addText(`Symptom Duration: ${formData.basicDetails.symptomDuration}`);
  addDivider();

  // Risk Assessment Results Section
  addText('RISK ASSESSMENT RESULTS', 14, true);
  
  // Risk percentage with color coding
  const riskColor = results.riskCategory === 'high' ? [220, 38, 38] as [number, number, number] :
                    results.riskCategory === 'moderate' ? [251, 146, 60] as [number, number, number] :
                    [34, 197, 94] as [number, number, number];
  doc.setTextColor(riskColor[0], riskColor[1], riskColor[2]);
  addText(`Risk Level: ${results.riskPercentage}% (${results.riskCategory.toUpperCase()})`, 16, true);
  doc.setTextColor(0, 0, 0);
  
  addText(`Risk Category: ${results.riskCategory.charAt(0).toUpperCase() + results.riskCategory.slice(1)}`);
  addDivider();

  // Reported Symptoms Section
  addText('REPORTED SYMPTOMS', 14, true);
  const reportedSymptoms = getReportedSymptoms(formData.symptoms);
  
  if (reportedSymptoms.length > 0) {
    reportedSymptoms.forEach((symptom) => {
      addText(`• ${symptom.name}`, 11, true);
      addText(`  Severity: ${symptom.severity}/10, Duration: ${symptom.duration} days`, 10);
    });
  } else {
    addText('No symptoms reported');
  }
  addDivider();

  // Contributing Factors Section
  addText('CONTRIBUTING FACTORS', 14, true);
  if (results.contributingSymptoms.length > 0) {
    addText('The following symptoms contributed most to your risk assessment:');
    results.contributingSymptoms.forEach((symptom) => {
      addText(`• ${symptom}`, 11);
    });
  } else {
    addText('No significant contributing factors identified');
  }
  addDivider();

  // Risk Factors Section
  addText('MEDICAL RISK FACTORS', 14, true);
  const riskFactors = getRiskFactorsList(formData.riskFactors);
  if (riskFactors.length > 0) {
    riskFactors.forEach((factor) => {
      addText(`• ${factor}`, 11);
    });
  } else {
    addText('No additional risk factors reported');
  }
  addDivider();

  // MRI Analysis Section (if available)
  if (mriPrediction) {
    addText('MRI ANALYSIS RESULTS', 14, true);
    addText(`Predicted Class: ${mriPrediction.predictedClass.replace(/_/g, ' ').toUpperCase()}`, 12, true);
    addText(`Confidence: ${(mriPrediction.confidence * 100).toFixed(1)}%`);
    
    if (mriPrediction.probabilities) {
      addText('Class Probabilities:', 11, true);
      Object.entries(mriPrediction.probabilities).forEach(([className, probability]) => {
        addText(`  ${className.replace(/_/g, ' ')}: ${(probability * 100).toFixed(1)}%`, 10);
      });
    }
    addDivider();
  }

  // Explanation Section
  addText('ASSESSMENT EXPLANATION', 14, true);
  addText(results.explanation);
  addDivider();

  // Recommendations Section
  addText('MEDICAL RECOMMENDATIONS', 14, true);
  results.recommendations.forEach((recommendation) => {
    addText(`• ${recommendation}`, 11);
  });
  addDivider();

  // Emergency Alert (if applicable)
  if (formData.riskFactors.redFlag) {
    doc.setFillColor(254, 226, 226);
    const alertHeight = 40;
    if (yPosition + alertHeight > pageHeight - margin) {
      doc.addPage();
      yPosition = margin;
    }
    doc.rect(margin, yPosition, contentWidth, alertHeight, 'F');
    doc.setTextColor(153, 27, 27);
    yPosition += 10;
    addText('⚠️ URGENT: SEEK IMMEDIATE MEDICAL ATTENTION', 12, true);
    addText('You reported emergency symptoms that require immediate medical evaluation.', 10);
    doc.setTextColor(0, 0, 0);
    yPosition += 5;
  }

  // Disclaimer Section
  addText('IMPORTANT MEDICAL DISCLAIMER', 14, true);
  doc.setTextColor(100, 100, 100);
  addText('This assessment is for informational purposes only and is not a medical diagnosis.', 10, true);
  addText('This tool provides a preliminary risk estimate based on reported symptoms' + 
         (mriPrediction ? ' and AI-powered MRI analysis' : '') + 
         '. It should never replace professional medical evaluation. Always consult with qualified healthcare providers for proper diagnosis and treatment.', 9);
  
  if (mriPrediction) {
    addText('Note on MRI Analysis: The AI model provides predictions based on image patterns but cannot replace professional radiological interpretation. All MRI results should be reviewed by a qualified radiologist or physician.', 9);
  }
  
  addText('If you are experiencing concerning symptoms, please contact your healthcare provider or seek immediate medical attention if symptoms are severe.', 9);
  doc.setTextColor(0, 0, 0);

  // Footer on all pages
  const totalPages = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Page ${i} of ${totalPages} | Brain Tumor Risk Assessment | Not a Medical Diagnosis`,
      pageWidth / 2,
      pageHeight - 10,
      { align: 'center' }
    );
  }

  // Save the PDF
  const fileName = `Brain_Tumor_Assessment_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(fileName);
};

/**
 * Helper function to extract reported symptoms from symptom data
 */
const getReportedSymptoms = (symptoms: SymptomData): Array<{ name: string; severity: number; duration: number }> => {
  const symptomLabels: Record<string, string> = {
    headache: 'Persistent or severe headache',
    seizures: 'Seizures or convulsions',
    weakness: 'Weakness or numbness in limbs',
    speechDifficulty: 'Speech difficulty',
    visionProblems: 'Vision problems',
    hearingIssues: 'Hearing issues',
    balanceProblems: 'Balance or coordination problems',
    memoryLoss: 'Memory loss or confusion',
    personalityChange: 'Personality or behavior changes',
    nausea: 'Nausea or vomiting',
    dizziness: 'Dizziness',
    hormonalChanges: 'Hormonal changes'
  };

  const reported: Array<{ name: string; severity: number; duration: number }> = [];
  
  Object.entries(symptoms).forEach(([key, value]) => {
    if (value.present) {
      reported.push({
        name: symptomLabels[key] || key,
        severity: value.severity,
        duration: value.duration
      });
    }
  });

  return reported;
};

/**
 * Helper function to get list of reported risk factors
 */
const getRiskFactorsList = (riskFactors: FormData['riskFactors']): string[] => {
  const factors: string[] = [];
  
  if (riskFactors.priorCancer) {
    factors.push('Prior cancer diagnosis');
  }
  if (riskFactors.familyHistory) {
    factors.push('Family history of brain tumors');
  }
  if (riskFactors.immunosuppressed) {
    factors.push('Immunosuppression');
  }
  if (riskFactors.headTrauma) {
    factors.push('History of head trauma');
  }
  if (riskFactors.priorBrainSurgery) {
    factors.push('Prior brain surgery or radiation');
  }
  
  return factors;
};
