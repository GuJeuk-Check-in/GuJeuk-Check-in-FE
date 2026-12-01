export type VisitVariant = 'adult' | 'minor';

export interface UserVisitSummary {
  id: number;
  name: string | null;
  purposes: readonly string[];
  visitDate: string;
  age?: number;
  checkOutDeadline?: number | null;
}

export interface UserVisitDetailRecord {
  id: number;
  name: string | null;
  age: number;
  gender: string;
  phone: string;
  visitTime: string;
  purposes: readonly string[];
  visitDate: string;
  visitPurpose?: string | null;
  note?: string | null;
}
