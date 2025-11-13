import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(relativeTime);

export const useDatetime = () => {
  const formatDate = (date: string | Date, format = 'DD/MM/YYYY') => {
    return dayjs(date).format(format);
  };

  const formatDateTime = (
    date: string | Date,
    format = 'DD/MM/YYYY HH:mm:ss'
  ) => {
    return dayjs(date).format(format);
  };

  const fromNow = (date: string | Date) => {
    return dayjs(date).fromNow();
  };

  const toNow = (date: string | Date) => {
    return dayjs(date).toNow();
  };

  const isSameDay = (date1: string | Date, date2: string | Date) => {
    return dayjs(date1).isSame(dayjs(date2), 'day');
  };

  const isToday = (date: string | Date) => {
    return dayjs(date).isSame(dayjs(), 'day');
  };

  const isYesterday = (date: string | Date) => {
    return dayjs(date).isSame(dayjs().subtract(1, 'day'), 'day');
  };

  const getDaysFromNow = (date: string | Date) => {
    return dayjs(date).diff(dayjs(), 'day');
  };

  const addDays = (date: string | Date, days: number) => {
    return dayjs(date).add(days, 'day');
  };

  const subtractDays = (date: string | Date, days: number) => {
    return dayjs(date).subtract(days, 'day');
  };

  const getTimezone = () => {
    return dayjs.tz.guess();
  };

  const convertTimezone = (date: string | Date, tz: string) => {
    return dayjs(date).tz(tz);
  };

  return {
    formatDate,
    formatDateTime,
    fromNow,
    toNow,
    isSameDay,
    isToday,
    isYesterday,
    getDaysFromNow,
    addDays,
    subtractDays,
    getTimezone,
    convertTimezone,
    dayjs,
  };
};
