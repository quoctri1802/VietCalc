export type InputType = 'radio' | 'number' | 'boolean' | 'select';

export interface CalculatorOption {
  label: string;
  value: number | string;
  description?: string;
}

export interface CalculatorInput {
  id: string;
  label: string;
  type: InputType;
  options?: CalculatorOption[];
  unit?: string;
  defaultValue?: any;
  placeholder?: string;
  helpText?: string;
}

export interface Calculator {
  id: string;
  name: string;
  shortName: string;
  category: string;
  specialty: string[];
  description: string;
  whenToUse: string;
  pearls: string[];
  formula: string;
  references: string[];
  inputs: CalculatorInput[];
  calculate: (values: Record<string, any>) => {
    score: number | string;
    interpretation: string;
    recommendation?: string;
    colorClass?: string;
    riskValue?: number; // For charts (0-100)
  };
  maxScore?: number;
  creator?: string;
  contributor?: string;
}
