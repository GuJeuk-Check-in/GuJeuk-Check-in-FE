import { useMutation } from '@tanstack/react-query';
import { getVisitExcel, type VisitExcelRequest } from '@entities/log';

import { assertExportHasData } from '@shared/lib/assertExportHasData';
import { downloadBlobFile } from '@shared/lib/downloadBlobFile';

import { isEmptyVisitReport } from './isEmptyVisitReport';

export const useExportVisitExcel = () =>
  useMutation<void, Error, VisitExcelRequest>({
    mutationFn: async (request) => {
      const { blob, fileName } = await getVisitExcel(request);

      const download = () => downloadBlobFile(blob, fileName);

      await assertExportHasData(blob, isEmptyVisitReport, download);
      download();
    },
  });
