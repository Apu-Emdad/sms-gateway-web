import dayjs from 'dayjs';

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
