import { useEffect, useState } from 'react';
import { CoreApiClient } from 'twenty-client-sdk/core';
import { RestApiClient } from 'twenty-client-sdk/rest';
import { defineFrontComponent } from 'twenty-sdk/define';
import {
  enqueueSnackbar,
  msg,
  useSelectedRecordIds,
  useSelectedRecordsFilter,
  useTranslate,
} from 'twenty-sdk/front-component';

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
    <div style={styles.container}>
      <div style={styles.body}>
        <h2 style={styles.title}>{t(msg('Add to or remove from campaign'))}</h2>
        <label>
          <input
            type="radio"
            name="mode"
            checked={mode === 'ADD'}
            onChange={() => setMode('ADD')}
          />
          {t(msg('Add to campaign'))}
        </label>
        <label>
          <input
            type="radio"
            name="mode"
            checked={mode === 'REMOVE'}
            onChange={() => setMode('REMOVE')}
          />
          {t(msg('Remove from campaign'))}
        </label>
        <div style={styles.hint}>
          {isSelectAll
            ? t(msg('Every contact matching the current filter'))
            : t(msg('{count} contacts selected'), {
                count: String(personIds.length),
              })}
        </div>
        <select
          style={styles.input}
          value={campaignId}
          onChange={(event) => setCampaignId(event.target.value)}
        >
          <option value="">{t(msg('Choose a campaign'))}</option>
          {campaigns.map((campaign) => (
            <option key={campaign.id} value={campaign.id}>
              {campaign.name}
            </option>
          ))}
        </select>
        <div style={styles.hint}>
          {t(
            msg(
              'The list is saved as it is now. Contacts who match later are not added on their own.',
            ),
          )}
        </div>
      </div>
      <div style={styles.footer}>
        <button
          type="button"
          style={styles.button}
          onClick={closeFormPanel}
          disabled={submitting}
        >
          {t(msg('Cancel'))}
        </button>
        <button
          type="button"
          style={{
            ...styles.button,
            ...styles.primary,
            ...(campaignId !== '' && !submitting ? {} : styles.disabled),
          }}
          disabled={campaignId === '' || submitting}
          onClick={submit}
        >
          {mode === 'ADD' ? t(msg('Add')) : t(msg('Remove'))}
        </button>
      </div>
    </div>
  );
};

export default defineFrontComponent({
  universalIdentifier: CAMPAIGN_CONTACTS_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: 'campaign-contacts',
  description:
    'Side-panel form that adds the selected contacts to a campaign list or removes them.',
  component: CampaignContacts,
});
