import 'twenty-ui/style.css';
import 'twenty-ui/theme-dark.css';
import 'twenty-ui/theme-light.css';

import { type CSSProperties, type ReactNode, useEffect, useState } from 'react';
import { CoreApiClient } from 'twenty-client-sdk/core';
import { RestApiClient } from 'twenty-client-sdk/rest';
import { defineFrontComponent } from 'twenty-sdk/define';
import {
  AppPath,
  enqueueSnackbar,
  msg,
  openSidePanelPage,
  useColorScheme,
  useTranslate,
} from 'twenty-sdk/front-component';
import { DatePicker, NumberStepper } from 'twenty-ui/components/input';
import { IconCalendarEvent, IconCalendarX } from 'twenty-ui/icon';
import { Button, Checkbox, Input } from 'twenty-ui/primitives/input';
import { Popover } from 'twenty-ui/primitives/surfaces';
import { THEME_DARK, THEME_LIGHT, ThemeProvider } from 'twenty-ui/theme';

import { type RefusalCode } from 'src/constants/refusal-codes.constant';
import { CREATE_CAMPAIGN_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';
import { closeFormPanel, showServerError } from 'src/front-components/utils/server-error.util';
import { jalaliPartsOf } from 'src/utils/jalali.util';
import { startOfTehranDate, tehranDateOf } from 'src/utils/tehran-day.util';

type Option = { id: string; name: string };

const ERROR_MESSAGES: Partial<Record<RefusalCode, ReturnType<typeof msg>>> = {
  STAFF_ONLY: msg('Only a Supervisor or Full Admin can do this.'),
  INVALID_BODY: msg('Enter a name, a start date, an end date on or after it, and a cool-down of 0 or more days.'),
  NOT_ALLOWED: msg('An agent or code is no longer available. Reopen the form and try again.'),
};

// The picker shows Jalali months but reads and writes Gregorian ISO days, the form the route stores.
// Sunday first, as the picker indexes them; its default long names do not fit the side panel.
const PERSIAN_WEEKDAY_LABELS = ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش'] as const;

const jalaliMonthOf = (isoDate: string) => {
  const { year, month } = jalaliPartsOf(startOfTehranDate(isoDate));

  return `${year}-${String(month).padStart(2, '0')}`;
};

const nodesOf = (result: unknown, collection: string) =>
  ((result as Record<string, { edges?: { node: Option }[] } | undefined>)[collection]?.edges ?? []).map(
    ({ node }) => node,
  );

const toggle = (ids: string[], id: string) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]);

const styles: Record<string, CSSProperties> = {
  container: {
    fontFamily: 'var(--t-font-family)',
    fontSize: 'var(--t-font-size-sm)',
    color: 'var(--t-font-color-primary)',
    background: 'var(--t-background-primary)',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    boxSizing: 'border-box',
  },
  body: { flex: 1, overflowY: 'auto', padding: 'var(--t-spacing-4)', display: 'flex', flexDirection: 'column' },
  title: { margin: 0, paddingBottom: 'var(--t-spacing-4)', fontSize: 'var(--t-font-size-lg)', fontWeight: 'var(--t-font-weight-semi-bold)' },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--t-spacing-2)',
    padding: 'var(--t-spacing-4) 0',
    borderTop: '1px solid var(--t-border-color-light)',
  },
  label: { fontWeight: 'var(--t-font-weight-semi-bold)' },
  required: { color: 'var(--t-color-red)' },
  optional: { color: 'var(--t-font-color-tertiary)', fontWeight: 'var(--t-font-weight-regular)' },
  hint: { color: 'var(--t-font-color-tertiary)', fontSize: 'var(--t-font-size-xs)' },
  wrap: { display: 'flex', flexWrap: 'wrap', gap: 'var(--t-spacing-2)' },
  pill: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 'var(--t-spacing-2)',
    padding: 'var(--t-spacing-2) var(--t-spacing-3)',
    border: '1px solid var(--t-border-color-medium)',
    borderRadius: 'var(--t-border-radius-pill)',
    cursor: 'pointer',
  },
  pillChecked: { borderColor: 'var(--t-color-blue)', background: 'var(--t-accent-quaternary)' },
  clearRow: { borderTop: '1px solid var(--t-border-color-light)', padding: 'var(--t-spacing-1)' },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: 'var(--t-spacing-2)',
    padding: 'var(--t-spacing-3)',
    borderTop: '1px solid var(--t-border-color-light)',
  },
};

const SectionLabel = ({ children, required, note }: { children: ReactNode; required?: boolean; note?: string }) => (
  <div style={styles.label}>
    {children}
    {required && <span style={styles.required}> *</span>}
    {note !== undefined && <span style={styles.optional}> {note}</span>}
  </div>
);

const CheckPill = ({ checked, onToggle, children }: { checked: boolean; onToggle: () => void; children: ReactNode }) => (
  <label style={{ ...styles.pill, ...(checked ? styles.pillChecked : {}) }}>
    <Checkbox checked={checked} onCheckedChange={onToggle} />
    {children}
  </label>
);

