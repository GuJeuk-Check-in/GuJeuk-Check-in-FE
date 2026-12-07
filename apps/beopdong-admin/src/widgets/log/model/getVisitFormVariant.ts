import { isAdultAge } from '@entities/log';
import { AGE_TYPING_PATTERN } from '@shared/lib/formatAge';
import type { VisitFormVariant } from './visitForm';

export const getVisitFormVariant = (age: string | null): VisitFormVariant => {
  if (age === null) return 'adult';

  const trimmed = age.trim();
  const integerPart = trimmed.match(/^\d+/)?.[0];

  if (!integerPart || !AGE_TYPING_PATTERN.test(trimmed)) return 'minor';
  return isAdultAge(Number.parseInt(integerPart, 10)) ? 'adult' : 'minor';
};
