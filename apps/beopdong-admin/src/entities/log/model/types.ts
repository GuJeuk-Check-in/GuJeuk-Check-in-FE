export type VisitVariant = 'adult' | 'minor';

export interface CheckOutWindow {
  opensAt: number;
  closesAt: number;
}

export interface UserVisitSummary {
  id: number;
  name: string | null;
  purposes: readonly string[];
  visitDate: string;
  age?: number;
  checkOutWindow?: CheckOutWindow | null;
}

export interface UserVisitDetailRecord {
  id: number;
  name: string | null;
  age: number | null;
  gender: string;
  phone: string;
  visitTime: string;
  purposes: readonly string[];
  visitDate: string;
  visitPurpose?: string | null;
  note?: string | null;
}
