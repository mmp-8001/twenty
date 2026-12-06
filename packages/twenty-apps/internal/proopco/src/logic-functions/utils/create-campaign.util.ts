import { isNonEmptyString } from '@sniptt/guards';

import {
  listRecords,
  type RecordsClient,
} from 'src/logic-functions/utils/records.util';
import { Refusal } from 'src/logic-functions/utils/refusal.util';
import { computeCampaignStatus } from 'src/utils/campaign-status.util';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export type CreateCampaignInput = {
  name?: unknown;
  startsAt?: unknown;
  endsAt?: unknown;
  cooldownDays?: unknown;
  agentIds?: unknown;
  codeIds?: unknown;
};

const idsOf = (value: unknown) =>
  Array.isArray(value) && value.every(isNonEmptyString)
    ? [...new Set(value)]
    : null;

const requireAll = async (
  client: RecordsClient,
  collection: string,
  ids: string[],
  filter: Record<string, unknown>,
  message: string,
) => {
  if (ids.length === 0) {
    return;
  }

  const found = await listRecords<{ id: string }>(
    client,
    collection,
    { and: [{ id: { in: ids } }, filter] },
    {},
  );

  if (found.length !== ids.length) {
    throw new Refusal(400, 'NOT_ALLOWED', message);
  }
};

// Creates the campaign with its agents and codes in one go, so it never sits half set up.
export const createCampaign = async (
  client: RecordsClient,
  input: CreateCampaignInput,
  now: Date,
) => {
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const { startsAt, cooldownDays } = input;
  const endsAt =
    input.endsAt === '' || input.endsAt === undefined ? null : input.endsAt;
  const agentIds = idsOf(input.agentIds ?? []);
  const codeIds = idsOf(input.codeIds ?? []);

  if (
    name === '' ||
    typeof startsAt !== 'string' ||
    !DATE_PATTERN.test(startsAt) ||
    (endsAt !== null &&
      (typeof endsAt !== 'string' ||
        !DATE_PATTERN.test(endsAt) ||
        endsAt < startsAt)) ||
    typeof cooldownDays !== 'number' ||
    !Number.isInteger(cooldownDays) ||
    cooldownDays < 0 ||
    agentIds === null ||
    codeIds === null
  ) {
    throw new Refusal(
      400,
      'INVALID_BODY',
      'Enter a name, a start date, an end date on or after it, and a cool-down of 0 or more days.',
    );
  }

  await requireAll(
    client,
    'agents',
    agentIds,
    { isActive: { eq: true } },
    'Choose active agents only.',
  );
  await requireAll(
    client,
    'discountCodes',
    codeIds,
    {
      and: [
        { isActive: { eq: true } },
        { expiresAt: { gt: now.toISOString() } },
      ],
    },
    'Choose active, unexpired codes only.',
  );

  const result = (await client.mutation({
    createCampaign: {
      __args: {
        data: {
          name,
          startsAt,
          endsAt,
          cooldownDays,
          status: computeCampaignStatus(
            { startsAt, endsAt: endsAt as string | null },
            now,
          ),
        },
      },
      id: true,
    },
  } as never)) as unknown as { createCampaign: { id: string } };
  const campaignId = result.createCampaign.id;

  if (agentIds.length > 0) {
    await client.mutation({
      createCampaignAgents: {
        __args: { data: agentIds.map((agentId) => ({ campaignId, agentId })) },
        id: true,
      },
    } as never);
  }

  if (codeIds.length > 0) {
    await client.mutation({
      createCampaignCodes: {
        __args: { data: codeIds.map((codeId) => ({ campaignId, codeId })) },
        id: true,
      },
    } as never);
  }

  return { campaignId };
};
