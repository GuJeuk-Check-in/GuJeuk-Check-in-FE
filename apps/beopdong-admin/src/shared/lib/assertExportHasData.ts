import { readSheetRows, type SheetRow } from './readSheetRows';

export class NoExportDataError extends Error {
  constructor(readonly download: () => void) {
    super();
  }
}

export const assertExportHasData = async (
  blob: Blob,
  isEmpty: (rows: readonly SheetRow[]) => boolean,
  download: () => void,
) => {
  const rows = await readSheetRows(blob).catch(() => null);

  if (rows && isEmpty(rows)) throw new NoExportDataError(download);
};
