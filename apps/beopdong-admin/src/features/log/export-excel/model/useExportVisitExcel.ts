import { useMutation } from '@tanstack/react-query';
import { getVisitExcel } from '@entities/log';
import { downloadBlobFile } from '@shared/lib/downloadBlobFile';

export const useExportVisitExcel = () =>
  useMutation<void, Error, string>({
    mutationFn: async (date) => {
      const { blob, fileName } = await getVisitExcel(date);
      downloadBlobFile(blob, fileName);
    },
  });
