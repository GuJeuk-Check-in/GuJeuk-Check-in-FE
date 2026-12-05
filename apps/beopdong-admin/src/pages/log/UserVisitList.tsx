import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { UserVisitListFeature, useCheckOutVisitMutation, useDeleteVisitMutation, useUserVisitList } from '@features/log/visit-list';

const UserVisitList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const pageParam = Number(searchParams.get('page'));
  const page = Number.isInteger(pageParam) && pageParam > 1 ? pageParam - 1 : 0;
  const { data, isLoading, isError, error, errorUpdatedAt, isPlaceholderData, refetch } = useUserVisitList(page);
  const { mutateAsync: deleteVisit } = useDeleteVisitMutation();
  const { mutateAsync: checkOutVisit } = useCheckOutVisitMutation();
  const totalPages = data?.totalPages ?? 0;
  const lastPage = Math.max(totalPages - 1, 0);
  const isOutOfRange = Boolean(data) && !isPlaceholderData && page > lastPage;

  useEffect(() => {
    if (isOutOfRange) setSearchParams({ page: String(lastPage + 1) }, { replace: true });
  }, [isOutOfRange, lastPage, setSearchParams]);

  return (
    <UserVisitListFeature
      visits={data?.visits}
      isLoading={isLoading || isOutOfRange}
      page={page}
      totalPages={totalPages}
      isError={isError}
      error={error}
      failedAt={errorUpdatedAt}
      onPageChange={(nextPage) => {
        setSearchParams({ page: String(nextPage + 1) });
        window.scrollTo({ top: 0 });
      }}
      onRetry={() => void refetch()}
      onDelete={deleteVisit}
      onCheckOut={checkOutVisit}
    />
  );
};

export default UserVisitList;
