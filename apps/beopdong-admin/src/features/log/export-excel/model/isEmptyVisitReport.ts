import type { SheetRow } from '@shared/lib/readSheetRows';

const GENDER_LABELS = ['남', '여'];

const isGenderHeader = ({ values }: SheetRow) => GENDER_LABELS.every((label) => values.includes(label));

const toCounts = ({ values }: SheetRow) => values.map(Number).filter((count) => !Number.isNaN(count));

export const isEmptyVisitReport = (rows: readonly SheetRow[]) => {
  const headerIndex = rows.findIndex(isGenderHeader);

  if (headerIndex < 0) return false;

  const countRow = rows[headerIndex + 1];

  if (!countRow) return false;

  const counts = toCounts(countRow);

  return counts.length > 0 && counts.every((count) => count === 0);
};
