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
  useSelectedRecordsFilter,
  useTranslate,
} from 'twenty-sdk/front-component';
import { Button, Radio, RadioGroup, Select } from 'twenty-ui/primitives/input';
import { THEME_DARK, THEME_LIGHT, ThemeProvider } from 'twenty-ui/theme';

import { type RefusalCode } from 'src/constants/refusal-codes.constant';
import { CAMPAIGN_CONTACTS_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';
import { formStyles as styles } from 'src/front-components/utils/form-styles.util';
import {
  closeFormPanel,
  showServerError,
} from 'src/front-components/utils/server-error.util';

type CampaignOption = { id: string; name: string };

const ERROR_MESSAGES: Partial<Record<RefusalCode, ReturnType<typeof msg>>> = {
  STAFF_ONLY: msg('Only a Supervisor or Full Admin can do this.'),
  INVALID_SELECTION: msg('Select at least one contact.'),
  INVALID_STATUS: msg('This campaign has ended.'),
  NOT_FOUND: msg('Campaign not found.'),
  TOO_MANY: msg('Too many contacts at once. Narrow the filter and try again.'),
};

const CampaignContacts = () => {
  const personIds = useSelectedRecordIds();
  const filter = useSelectedRecordsFilter();
  const { t } = useTranslate();
  const colorScheme = useColorScheme();
  const [campaigns, setCampaigns] = useState<CampaignOption[]>([]);
  const [mode, setMode] = useState<'ADD' | 'REMOVE'>('ADD');
  const [campaignId, setCampaignId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const isSelectAll = personIds.length === 0;

  useEffect(() => {
    new CoreApiClient()
      .query({
        campaigns: {
          __args: {
            filter: { status: { in: ['SCHEDULED', 'ACTIVE'] } },
            orderBy: [{ startsAt: 'DescNullsLast' }],
          },
          edges: { node: { id: true, name: true } },
        },
      })
      .then((result: unknown) => {
        const connection = (
          result as unknown as {
            campaigns?: { edges?: { node: CampaignOption }[] };
          }
        ).campaigns;

        setCampaigns((connection?.edges ?? []).map(({ node }) => node));
      });
  }, []);

  const submit = async () => {
    setSubmitting(true);

    try {
      const result = await new RestApiClient().post<{
        changed: number;
        selected: number;
      }>('/s/campaigns/contacts', {
        campaignId,
        mode,
        ...(isSelectAll ? { filter } : { personIds }),
      });

      await enqueueSnackbar({
        message: t(
          mode === 'ADD'
            ? msg('{count} contacts added to the campaign.')
            : msg('{count} contacts removed from the campaign.'),
          {
            count: String(result.changed),
          },
        ),
        variant: 'success',
      });
      closeFormPanel();
    } catch (error) {
      await showServerError(
        error,
        ERROR_MESSAGES,
        t,
        msg('Something went wrong.'),
      );
      setSubmitting(false);
    }
  };

  return (
    <ThemeProvider colorScheme={colorScheme} theme={colorScheme === 'dark' ? THEME_DARK : THEME_LIGHT}>
      <div style={styles.container}>
        <div style={styles.body}>
          <h2 style={styles.title}>{t(msg('Add to or remove from campaign'))}</h2>
          <RadioGroup
            name="mode"
            value={mode}
            onValueChange={(value) => setMode(value as 'ADD' | 'REMOVE')}
            aria-label={t(msg('Add to or remove from campaign'))}
          >
            <Radio value="ADD">{t(msg('Add to campaign'))}</Radio>
            <Radio value="REMOVE">{t(msg('Remove from campaign'))}</Radio>
          </RadioGroup>
          <div style={styles.hint}>
            {isSelectAll
              ? t(msg('Every contact matching the current filter'))
              : t(msg('{count} contacts selected'), {
                  count: String(personIds.length),
                })}
          </div>
          <Select.Root value={campaignId} onValueChange={(value) => setCampaignId((value as string | null) ?? '')}>
            <Select.Trigger aria-label={t(msg('Choose a campaign'))}>
              <Select.Value>
                {(value: string) => campaigns.find(({ id }) => id === value)?.name ?? t(msg('Choose a campaign'))}
              </Select.Value>
              <Select.Icon />
            </Select.Trigger>
            <Select.Portal>
              <Select.Positioner sideOffset={4} align="start">
                <Select.Popup>
                  {campaigns.map((campaign) => (
                    <Select.Item key={campaign.id} value={campaign.id}>
                      <Select.ItemText>{campaign.name}</Select.ItemText>
                      <Select.ItemIndicator />
                    </Select.Item>
                  ))}
                </Select.Popup>
              </Select.Positioner>
            </Select.Portal>
          </Select.Root>
          <div style={styles.hint}>
            {t(
              msg(
                'The list is saved as it is now. Contacts who match later are not added on their own.',
              ),
            )}
          </div>
        </div>
        <div style={styles.footer}>
          <Button variant="outline" color="neutral" onClick={closeFormPanel} disabled={submitting}>
            {t(msg('Cancel'))}
          </Button>
          <Button variant="solid" color="accent" onClick={submit} disabled={campaignId === ''} loading={submitting}>
            {mode === 'ADD' ? t(msg('Add')) : t(msg('Remove'))}
          </Button>
        </div>
      </div>
    </ThemeProvider>
  );
};

export default defineFrontComponent({
  universalIdentifier: CAMPAIGN_CONTACTS_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: 'campaign-contacts',
  description:
    'Side-panel form that adds the selected contacts to a campaign list or removes them.',
  component: CampaignContacts,
});
