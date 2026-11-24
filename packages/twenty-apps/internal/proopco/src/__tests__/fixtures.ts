import { randomUUID } from 'crypto';
import { CoreApiClient } from 'twenty-client-sdk/core';

import {
  createRecord,
  listRecords,
  updateRecord,
} from 'src/logic-functions/utils/records.util';

export const listMembers = (client: CoreApiClient) =>
  listRecords<{ id: string; userEmail: string }>(
    client,
    'workspaceMembers',
    {},
    { userEmail: true },
  );

export const linkMemberToAgent = (
  client: CoreApiClient,
  memberId: string,
  agentId: string | null,
) => updateRecord(client, 'WorkspaceMember', memberId, { agentId });

export const createAgent = (client: CoreApiClient, name: string) =>
  createRecord(client, 'Agent', { name });

export const createCampaign = (
  client: CoreApiClient,
  data: { startsAt: string; endsAt?: string | null; cooldownDays?: number },
) =>
  createRecord(client, 'Campaign', { name: `test ${randomUUID()}`, ...data });

export const addContactToCampaign = (
  client: CoreApiClient,
  campaignId: string,
  contactId: string,
) => createRecord(client, 'CampaignContact', { campaignId, contactId });

// Scenes key their campaigns by a country text; a new contact of that country joins those campaign lists.
const campaignIdsByCountry = new Map<string, string[]>();

export const registerCampaignCountry = (country: string, campaignId: string) =>
  campaignIdsByCountry.set(country, [...(campaignIdsByCountry.get(country) ?? []), campaignId]);

export const addContactToCountryCampaigns = (
  client: CoreApiClient,
  country: string,
  contactId: string,
) =>
  Promise.all(
    (campaignIdsByCountry.get(country) ?? []).map((campaignId) =>
      addContactToCampaign(client, campaignId, contactId),
    ),
  );

export const addAgentToCampaign = (
  client: CoreApiClient,
  campaignId: string,
  agentId: string,
) => createRecord(client, 'CampaignAgent', { campaignId, agentId });

export const softDelete = (
  client: CoreApiClient,
  singular: string,
  id: string,
) =>
  client.mutation({
    [`delete${singular}`]: { __args: { id }, id: true },
  } as never);
