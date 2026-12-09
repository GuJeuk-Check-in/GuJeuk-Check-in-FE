import type { ChangeEvent } from 'react';
import styled from '@emotion/styled';
import { IoMdPerson } from 'react-icons/io';
import { MdOutlineAccessTime } from 'react-icons/md';
import { TbTargetArrow } from 'react-icons/tb';

import {
  DetailInput,
  formatDateKoreanPadded,
  formatDateToISOString,
  SelectOption,
  TimePickerField,
  VisitDatePicker,
} from '@center/ui/form';

import { toHourMinute, toHourMinuteSecond } from '@shared/lib/formatTime';
import { CalendarIcon, SeatIcon } from '@shared/ui/icons';
import { RetryNotice } from '@shared/ui/RetryNotice';

import { getHeadcountError, toHeadcountValue } from '../lib/headcount';
import type { UsageHistoryDetail, UsageHistoryDetailPatch } from '../model/types';
import { UsageSeatChips } from './UsageSeatChips';

export type UsageTimeField = 'startTime' | 'endTime';

type DetailChangeEvent = ChangeEvent<HTMLInputElement | HTMLSelectElement>;

interface UsageHistoryDetailFieldsProps {
  readonly detail: UsageHistoryDetail;
  readonly isEditing: boolean;
  readonly onChange: (patch: UsageHistoryDetailPatch) => void;
  readonly countText: string | null;
  readonly onCountTextChange: (countText: string) => void;
  readonly openField: UsageTimeField | null;
  readonly onOpenFieldChange: (field: UsageTimeField | null) => void;
  readonly disabledSeats?: readonly number[];
  readonly savedSeat?: number;
  readonly isSeatsError?: boolean;
  readonly isSeatsRetrying?: boolean;
  readonly onRetrySeats?: () => void;
}

const SEAT_COUNT = 10;

const EMPTY_PLACEHOLDER = ' ';
const SKELETON_TIME_LABELS = ['시작 시간', '종료 시간'];

const formatPickedDate = (date: Date) => formatDateKoreanPadded(formatDateToISOString(date));

const getSavedCountText = (detail: UsageHistoryDetail) => {
  if (detail.kind !== 'group' || !detail.count) return '';

  return String(detail.count);
};

const ignoreChange = () => undefined;

export const UsageHistoryDetailFields = ({
  detail,
  isEditing,
  onChange,
  countText,
  onCountTextChange,
  openField,
  onOpenFieldChange,
  disabledSeats,
  savedSeat,
  isSeatsError = false,
  isSeatsRetrying = false,
  onRetrySeats = ignoreChange,
}: UsageHistoryDetailFieldsProps) => {
  const savedCountText = getSavedCountText(detail);
  const editingCountText = countText ?? savedCountText;

  const countValue = isEditing ? editingCountText : savedCountText;
  const countError = isEditing ? getHeadcountError(editingCountText) : '';

  const handleNameChange = (event: DetailChangeEvent) => {
    onChange({ name: event.target.value });
  };

  const handleCountChange = (event: DetailChangeEvent) => {
    const { value } = event.target;

    onCountTextChange(value);
    onChange({ count: toHeadcountValue(value) });
  };

  const handlePurposeChange = (event: DetailChangeEvent) => {
    onChange({ usePurpose: event.target.value });
  };

  const handleSeatSelect = (seat: number) => {
    onChange({ seat });
  };

  const handleVisitDateChange = (visitDate: string) => {
    onChange({ visitDate });
  };

  const renderCountField = () => {
    if (detail.kind !== 'group') return null;

    return (
      <DetailInput
        label="인원"
        value={countValue}
        placeholder="인원을 입력해주세요"
        icon={<IoMdPerson />}
        inputMode="numeric"
        isEditable={isEditing}
        onChange={handleCountChange}
        errorMessage={countError}
      />
    );
  };

  const renderPurposeField = () => {
    if (detail.kind !== 'pc') return null;

    return (
      <DetailInput
        label="사용 목적"
        value={detail.usePurpose}
        icon={<TbTargetArrow />}
        isEditable={isEditing}
        onChange={handlePurposeChange}
      />
    );
  };

  const renderTimeField = (field: UsageTimeField, label: string) => {
    const handleTimeChange = (time: string) => {
      onChange({ [field]: toHourMinuteSecond(time) });
    };

    const handleOpenChange = (open: boolean) => {
      onOpenFieldChange(open ? field : null);
    };

    return (
      <TimePickerField
        label={label}
        panelTitle={label}
        value={toHourMinute(detail[field])}
        disabled={!isEditing}
        onChange={handleTimeChange}
        open={openField === field}
        onOpenChange={handleOpenChange}
      />
    );
  };

  const renderSeatField = () => {
    if (detail.kind !== 'pc') return null;

    if (!isEditing) {
      return <DetailInput label="좌석" value={`${detail.seat}번`} icon={<SeatIcon />} />;
    }

    return (
      <>
        <UsageSeatChips
          seatCount={SEAT_COUNT}
          selected={detail.seat}
          disabledSeats={disabledSeats}
          savedSeat={savedSeat}
          onSelect={handleSeatSelect}
        />
        {isSeatsError && (
          <RetryNotice
            message="좌석 정보를 불러오지 못했습니다."
            isRetrying={isSeatsRetrying}
            onRetry={onRetrySeats}
          />
        )}
      </>
    );
  };

  const renderVisitDateField = () => {
    if (!isEditing) {
      return (
        <DetailInput label="방문날짜" value={formatDateKoreanPadded(detail.visitDate)} icon={<CalendarIcon />} />
      );
    }

    return (
      <VisitDatePicker
        maxDate={new Date()}
        label="방문날짜"
        value={detail.visitDate}
        icon={<CalendarIcon />}
        variant="wide"
        formatValue={formatPickedDate}
        onChange={handleVisitDateChange}
      />
    );
  };

  return (
    <Fields>
      <DetailInput
        label="이름"
        value={detail.name}
        icon={<IoMdPerson />}
        isEditable={isEditing}
        onChange={handleNameChange}
      />

      {renderCountField()}

      {renderPurposeField()}

      {renderTimeField('startTime', '시작 시간')}

      {renderTimeField('endTime', '종료 시간')}

      {renderSeatField()}

      {renderVisitDateField()}
    </Fields>
  );
};

export const UsageHistoryDetailFieldsSkeleton = () => (
  <Fields>
    <DetailInput label="이름" value="" icon={<IoMdPerson />} />

    <DetailInput label="인원" value="" icon={<IoMdPerson />} />

    {SKELETON_TIME_LABELS.map((label) => (
      <SelectOption
        key={label}
        label={label}
        value=""
        placeholder={EMPTY_PLACEHOLDER}
        options={[]}
        icon={<MdOutlineAccessTime />}
        onChange={ignoreChange}
      />
    ))}

    <SelectOption
      label="방문날짜"
      value=""
      placeholder={EMPTY_PLACEHOLDER}
      options={[]}
      icon={<CalendarIcon />}
      onChange={ignoreChange}
    />
  </Fields>
);

const Fields = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  min-width: 0;
`;
