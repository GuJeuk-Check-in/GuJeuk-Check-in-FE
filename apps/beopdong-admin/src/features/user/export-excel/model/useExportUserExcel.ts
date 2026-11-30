import { useMutation } from '@tanstack/react-query';
import { getUserExcel } from '@entities/user';
import { downloadBlobFile } from '@shared/lib/downloadBlobFile';

export const useExportUserExcel = () =>
  useMutation<void, Error, string>({
    mutationFn: async (yearMonth) => {
      const { blob, fileName } = await getUserExcel(yearMonth);
      downloadBlobFile(blob, fileName);
    },
  });
