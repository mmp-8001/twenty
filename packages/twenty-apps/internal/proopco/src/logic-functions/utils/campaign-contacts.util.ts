import { isObject } from '@sniptt/guards';
import { isNonEmptyArray } from 'twenty-shared/utils';

import { personDisplayName } from 'src/logic-functions/utils/call-context.util';
import {
  listRecords,
  type RecordsClient,
} from 'src/logic-functions/utils/records.util';
import { Refusal } from 'src/logic-functions/utils/refusal.util';

const BATCH_SIZE = 50;
// shortcut: one request handles at most this many contacts, split bigger selections by filter until a background job exists.
export const MAX_CAMPAIGN_CONTACTS_PER_REQUEST = 20_000;

export type CampaignContactsInput = {
  campaignId?: unknown;
  mode?: unknown;
  personIds?: unknown;
  filter?: unknown;
};

const chunksOf = <TItem>(items: TItem[]) =>
  Array.from({ length: Math.ceil(items.length / BATCH_SIZE) }, (_, index) =>
    items.slice(index * BATCH_SIZE, (index + 1) * BATCH_SIZE),
  );

const resolvePersonIds = async (
  client: RecordsClient,
  { personIds, filter }: CampaignContactsInput,
) => {
  if (
    isNonEmptyArray(personIds) &&
    personIds.every((id) => typeof id === 'string')
  ) {
    return [...new Set(personIds as string[])];
  }

  if (isObject(filter) && !Array.isArray(filter)) {
    return (
      await listRecords<{ id: string }>(
        client,
        'people',
        filter as Record<string, unknown>,
        {},
        MAX_CAMPAIGN_CONTACTS_PER_REQUEST + 1,
      )
    ).map(({ id }) => id);
  }

  throw new Refusal(400, 'INVALID_SELECTION', 'Select at least one contact.');
};

// A campaign list is a snapshot: adding is idempotent, and the eligibility trigger picks up every change.
export const changeCampaignContacts = async (
  client: RecordsClient,
  input: CampaignContactsInput,
) => {
  const { campaignId, mode } = input;

  if (typeof campaignId !== 'string' || (mode !== 'ADD' && mode !== 'REMOVE')) {
    throw new Refusal(
      400,
      'INVALID_BODY',
      'Choose a campaign and whether to add or remove.',
    );
  }

  const [campaign] = await listRecords<{ status: string; name: string }>(
    client,
    'campaigns',
    { id: { eq: campaignId } },
    { status: true, name: true },
    1,
  );

  if (!campaign) {
    throw new Refusal(404, 'NOT_FOUND', 'Campaign not found.');
  }

  if (mode === 'ADD' && campaign.status === 'ENDED') {
    throw new Refusal(409, 'INVALID_STATUS', 'This campaign has ended.');
  }

  const personIds = await resolvePersonIds(client, input);

  if (personIds.length > MAX_CAMPAIGN_CONTACTS_PER_REQUEST) {
    throw new Refusal(
      400,
      'TOO_MANY',
      `Select at most ${MAX_CAMPAIGN_CONTACTS_PER_REQUEST} contacts at a time.`,
    );
  }

  let changed = 0;

  for (const chunk of chunksOf(personIds)) {
    const chunkFilter = {
      campaignId: { eq: campaignId },
      contactId: { in: chunk },
    };

    if (mode === 'REMOVE') {
      const result = (await client.mutation({
        deleteCampaignContacts: { __args: { filter: chunkFilter }, id: true },
      } as never)) as unknown as {
        deleteCampaignContacts: { id: string }[] | null;
      };

      changed += result.deleteCampaignContacts?.length ?? 0;
      continue;
    }

    const listed = new Set(
      (
        await listRecords<{ contactId: string }>(
          client,
          'campaignContacts',
          chunkFilter,
          { contactId: true },
        )
      ).map(({ contactId }) => contactId),
    );
    const missing = chunk.filter((id) => !listed.has(id));

    if (missing.length > 0) {
      const people = await listRecords<{
        id: string;
        name: { firstName: string; lastName: string } | null;
      }>(
        client,
        'people',
        { id: { in: missing } },
        { name: { firstName: true, lastName: true } },
      );

      await client.mutation({
        createCampaignContacts: {
          __args: {
            data: people.map((person) => ({
              campaignId,
              contactId: person.id,
              name: `${personDisplayName(person.name)} · ${campaign.name}`,
            })),
          },
          id: true,
        },
      } as never);
      changed += missing.length;
    }
  }

  return { changed, selected: personIds.length };
};
