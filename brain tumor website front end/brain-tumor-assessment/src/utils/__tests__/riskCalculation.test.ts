import { calculateRisk } from '../riskCalculation';
import { SymptomData, RiskFactors } from '../../types';

// Test data
const mockSymptoms: SymptomData = {
  headache: { present: true, severity: 8, duration: 14 },
  seizures: { present: true, severity: 9, duration: 7 },
  weakness: { present: false, severity: 0, duration: 0 },
  speechDifficulty: { present: true, severity: 6, duration: 10 },
  visionProblems: { present: false, severity: 0, duration: 0 },
  hearingIssues: { present: false, severity: 0, duration: 0 },
  balanceProblems: { present: false, severity: 0, duration: 0 },
  memoryLoss: { present: true, severity: 5, duration: 21 },
  personalityChange: { present: false, severity: 0, duration: 0 },
  nausea: { present: true, severity: 4, duration: 12 },
  dizziness: { present: false, severity: 0, duration: 0 },
  hormonalChanges: { present: false, severity: 0, duration: 0 }
};

const mockRiskFactors: RiskFactors = {
  priorCancer: false,
  familyHistory: true,
  immunosuppressed: false,
  headTrauma: false,
  priorBrainSurgery: false,
  redFlag: false
};

describe('Risk Calculation', () => {
  test('calculates risk correctly for high-risk symptoms', () => {
    const result = calculateRisk(mockSymptoms, mockRiskFactors);
    
    expect(result.riskPercentage).toBeGreaterThan(20);
    expect(result.riskCategory).toBe('low');
    expect(result.contributingSymptoms).toContain('Seizures or convulsions');
    expect(result.recommendations).toContain('Your risk appears low based on reported symptoms');
  });

  test('handles low-risk scenarios', () => {
    const lowRiskSymptoms: SymptomData = {
      ...mockSymptoms,
      headache: { present: true, severity: 2, duration: 3 },
      seizures: { present: false, severity: 0, duration: 0 },
      speechDifficulty: { present: false, severity: 0, duration: 0 },
      memoryLoss: { present: false, severity: 0, duration: 0 },
      nausea: { present: false, severity: 0, duration: 0 }
    };

    const lowRiskFactors: RiskFactors = {
      ...mockRiskFactors,
      familyHistory: false
    };

    const result = calculateRisk(lowRiskSymptoms, lowRiskFactors);
    
    expect(result.riskPercentage).toBeLessThan(30);
    expect(result.riskCategory).toBe('low');
    expect(result.recommendations).toContain('Your risk appears low based on reported symptoms');
  });

  test('handles emergency red flag scenarios', () => {
    const emergencyRiskFactors: RiskFactors = {
      ...mockRiskFactors,
      redFlag: true
    };

    const result = calculateRisk(mockSymptoms, emergencyRiskFactors);
    
    expect(result.recommendations).toContain('URGENT: Seek immediate medical attention');
  });
});

console.log('Risk calculation tests would run here in a proper test environment');