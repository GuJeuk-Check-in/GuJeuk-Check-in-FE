export const ADULT_AGE = 20;

export const ADULT_AGE_LABEL = '성인';

export const isAdultAge = (age: number | null) => age === null || age >= ADULT_AGE;

export const isAdultAgeLabel = (age: string) => age === ADULT_AGE_LABEL;

export const parseAgeInput = (age: string): number | null =>
  isAdultAgeLabel(age) ? null : Number.parseInt(age, 10);
