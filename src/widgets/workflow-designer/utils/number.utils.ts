import {MESSAGES} from '../constants/messages.constants';

const HALF_DIVISOR = 2;

export const formatCountDelta = (fromCount: number, toCount: number): string => {
  const delta = toCount - fromCount;
  const sign = delta >= 0 ? '+' : '';
  return MESSAGES.countDelta(fromCount, toCount, `${sign}${delta}`);
};

export const halve = (value: number): number => value / HALF_DIVISOR;
