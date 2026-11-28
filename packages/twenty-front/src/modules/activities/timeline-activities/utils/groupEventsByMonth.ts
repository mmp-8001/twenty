import { type TimelineActivity } from '@/activities/timeline-activities/types/TimelineActivity';
import { isDefined } from 'twenty-shared/utils';

export type EventGroup<TEvent = TimelineActivity> = {
  month: number;
  year: number;
  items: TEvent[];
};

type JalaliGrouping = { calendar: 'persian'; timeZone: string };

const jalaliMonthOf = (date: Date, timeZone: string) => {
  const parts = new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', {
    year: 'numeric',
    month: 'numeric',
    timeZone,
  }).formatToParts(date);
  const valueOf = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);

  return { year: valueOf('year'), month: valueOf('month') - 1 };
};

export const groupEventsByMonth = <
  TEvent extends Pick<TimelineActivity, 'happensAt'>,
>(
  events: TEvent[],
  jalaliGrouping?: JalaliGrouping,
) => {
  const activityGroups: EventGroup<TEvent>[] = [];

  for (const event of events) {
    const date = new Date(event.happensAt);
    const { year, month } = isDefined(jalaliGrouping)
      ? jalaliMonthOf(date, jalaliGrouping.timeZone)
      : { year: date.getFullYear(), month: date.getMonth() };

    const matchingGroup = activityGroups.find(
      (group) => group.year === year && group.month === month,
    );
    if (isDefined(matchingGroup)) {
      matchingGroup.items.push(event);
    } else {
      activityGroups.push({
        year,
        month,
        items: [event],
      });
    }
  }

  return activityGroups.sort((a, b) => b.year - a.year || b.month - a.month);
};
