import { type CSSProperties, useState } from 'react';
import { msg, useTranslate } from 'twenty-sdk/front-component';
import { DatePicker } from 'twenty-ui/components/input';
import { IconCalendarEvent, IconCalendarX } from 'twenty-ui/icon';
import { Button } from 'twenty-ui/primitives/input';
import { Popover } from 'twenty-ui/primitives/surfaces';

import { jalaliPartsOf } from 'src/utils/jalali.util';
import { startOfTehranDate, tehranDateOf } from 'src/utils/tehran-day.util';

// The picker shows Jalali months but reads and writes Gregorian ISO days, the form the route stores.
// Sunday first, as the picker indexes them; its default long names do not fit the side panel.
const PERSIAN_WEEKDAY_LABELS = ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش'] as const;

const jalaliMonthOf = (isoDate: string) => {
  const { year, month } = jalaliPartsOf(startOfTehranDate(isoDate));

  return `${year}-${String(month).padStart(2, '0')}`;
};

const formatJalaliDate = (isoDate: string, locale: string) =>
  new Intl.DateTimeFormat(`${locale === 'fa-IR' ? 'fa-IR' : 'en'}-u-ca-persian`, {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${isoDate}T12:00:00Z`));

const styles: Record<string, CSSProperties> = {
  clearRow: { borderTop: '1px solid var(--t-border-color-light)', padding: 'var(--t-spacing-1)' },
};

type DateFieldProps = {
  value: string | null;
  onChange: (value: string | null) => void;
  placeholder: string;
  clearable?: boolean;
};

// Twenty's own date field lives in twenty-front; this is the same shape from twenty-ui parts: a field that opens the calendar.
export const DateField = ({ value, onChange, placeholder, clearable }: DateFieldProps) => {
  const { t, locale } = useTranslate();
  const [open, setOpen] = useState(false);
  const [viewedMonth, setViewedMonth] = useState(() => jalaliMonthOf(value ?? tehranDateOf(new Date())));
  const pick = (next: string | null) => {
    onChange(next);
    setOpen(false);
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        render={
          <Button variant="outline" color="neutral" fullWidth startIcon={<IconCalendarEvent size={16} />}>
            {value === null ? placeholder : formatJalaliDate(value, locale)}
          </Button>
        }
      />
      <Popover.Portal>
        <Popover.Positioner sideOffset={4} align="start">
          <Popover.Popup>
            <DatePicker
              aria-label={t(msg('Choose a date'))}
              calendar="persian"
              value={value}
              onValueChange={(date) => onChange(date)}
              onValueSelect={pick}
              viewedMonth={viewedMonth}
              onViewedMonthChange={setViewedMonth}
              weekStart={6}
              locale={locale}
              weekdayLabels={locale === 'fa-IR' ? PERSIAN_WEEKDAY_LABELS : undefined}
              previousMonthLabel={t(msg('Previous'))}
              nextMonthLabel={t(msg('Next'))}
              monthLabel={t(msg('Month'))}
              yearLabel={t(msg('Year'))}
            />
            {clearable && value !== null && (
              <div style={styles.clearRow}>
                <Button variant="ghost" color="neutral" fullWidth startIcon={<IconCalendarX size={16} />} onClick={() => pick(null)}>
                  {t(msg('Clear'))}
                </Button>
              </div>
            )}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
};
