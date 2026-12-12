import dayjs from 'dayjs';

/** money is stored in minor units: 35 is 0.35 */
export const formatMoney = (minor: number): string => {
  return (minor / 100).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export const formatTime = (value: string | Date): string => {
  return dayjs(value).format('HH:mm:ss.SSS');
};

export const formatDateTime = (value: string | Date): string => {
  return dayjs(value).format('DD MMM, HH:mm:ss');
};
