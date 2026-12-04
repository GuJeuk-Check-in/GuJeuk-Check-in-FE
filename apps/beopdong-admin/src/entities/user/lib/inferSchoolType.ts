import type { SchoolType } from '../model/types';

const SCHOOL_TYPE_BY_SUFFIX: readonly (readonly [string, SchoolType])[] = [
  ['초등학교', 'ELEMENTARY'],
  ['중학교', 'MIDDLE'],
  ['고등학교', 'HIGH'],
];

export const inferSchoolType = (schoolName: string): SchoolType | null =>
  SCHOOL_TYPE_BY_SUFFIX.find(([suffix]) => schoolName.trim().endsWith(suffix))?.[1] ?? null;
