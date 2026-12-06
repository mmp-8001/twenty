import 'twenty-ui/style.css';
import 'twenty-ui/theme-dark.css';
import 'twenty-ui/theme-light.css';

import { useEffect, useState } from 'react';
import { CoreApiClient } from 'twenty-client-sdk/core';
import { RestApiClient } from 'twenty-client-sdk/rest';
import { defineFrontComponent } from 'twenty-sdk/define';
import {
  enqueueSnackbar,
  msg,
  useColorScheme,
  useSelectedRecordIds,
  useTranslate,
} from 'twenty-sdk/front-component';
import { Button, Radio, RadioGroup, Select, Textarea } from 'twenty-ui/primitives/input';
import { THEME_DARK, THEME_LIGHT, ThemeProvider } from 'twenty-ui/theme';

import { type RefusalCode } from 'src/constants/refusal-codes.constant';
import { TRANSFER_CONTACTS_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';
import { formStyles as styles } from 'src/front-components/utils/form-styles.util';
import { closeFormPanel, showServerError } from 'src/front-components/utils/server-error.util';

type Result = { succeeded: string[]; failed: { personId: string; message: string }[] };
type AgentOption = { id: string; name: string };

const ERROR_MESSAGES: Partial<Record<RefusalCode, ReturnType<typeof msg>>> = {
  STAFF_ONLY: msg('Only a Supervisor or Full Admin can do this.'),
  REASON_REQUIRED: msg('A reason is required.'),
  INVALID_SELECTION: msg('Choose between 1 and 50 contacts.'),
  TARGET_INACTIVE: msg('Choose an active agent.'),
  TARGET_FROZEN: msg('A frozen agent cannot receive contacts.'),
  TARGET_ROLE: msg('The target must have the Agent or Supervisor role.'),
};

// Transfer and Release differ only by the target picker and the endpoint.
const TransferContacts = () => {
  const personIds = useSelectedRecordIds();
  const { t } = useTranslate();
  const colorScheme = useColorScheme();
  const [agents, setAgents] = useState<AgentOption[]>([]);
  const [mode, setMode] = useState<'TRANSFER' | 'RELEASE'>('TRANSFER');
  const [toAgentId, setToAgentId] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [failures, setFailures] = useState<Result['failed']>([]);
  const isTransfer = mode === 'TRANSFER';

  useEffect(() => {
    new CoreApiClient()
      .query({
        agents: {
          __args: { filter: { and: [{ isActive: { eq: true } }, { frozenSince: { is: 'NULL' } }] } },
          edges: { node: { id: true, name: true } },
        },
      })
      .then((result: unknown) => {
        const connection = (result as unknown as { agents?: { edges?: { node: AgentOption }[] } }).agents;

        setAgents((connection?.edges ?? []).map(({ node }) => node));
      });
  }, []);

  const valid = reason.trim() !== '' && personIds.length > 0 && (!isTransfer || toAgentId !== '');

  const submit = async () => {
    setSubmitting(true);

    try {
      const result = await new RestApiClient().post<Result>(
        isTransfer ? '/s/contacts/transfer' : '/s/contacts/release',
        { personIds, reason, ...(isTransfer ? { toAgentId } : {}) },
      );

      await enqueueSnackbar({
        message: t(isTransfer ? msg('{count} contacts transferred.') : msg('{count} contacts released.'), {
          count: String(result.succeeded.length),
        }),
        variant: result.failed.length === 0 ? 'success' : 'error',
      });

      if (result.failed.length === 0) {
        closeFormPanel();
      } else {
        setFailures(result.failed);
        setSubmitting(false);
      }
    } catch (error) {
      await showServerError(error, ERROR_MESSAGES, t, msg('Something went wrong.'));
      setSubmitting(false);
    }
  };

  return (
    <ThemeProvider colorScheme={colorScheme} theme={colorScheme === 'dark' ? THEME_DARK : THEME_LIGHT}>
      <div style={styles.container}>
        <div style={styles.body}>
          <h2 style={styles.title}>{t(msg('Transfer or release contacts'))}</h2>
          <RadioGroup
            name="mode"
            value={mode}
            onValueChange={(value) => setMode(value as 'TRANSFER' | 'RELEASE')}
            aria-label={t(msg('Transfer or release contacts'))}
          >
            <Radio value="TRANSFER">{t(msg('Transfer to an agent'))}</Radio>
            <Radio value="RELEASE">{t(msg('Release to the free pool'))}</Radio>
          </RadioGroup>
          <div style={styles.hint}>{t(msg('{count} contacts selected'), { count: String(personIds.length) })}</div>
          {isTransfer && (
            <Select.Root value={toAgentId} onValueChange={(value) => setToAgentId((value as string | null) ?? '')}>
              <Select.Trigger aria-label={t(msg('Choose an agent'))}>
                <Select.Value>
                  {(value: string) => agents.find(({ id }) => id === value)?.name ?? t(msg('Choose an agent'))}
                </Select.Value>
                <Select.Icon />
              </Select.Trigger>
              <Select.Portal>
                <Select.Positioner sideOffset={4} align="start">
                  <Select.Popup>
                    {agents.map((agent) => (
                      <Select.Item key={agent.id} value={agent.id}>
                        <Select.ItemText>{agent.name}</Select.ItemText>
                        <Select.ItemIndicator />
                      </Select.Item>
                    ))}
                  </Select.Popup>
                </Select.Positioner>
              </Select.Portal>
            </Select.Root>
          )}
          <Textarea value={reason} onValueChange={setReason} placeholder={t(msg('Reason (required)'))} />
          {failures.map((failure) => (
            <div key={failure.personId} style={styles.hint}>
              {failure.message}
            </div>
          ))}
        </div>
        <div style={styles.footer}>
          <Button variant="outline" color="neutral" onClick={closeFormPanel} disabled={submitting}>
            {t(msg('Cancel'))}
          </Button>
          <Button variant="solid" color="accent" onClick={submit} disabled={!valid} loading={submitting}>
            {isTransfer ? t(msg('Transfer')) : t(msg('Release'))}
          </Button>
        </div>
      </div>
    </ThemeProvider>
  );
};

export default defineFrontComponent({
  universalIdentifier: TRANSFER_CONTACTS_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: 'transfer-contacts',
  description: 'Side-panel form that transfers or releases the selected contacts with a reason.',
  component: TransferContacts,
});
