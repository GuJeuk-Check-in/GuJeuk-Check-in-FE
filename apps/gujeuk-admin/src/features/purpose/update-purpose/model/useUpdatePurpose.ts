import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import {
  createSubPurpose,
  deleteSubPurpose,
  purposeList,
  updatePurpose,
  updatePurposeDescription,
  updateSubPurpose,
  type PurposeFormValues,
  type SubPurpose,
} from '@entities/purpose';
import { reservationListKey } from '@entities/reservation';

type UpdatePurposeVariables = PurposeFormValues & {
  id: number;
  originalPurpose: string;
  originalDescription: string;
  originalSubPurposes: SubPurpose[];
  onProgress: (progress: UpdatePurposeProgress) => void;
};

export type UpdatePurposeProgress =
  | { type: 'sub-purpose-created'; key: string; id: number; name: string }
  | { type: 'sub-purpose-updated'; id: number; name: string }
  | { type: 'sub-purpose-deleted'; id: number }
  | { type: 'purpose-updated'; purpose: string }
  | { type: 'description-updated'; description: string };

export const useUpdatePurpose = () => {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    AxiosError<{ message?: string }>,
    UpdatePurposeVariables
  >({
    mutationFn: async ({
      id,
      purpose,
      description,
      subPurposes,
      originalPurpose,
      originalDescription,
      originalSubPurposes,
      onProgress,
    }) => {
      const keptIds = new Set(
        subPurposes
          .map((item) => item.serverId)
          .filter((serverId): serverId is number => serverId !== undefined)
      );

      for (const origin of originalSubPurposes) {
        if (!keptIds.has(origin.id)) {
          await deleteSubPurpose(origin.id);
          onProgress({ type: 'sub-purpose-deleted', id: origin.id });
        }
      }

      for (const item of subPurposes) {
        const { serverId } = item;
        if (serverId === undefined) continue;

        const origin = originalSubPurposes.find(({ id }) => id === serverId);
        if (origin && origin.name === item.name) continue;

        await updateSubPurpose(serverId, { subPurpose: item.name });
        onProgress({
          type: 'sub-purpose-updated',
          id: serverId,
          name: item.name,
        });
      }

      for (const item of subPurposes) {
        if (item.serverId !== undefined) continue;

        let createdSubPurpose = (await purposeList())
          .find(({ id: listedPurposeId }) => listedPurposeId === id)
          ?.subPurposes.find(({ name }) => name === item.name);

        if (!createdSubPurpose) {
          await createSubPurpose({
            purpose: originalPurpose,
            subPurpose: item.name,
          });

          const updatedPurposeList = await purposeList();
          createdSubPurpose = updatedPurposeList
            .find(({ id: listedPurposeId }) => listedPurposeId === id)
            ?.subPurposes.find(({ name }) => name === item.name); 
        }

        if (!createdSubPurpose) {
          throw new Error(
            `추가한 하위 방문 목적을 찾지 못했어요: ${item.name}`,
          );
        }

        onProgress({
          type: 'sub-purpose-created',
          key: item.key,
          id: createdSubPurpose.id,
          name: item.name,
        });
      }

      await updatePurpose(id, { purpose });
      onProgress({ type: 'purpose-updated', purpose });

      if (description !== originalDescription) {
        await updatePurposeDescription(id, { description: description || null });
        onProgress({ type: 'description-updated', description });
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['purposeList'] });
      queryClient.invalidateQueries({ queryKey: reservationListKey });
    },
  });
};
