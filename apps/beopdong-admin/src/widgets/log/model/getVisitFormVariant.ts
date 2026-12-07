import { isAdultAge } from '@entities/log';
import { AGE_PATTERN } from '@shared/lib/formatAge';
import type { VisitFormVariant } from './visitForm';

export const getVisitFormVariant = (age: string | null): VisitFormVariant => {
  if (age === null) return 'adult';

  if (!AGE_PATTERN.test(age.trim())) return 'minor';
  return isAdultAge(Number.parseInt(age, 10)) ? 'adult' : 'minor';
};
