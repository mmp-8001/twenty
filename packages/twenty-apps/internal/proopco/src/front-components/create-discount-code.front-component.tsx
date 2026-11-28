import 'twenty-ui/style.css';
import 'twenty-ui/theme-dark.css';
import 'twenty-ui/theme-light.css';

import { type CSSProperties, useState } from 'react';
import { RestApiClient } from 'twenty-client-sdk/rest';
import { defineFrontComponent } from 'twenty-sdk/define';
import {
  enqueueSnackbar,
  msg,
  useColorScheme,
  useTranslate,
} from 'twenty-sdk/front-component';
import { Button, Input, Select } from 'twenty-ui/primitives/input';
import { THEME_DARK, THEME_LIGHT, ThemeProvider } from 'twenty-ui/theme';

import { DAY_MS } from 'src/constants/time.constant';
import { type RefusalCode } from 'src/constants/refusal-codes.constant';
import { CREATE_DISCOUNT_CODE_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';
import { DateField } from 'src/front-components/utils/date-field.util';
import { newIdempotencyKey } from 'src/front-components/utils/new-idempotency-key.util';
import { closeFormPanel, showServerError } from 'src/front-components/utils/server-error.util';
import { startOfTehranDate } from 'src/utils/tehran-day.util';

const ERROR_MESSAGES: Partial<Record<RefusalCode, ReturnType<typeof msg>>> = {
  FULL_ADMIN_ONLY: msg('Only a Full Admin can do this.'),
  CODE_REQUIRED: msg('Enter the code text.'),
  CAPABILITY_REQUIRED: msg('Choose what the code does.'),
  EXPIRY_INVALID: msg('Choose an expiry in the future.'),
  CODE_TAKEN: msg('This code already exists.'),
};

const CAPABILITIES = [
  { value: 'DISCOUNT', label: msg('Discount') },
  { value: 'RESET', label: msg('Reset') },
  { value: 'TWO_STEP_PAYMENT', label: msg('Two-step payment') },
];

const styles: Record<string, CSSProperties> = {
  container: {
    fontFamily: 'var(--t-font-family)',
    fontSize: 'var(--t-font-size-sm)',
    color: 'var(--t-font-color-primary)',
    background: 'var(--t-background-primary)',
    padding: 'var(--t-spacing-4)',
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--t-spacing-3)',
  },
};

const CreateDiscountCode = () => {
  const { t } = useTranslate();
  const colorScheme = useColorScheme();
  // One key per opened form: a second click repeats the same platform create instead of making another.
  const [idempotencyKey] = useState(newIdempotencyKey);
  const [code, setCode] = useState('');
  const [capability, setCapability] = useState('DISCOUNT');
  const [expiry, setExpiry] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const save = async () => {
    setSubmitting(true);

    try {
      await new RestApiClient().post('/s/codes/create', {
        code,
        capability,
        // A code stays usable through the last minute of the chosen Tehran day.
        expiresAt: new Date(startOfTehranDate(expiry ?? '').getTime() + DAY_MS - 60_000).toISOString(),
        idempotencyKey,
      });
      await enqueueSnackbar({ message: t(msg('Code created.')), variant: 'success' });
      closeFormPanel();
    } catch (error) {
      await showServerError(error, ERROR_MESSAGES, t, msg('Something went wrong.'));
      setSubmitting(false);
    }
  };

  return (
    <ThemeProvider colorScheme={colorScheme} theme={colorScheme === 'dark' ? THEME_DARK : THEME_LIGHT}>
      <div style={styles.container}>
        <Input value={code} onValueChange={setCode} placeholder={t(msg('Code'))} aria-label={t(msg('Code'))} />
        <Select.Root value={capability} onValueChange={(value) => setCapability((value as string | null) ?? 'DISCOUNT')}>
          <Select.Trigger aria-label={t(msg('Choose what the code does.'))}>
            <Select.Value>
              {(value: string) => {
                const selected = CAPABILITIES.find((option) => option.value === value);

                return selected === undefined ? '' : t(selected.label);
              }}
            </Select.Value>
            <Select.Icon />
          </Select.Trigger>
          <Select.Portal>
            <Select.Positioner sideOffset={4} align="start">
              <Select.Popup>
                {CAPABILITIES.map(({ value, label }) => (
                  <Select.Item key={value} value={value}>
                    <Select.ItemText>{t(label)}</Select.ItemText>
                    <Select.ItemIndicator />
                  </Select.Item>
                ))}
              </Select.Popup>
            </Select.Positioner>
          </Select.Portal>
        </Select.Root>
        <DateField value={expiry} onChange={setExpiry} placeholder={t(msg('Choose an expiry in the future.'))} />
        <Button variant="solid" color="accent" onClick={save} disabled={code.trim() === '' || expiry === null} loading={submitting}>
          {t(msg('Create code'))}
        </Button>
      </div>
    </ThemeProvider>
  );
};

export default defineFrontComponent({
  universalIdentifier: CREATE_DISCOUNT_CODE_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: 'create-discount-code',
  description: 'Side-panel form where a Full Admin creates a code on the platform.',
  component: CreateDiscountCode,
});
