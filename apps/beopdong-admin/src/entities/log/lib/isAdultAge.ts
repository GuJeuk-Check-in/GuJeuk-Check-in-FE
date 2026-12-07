export const ADULT_AGE = 20;

export const ADULT_AGE_LABEL = '성인';

export const isAdultAge = (age: number | null) => age === null || age >= ADULT_AGE;
