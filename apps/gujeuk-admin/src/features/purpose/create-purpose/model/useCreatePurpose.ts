import {
  createPurpose,
  createSubPurpose,
  purposeList,
  updatePurposeDescription,
  type PurposeFormValues,
} from '@entities/purpose';
import { reservationListKey } from '@entities/reservation';
import { AxiosError } from 'axios';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export const useCreatePurpose = () => {
  const queryClient = useQueryClient();

  return useMutation<void, AxiosError<{ message?: string }>, PurposeFormValues>(
    {
      mutationFn: async ({ purpose, description, subPurposes }) => {
        if (!subPurposes.length) {
          await createPurpose({ purpose });
        }

        // 하위 목적 API가 없는 상위 목적은 같이 만든다
        for (const subPurpose of subPurposes) {
          await createSubPurpose({
            purpose,
            subPurpose: subPurpose.name,
          });
        }

        if (!description) return;

        // 생성 API가 ID를 돌려주지 않아, 기관 안에서 겹치지 않는 이름으로 찾는다
        const created = (await purposeList()).find(
          (item) => item.purpose === purpose
        );
        if (!created) throw new Error('추가한 방문 목적을 찾지 못해 설명을 저장하지 못했어요.');

        await updatePurposeDescription(created.id, { description });
      },

      onSettled: () => {
        queryClient.invalidateQueries({ queryKey: ['purposeList'] });
        queryClient.invalidateQueries({ queryKey: reservationListKey });
      },
    }
  );
};
