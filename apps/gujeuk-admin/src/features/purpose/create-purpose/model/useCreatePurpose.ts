import {
  createPurpose,
  createSubPurpose,
  type PurposeFormValues,
} from '@entities/purpose';
import { reservationListKey } from '@entities/reservation';
import { AxiosError } from 'axios';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export const useCreatePurpose = () => {
  const queryClient = useQueryClient();

  return useMutation<void, AxiosError<{ message?: string }>, PurposeFormValues>(
    {
      mutationFn: async ({ purpose, subPurposes }) => {
        if (!subPurposes.length) {
          await createPurpose({ purpose });
          return;
        }

        for (const subPurpose of subPurposes) {
          await createSubPurpose({
            purpose,
            subPurpose: subPurpose.name,
          });
        }
      },

      onSettled: () => {
        queryClient.invalidateQueries({ queryKey: ['purposeList'] });
        queryClient.invalidateQueries({ queryKey: reservationListKey });
      },
    }
  );
};
