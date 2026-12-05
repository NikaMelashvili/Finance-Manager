export interface User {
  id: number;
  email: string;
  hasProfilePicture: boolean;
  createdAt: string | null;
}

/** The fields a user enters for one month. */
export interface FinancialRecordInput {
  /** ISO date of the first day of the month, e.g. "2025-03-01". */
  month: string;
  income: number;
  savings: number;
  creditUsage: number;
  loanBalance: number;
  investmentPortfolio: number;
  monthlyEssentials: number;
  monthlyDiscretionary: number;
  age: number;
  creditScore: number;
  riskAppetite: RiskAppetite;
  employmentStatus: EmploymentStatus;
  educationLevel: EducationLevel;
  longTermGoal: LongTermGoal;
}

export interface FinancialRecord extends FinancialRecordInput {
  id: number;
  monthlySpending: number;
  debtToIncomeRatio: number | null;
}

export interface Analysis {
  id: number;
  recommendedDiscretionary: number;
  actualDiscretionary: number;
  monthsAnalysed: number;
  message: string;
  createdAt: string;
}

export interface Option<T extends string> {
  value: T;
  label: string;
}

// These values must match the backend (FinanceOptions.java) and the model (features.py).
export const RISK_APPETITES = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
] as const satisfies readonly Option<string>[];

export const EMPLOYMENT_STATUSES = [
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'self-employed', label: 'Self-employed' },
  { value: 'unemployed', label: 'Unemployed' },
  { value: 'retired', label: 'Retired' },
] as const satisfies readonly Option<string>[];

export const EDUCATION_LEVELS = [
  { value: 'in school', label: 'Still in school' },
  { value: 'high school', label: 'High school' },
  { value: "bachelor's", label: "Bachelor's degree" },
  { value: "master's", label: "Master's degree" },
  { value: 'phd', label: 'PhD' },
] as const satisfies readonly Option<string>[];

export const LONG_TERM_GOALS = [
  { value: 'buy house', label: 'Buy a house' },
  { value: 'retirement', label: 'Retirement' },
  { value: 'travel', label: 'Travel' },
  { value: 'invest more', label: 'Invest more' },
] as const satisfies readonly Option<string>[];

export type RiskAppetite = (typeof RISK_APPETITES)[number]['value'];
export type EmploymentStatus = (typeof EMPLOYMENT_STATUSES)[number]['value'];
export type EducationLevel = (typeof EDUCATION_LEVELS)[number]['value'];
export type LongTermGoal = (typeof LONG_TERM_GOALS)[number]['value'];

export function labelFor(options: readonly Option<string>[], value: string): string {
  return options.find((o) => o.value === value)?.label ?? value;
}
