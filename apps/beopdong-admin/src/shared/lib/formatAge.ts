export const AGE_PATTERN = /^\d+(?:\.\d+)?(?:\s*세)?$/;

export const AGE_TYPING_PATTERN = /^\d*\.?\d*\s*세?$/;

export const formatAge = (value: string): string => {
  const matched = value.trim().match(/^(\d+)(?:\.\d+)?\s*세?$/);
  return matched ? `${Number(matched[1])}세` : value;
};
