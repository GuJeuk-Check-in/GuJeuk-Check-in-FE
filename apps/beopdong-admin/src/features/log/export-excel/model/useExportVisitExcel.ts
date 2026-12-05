import { useMutation } from '@tanstack/react-query';
import { getVisitExcel, type VisitExcelRequest } from '@entities/log';
import { downloadBlobFile } from '@shared/lib/downloadBlobFile';

export const useExportVisitExcel = () =>
  useMutation<void, Error, VisitExcelRequest>({
    mutationFn: async (request) => {
      const { blob, fileName } = await getVisitExcel(request);
      downloadBlobFile(blob, fileName);
    },
  });
