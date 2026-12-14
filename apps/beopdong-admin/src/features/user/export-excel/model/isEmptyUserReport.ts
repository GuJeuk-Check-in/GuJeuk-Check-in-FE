import type { SheetRow } from '@shared/lib/readSheetRows';

const HEADER_END_ROW = 3;

export const isEmptyUserReport = (rows: readonly SheetRow[]) =>
  rows.every(({ row, values }) => row <= HEADER_END_ROW || values.length === 0);
