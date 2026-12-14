import { useMutation } from '@tanstack/react-query';
import { getUserExcel } from '@entities/user';

import { assertExportHasData } from '@shared/lib/assertExportHasData';
import { downloadBlobFile } from '@shared/lib/downloadBlobFile';

import { isEmptyUserReport } from './isEmptyUserReport';

export const useExportUserExcel = () =>
  useMutation<void, Error, string>({
    mutationFn: async (yearMonth) => {
      const { blob, fileName } = await getUserExcel(yearMonth);

      const download = () => downloadBlobFile(blob, fileName);

      await assertExportHasData(blob, isEmptyUserReport, download);
      download();
    },
  });