const formatJalaliDate = (isoDate: string, locale: string) =>
  new Intl.DateTimeFormat(`${locale === 'fa-IR' ? 'fa-IR' : 'en'}-u-ca-persian`, {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${isoDate}T12:00:00Z`));

type DateFieldProps = {
  value: string | null;
  onChange: (value: string | null) => void;
  placeholder: string;
  clearable?: boolean;
};

// Twenty's own date field lives in twenty-front; this is the same shape from twenty-ui parts: a field that opens the calendar.
const DateField = ({ value, onChange, placeholder, clearable }: DateFieldProps) => {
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

const CreateCampaign = () => {
  const { t } = useTranslate();
  const colorScheme = useColorScheme();
  const [agents, setAgents] = useState<Option[]>([]);
  const [codes, setCodes] = useState<Option[]>([]);
  const [name, setName] = useState('');
  const [startsAt, setStartsAt] = useState(() => tehranDateOf(new Date()));
  const [endsAt, setEndsAt] = useState<string | null>(null);
  const [cooldownDays, setCooldownDays] = useState<number | null>(30);
  const [agentIds, setAgentIds] = useState<string[]>([]);
  const [codeIds, setCodeIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    new CoreApiClient()
      .query({
        agents: { __args: { filter: { isActive: { eq: true } } }, edges: { node: { id: true, name: true } } },
        discountCodes: {
          __args: { filter: { and: [{ isActive: { eq: true } }, { expiresAt: { gt: new Date().toISOString() } }] } },
          edges: { node: { id: true, name: true } },
        },
      })
      .then((result: unknown) => {
        setAgents(nodesOf(result, 'agents'));
        setCodes(nodesOf(result, 'discountCodes'));
      });
  }, []);

  const startDate = startsAt;
  const endDate = endsAt ?? '';
  const endBeforeStart = endsAt !== null && endsAt < startsAt;
  const valid = name.trim() !== '' && cooldownDays !== null && cooldownDays >= 0 && !endBeforeStart;

  const submit = async () => {
    setSubmitting(true);

    try {
      const { campaignId } = await new RestApiClient().post<{ campaignId: string }>('/s/campaigns/create', {
        name,
        startsAt: startDate,
        endsAt: endDate,
        cooldownDays,
        agentIds,
        codeIds,
      });

      await enqueueSnackbar({ message: t(msg('Campaign created.')), variant: 'success' });
      openSidePanelPage({ to: AppPath.RecordShowPage, params: { objectNameSingular: 'campaign', objectRecordId: campaignId } });
    } catch (error) {
      await showServerError(error, ERROR_MESSAGES, t, msg('Something went wrong.'));
      setSubmitting(false);
    }
  };

  const checklist = (options: Option[], selected: string[], onToggle: (id: string) => void, empty: string) =>
    options.length === 0 ? (
      <div style={styles.hint}>{empty}</div>
    ) : (
      <div style={styles.wrap}>
        {options.map((option) => (
          <CheckPill key={option.id} checked={selected.includes(option.id)} onToggle={() => onToggle(option.id)}>
            {option.name}
          </CheckPill>
        ))}
      </div>
    );

  return (
    <ThemeProvider colorScheme={colorScheme} theme={colorScheme === 'dark' ? THEME_DARK : THEME_LIGHT}>
      <div style={styles.container}>
        <div style={styles.body}>
          <h2 style={styles.title}>{t(msg('New campaign'))}</h2>

          <div style={styles.section}>
            <SectionLabel required>{t(msg('Campaign name'))}</SectionLabel>
            <Input value={name} onValueChange={setName} aria-label={t(msg('Campaign name'))} />
          </div>

          <div style={styles.section}>
            <SectionLabel required>{t(msg('Start'))}</SectionLabel>
            <DateField value={startsAt} onChange={(date) => setStartsAt(date ?? startsAt)} placeholder={t(msg('Choose a date'))} />
          </div>

          <div style={styles.section}>
            <SectionLabel note={t(msg('(optional)'))}>{t(msg('End'))}</SectionLabel>
            <DateField value={endsAt} onChange={setEndsAt} placeholder={t(msg('No end date'))} clearable />
            {endBeforeStart && <div style={styles.hint}>{t(msg('The end must be on or after the start.'))}</div>}
          </div>

          <div style={styles.section}>
            <SectionLabel required>{t(msg('Cool-down for expired contacts (days)'))}</SectionLabel>
            <NumberStepper
              value={cooldownDays}
              onValueChange={setCooldownDays}
              min={0}
              aria-label={t(msg('Cool-down for expired contacts (days)'))}
            />
          </div>

          <div style={styles.section}>
            <SectionLabel note={t(msg('choose any'))}>{t(msg('Agents'))}</SectionLabel>
            {checklist(agents, agentIds, (id) => setAgentIds(toggle(agentIds, id)), t(msg('No active agents.')))}
          </div>

          <div style={styles.section}>
            <SectionLabel note={t(msg('choose any'))}>{t(msg('Allowed codes'))}</SectionLabel>
            {checklist(codes, codeIds, (id) => setCodeIds(toggle(codeIds, id)), t(msg('No active codes.')))}
            <div style={styles.hint}>{t(msg('Only codes a Full Admin created.'))}</div>
          </div>

          <div style={styles.section}>
            <div style={styles.hint}>{t(msg('Add contacts afterwards from the People page: filter, select, then Add to campaign.'))}</div>
          </div>
        </div>

        <div style={styles.footer}>
          <Button variant="outline" color="neutral" onClick={closeFormPanel} disabled={submitting}>
            {t(msg('Cancel'))}
          </Button>
          <Button variant="solid" color="accent" onClick={submit} disabled={!valid} loading={submitting}>
            {t(msg('Save'))}
          </Button>
        </div>
      </div>
    </ThemeProvider>
  );
};

export default defineFrontComponent({
  universalIdentifier: CREATE_CAMPAIGN_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: 'create-campaign',
  description: 'Side-panel form that creates a campaign with its agents and codes.',
  component: CreateCampaign,
});
