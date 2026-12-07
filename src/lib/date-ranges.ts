/**
 * Consistent server-local calendar date range helpers for RevenueEntry ledger aggregations.
 * Week boundaries follow ISO convention: Monday 00:00:00.000 through Sunday 23:59:59.999.
 */

export interface DateRange {
  start: Date;
  end: Date;
}

export interface RevenueDateRanges {
  today: DateRange;
  yesterday: DateRange;
  thisWeek: DateRange;
  lastWeek: DateRange;
  thisMonth: DateRange;
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

export function getRevenueDateRanges(now: Date = new Date()): RevenueDateRanges {
  const todayStart = startOfDay(now);

  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);

  // Monday = 0, Tuesday = 1, ..., Sunday = 6
  const daysSinceMonday = (todayStart.getDay() + 6) % 7;
  const thisWeekStart = new Date(todayStart);
  thisWeekStart.setDate(thisWeekStart.getDate() - daysSinceMonday);

  const lastWeekStart = new Date(thisWeekStart);
  lastWeekStart.setDate(lastWeekStart.getDate() - 7);

  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);

  return {
    today: { start: todayStart, end: now },
    yesterday: { start: yesterdayStart, end: todayStart },
    thisWeek: { start: thisWeekStart, end: now },
    lastWeek: { start: lastWeekStart, end: thisWeekStart },
    thisMonth: { start: thisMonthStart, end: now },
  };
}
