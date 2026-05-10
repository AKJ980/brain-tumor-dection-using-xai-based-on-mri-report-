// Symptom configuration with metadata
export interface SymptomConfig {
  key: keyof import('./index').SymptomData;
  label: string;
  tooltip: string;
  weight: number; // For risk calculation
  category: 'neurological' | 'cognitive' | 'physical' | 'hormonal';
}

// Complete symptom configuration array
export const SYMPTOMS: SymptomConfig[] = [
  {
    key: 'headache',
    label: 'Persistent or severe headache (especially in morning)',
    tooltip: 'Headaches that are worse in the morning, different from usual headaches, or progressively worsening',
    weight: 0.15,
    category: 'neurological'
  },
  {
    key: 'seizures',
    label: 'Seizures or convulsions',
    tooltip: 'New onset seizures, changes in existing seizure patterns, or any unexplained convulsions',
    weight: 0.20,
    category: 'neurological'
  },
  {
    key: 'weakness',
    label: 'Weakness or numbness in limbs or one side of body',
    tooltip: 'Progressive weakness, numbness, or loss of sensation in arms, legs, or one side of the body',
    weight: 0.18,
    category: 'neurological'
  },
  {
    key: 'speechDifficulty',
    label: 'Difficulty speaking or understanding speech',
    tooltip: 'Problems with speech production, slurred speech, or difficulty understanding others',
    weight: 0.16,
    category: 'cognitive'
  },
  {
    key: 'visionProblems',
    label: 'Vision problems (blurred/double/loss)',
    tooltip: 'Blurred vision, double vision, partial vision loss, or other visual disturbances',
    weight: 0.14,
    category: 'neurological'
  },
  {
    key: 'hearingIssues',
    label: 'Hearing issues or ringing in ear',
    tooltip: 'Hearing loss, tinnitus (ringing), or other auditory problems',
    weight: 0.10,
    category: 'neurological'
  },
  {
    key: 'balanceProblems',
    label: 'Balance or coordination problems',
    tooltip: 'Difficulty walking, loss of balance, coordination issues, or frequent falls',
    weight: 0.12,
    category: 'physical'
  },
  {
    key: 'memoryLoss',
    label: 'Memory loss or confusion',
    tooltip: 'Short-term memory problems, confusion, or difficulty concentrating',
    weight: 0.13,
    category: 'cognitive'
  },
  {
    key: 'personalityChange',
    label: 'Personality or behavior change',
    tooltip: 'Unusual mood changes, personality shifts, or behavioral changes noticed by others',
    weight: 0.11,
    category: 'cognitive'
  },
  {
    key: 'nausea',
    label: 'Nausea or vomiting (especially morning)',
    tooltip: 'Persistent nausea, vomiting, especially worse in the morning',
    weight: 0.08,
    category: 'physical'
  },
  {
    key: 'dizziness',
    label: 'Dizziness',
    tooltip: 'Frequent dizziness, lightheadedness, or feeling unsteady',
    weight: 0.09,
    category: 'physical'
  },
  {
    key: 'hormonalChanges',
    label: 'Hormonal changes (fatigue, menstrual changes, lactation)',
    tooltip: 'Unexplained fatigue, menstrual irregularities, or unusual lactation',
    weight: 0.07,
    category: 'hormonal'
  }
];

// Risk factor configuration
export interface RiskFactorConfig {
  key: keyof import('./index').RiskFactors;
  label: string;
  tooltip: string;
  weight: number;
}

export const RISK_FACTORS: RiskFactorConfig[] = [
  {
    key: 'priorCancer',
    label: 'Prior cancer diagnosis',
    tooltip: 'Previous history of any type of cancer',
    weight: 1.3
  },
  {
    key: 'familyHistory',
    label: 'Family history of brain tumor',
    tooltip: 'Close family members (parents, siblings) with brain tumor history',
    weight: 1.2
  },
  {
    key: 'immunosuppressed',
    label: 'Immunosuppression (HIV, transplant, chemotherapy)',
    tooltip: 'Weakened immune system due to medical conditions or treatments',
    weight: 1.15
  },
  {
    key: 'headTrauma',
    label: 'Recent head trauma',
    tooltip: 'Significant head injury within the past year',
    weight: 1.1
  },
  {
    key: 'priorBrainSurgery',
    label: 'Prior brain surgery or radiation exposure',
    tooltip: 'Previous brain surgery or radiation therapy to the head/neck area',
    weight: 1.25
  }
];

// Red flag symptoms that require immediate medical attention
export const RED_FLAG_SYMPTOMS = [
  'Sudden severe headache (worst headache of your life)',
  'Loss of consciousness or fainting',
  'Sudden paralysis or severe weakness',
  'New onset seizure',
  'Sudden severe confusion or disorientation'
];