import type { ChangeEvent, KeyboardEvent } from 'react';

import { formatPhone } from '@center/ui/form';

import { getPhoneError } from './phoneError';

const PHONE_PLACEHOLDER = '연락처를 입력해주세요 ex) 010-1234-5678';

export const getPhoneFieldProps = (
  value: string,
  onChange: (phone: string) => void,
  isEditable = true,
) => {
  const errorMessage = isEditable ? getPhoneError(value) : '';
  const placeholder = isEditable ? PHONE_PLACEHOLDER : undefined;

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    onChange(event.target.value);
  };

  const handleFormat = () => {
    if (!isEditable) return;

    onChange(formatPhone(value));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return;

    handleFormat();
  };

  return {
    value,
    type: 'tel',
    isEditable,
    placeholder,
    errorMessage,
    onChange: handleChange,
    onKeyDown: handleKeyDown,
    onBlur: handleFormat,
  };
};
